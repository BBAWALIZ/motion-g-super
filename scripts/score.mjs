#!/usr/bin/env node
// Compose a music bed + sound design for a film, entirely in code, from a JSON spec.
// Because the score is generated, its beat grid is exact: put scene cuts on `bars`/`beats`
// and every hit lands on the frame you asked for. No samples, no network, deterministic.
//
//   node score.mjs score.json -o out/score.wav
//
// Writes the WAV plus <out>.js, which sets window.SCORE = { bpm, beats, bars, kicks, hits }
// so the film can react to the music (`<script src="out/score.js">`, then e.g. a glow that
// decays from the last kick). Spec (all times in seconds):
//
// {
//   "bpm": 120, "duration": 30, "seed": 7,
//   "root": 50,                                  MIDI note of the key centre (50 = D3)
//   "chords": [[0,4,7],[1,5,8],[-2,1,5],[0,4,7]], one per bar, semitones from root, cycled
//   "sections": [                                which layers play when, with gains 0..1
//     { "from": 0, "to": 4,  "layers": { "pad": 0.6, "arp": 0.4, "hat": 0.3 } },
//     { "from": 4, "to": 26, "layers": { "kick": 1, "clap": 0.7, "hat": 0.5, "bass": 0.8, "pad": 0.5, "arp": 0.6 } }
//   ],
//   "hits": [                                    one-shot sound design, synced to picture
//     { "t": 3, "type": "thud" }, { "t": 2, "type": "riser", "dur": 2 }, { "t": 4, "type": "impact" }
//   ],
//   "fadeOut": 1.5, "master": 0.9
// }
// Layers: kick (every beat), clap (beats 2 and 4), hat (off-beat 8ths + ghost 16ths), bass (8ths on
// the chord root, ducked by the kick), pad (the chord, sustained), arp (16th-note chord tones with echo).
// Hit types: pop, tick, ding, thud, whoosh, riser (ends at t+dur), impact. Optional "gain" and "pan" (-1..1).

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const specPath = argv.find((a) => !a.startsWith('-') && argv[argv.indexOf(a) - 1] !== '-o');
const outIdx = argv.indexOf('-o');
if (!specPath) { console.error('usage: score.mjs <spec.json> -o <out.wav>'); process.exit(1); }
const out = path.resolve(outIdx >= 0 ? argv[outIdx + 1] : 'score.wav');
const spec = JSON.parse(readFileSync(specPath, 'utf8'));

const SR = 44100;
const bpm = spec.bpm ?? 120, dur = spec.duration ?? 30, beat = 60 / bpm, bar = beat * 4;
const N = Math.ceil(dur * SR);
const root = spec.root ?? 50;
const chords = spec.chords ?? [[0, 7, 12]];
const sections = spec.sections ?? [{ from: 0, to: dur, layers: { kick: 1, hat: 0.5, bass: 0.8, pad: 0.5 } }];
const TAU = Math.PI * 2;
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

let seed = (spec.seed ?? 1) >>> 0;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const noise = () => rnd() * 2 - 1;

const bus = () => [new Float32Array(N), new Float32Array(N)];
const dry = bus(), wet = bus(), duckable = bus();   // wet → reverb; duckable → pumped by the kick

// Render a voice: fn(tau, i) → sample, written with equal-power pan into a bus.
function voice(b, t0, len, gain, pan, fn) {
  const s0 = Math.round(t0 * SR), n = Math.round(len * SR);
  const gl = gain * Math.cos((pan + 1) * Math.PI / 4), gr = gain * Math.sin((pan + 1) * Math.PI / 4);
  for (let i = 0; i < n; i++) {
    const k = s0 + i; if (k < 0) continue; if (k >= N) break;
    const v = fn(i / SR, i);
    b[0][k] += v * gl; b[1][k] += v * gr;
  }
}
const layerGain = (name, t) => { let g = 0; for (const s of sections) if (t >= s.from - 1e-6 && t < s.to - 1e-6) g = s.layers?.[name] ?? 0; return g; };
const chordAt = (t) => chords[Math.floor(t / bar + 1e-6) % chords.length];

// ---- instruments ----
function kick(t, g) {
  let ph = 0;
  voice(dry, t, 0.32, 0.95 * g, 0, (tau) => { ph += TAU * (46 + 120 * Math.exp(-tau * 30)) / SR; return Math.sin(ph) * Math.exp(-tau * 8.5) + (tau < 0.004 ? noise() * 0.35 : 0); });
}
function clap(t, g) {
  let prev = 0;
  voice(dry, t, 0.22, 0.42 * g, 0.05, (tau) => {
    const x = noise(), hp = x - prev; prev = x;
    const env = Math.exp(-tau * 26) + 0.8 * Math.exp(-Math.abs(tau - 0.011) * 400) + 0.6 * Math.exp(-Math.abs(tau - 0.022) * 400);
    return (hp * 0.6 + x * 0.25) * Math.min(1, env) * 0.9;
  });
  voice(wet, t, 0.12, 0.12 * g, 0, (tau) => noise() * Math.exp(-tau * 40));
}
function hat(t, g, open = false) {
  let p1 = 0, p2 = 0;
  voice(dry, t, open ? 0.2 : 0.06, 0.2 * g, 0.25, (tau) => { const x = noise(); const h = x - 2 * p1 + p2; p2 = p1; p1 = x; return h * 0.35 * Math.exp(-tau * (open ? 22 : 85)); });
}
function bass(t, len, midi, g) {
  const f = hz(midi); let ph = 0, lp = 0;
  voice(duckable, t, len, 0.5 * g, 0, (tau) => {
    ph += f / SR; ph -= Math.floor(ph);
    const saw = 2 * ph - 1; lp += 0.07 * (saw - lp);
    const env = Math.min(1, tau * 200) * Math.exp(-tau * 3.5) * Math.min(1, (len - tau) * 60);
    return (lp * 0.7 + Math.sin(TAU * f * tau) * 0.75) * env;
  });
}
function pad(t, len, notes, g) {
  for (const [j, m] of notes.entries()) for (const det of [-0.07, 0.06]) {
    const f = hz(m + det); let ph = rnd(), lp = 0, lp2 = 0;
    voice(duckable, t, len + 0.25, 0.085 * g, (j / Math.max(1, notes.length - 1) - 0.5) * 1.2 * (det > 0 ? 1 : -1), (tau) => {
      ph += f / SR; ph -= Math.floor(ph);
      lp += 0.09 * ((2 * ph - 1) - lp); lp2 += 0.09 * (lp - lp2);
      return lp2 * Math.min(1, tau / 0.12) * Math.min(1, Math.max(0, (len + 0.25 - tau) / 0.25));
    });
  }
}
const arpBus = bus();
function pluck(t, midi, g, pan) {
  const f = hz(midi);
  voice(arpBus, t, 0.4, 0.16 * g, pan, (tau) => (Math.sin(TAU * f * tau) + 0.35 * Math.sin(TAU * 2 * f * tau) * Math.exp(-tau * 18)) * Math.exp(-tau * 11) * Math.min(1, tau * 500));
}

// ---- one-shots ----
const hitFns = {
  pop: (h) => { let ph = 0; voice(dry, h.t, 0.09, 0.3 * h.g, h.pan, (tau) => { ph += TAU * (520 + 700 * tau / 0.09) / SR; return Math.sin(ph) * Math.exp(-tau * 38) * Math.min(1, tau * 900); }); },
  tick: (h) => voice(dry, h.t, 0.03, 0.22 * h.g, h.pan, (tau) => Math.sin(TAU * 2300 * tau) * Math.exp(-tau * 170)),
  ding: (h) => { const m = h.note ?? root + 36; for (const [iv, a] of [[0, 1], [7, 0.55], [12, 0.35], [19, 0.15]]) { const f = hz(m + iv); for (const b of [dry, wet]) voice(b, h.t, 1.4, 0.13 * h.g * a, h.pan, (tau) => Math.sin(TAU * f * tau) * Math.exp(-tau * (3.2 + iv * 0.12)) * Math.min(1, tau * 700)); } },
  thud: (h) => { let ph = 0, lp = 0; voice(dry, h.t, 0.5, 0.95 * h.g, h.pan, (tau) => { ph += TAU * (38 + 90 * Math.exp(-tau * 22)) / SR; lp += 0.12 * (noise() - lp); return Math.sin(ph) * Math.exp(-tau * 7) + lp * 0.9 * Math.exp(-tau * 30); }); },
  whoosh: (h) => { const len = h.dur ?? 0.4; let lp = 0, bp = 0; voice(dry, h.t, len, 0.3 * h.g, h.pan, (tau) => { const x = tau / len, c = 0.04 + 0.5 * x * x; lp += c * (noise() - lp); bp = lp - (bp + 0.02 * (lp - bp)); return lp * Math.sin(Math.PI * x) ** 2 * 1.4; }); },
  riser: (h) => { const len = h.dur ?? 2; let lp = 0, ph = 0; for (const b of [dry, wet]) voice(b, h.t, len, 0.26 * h.g, h.pan, (tau) => { const x = tau / len, c = 0.01 + 0.55 * x * x * x; lp += c * (noise() - lp); ph += TAU * hz(root + 12 + 12 * x * x) / SR; return (lp * 1.6 + Math.sin(ph) * 0.18) * x * x; }); },
  impact: (h) => { let ph = 0, p1 = 0; voice(dry, h.t, 1.6, 0.9 * h.g, 0, (tau) => { ph += TAU * (34 + 70 * Math.exp(-tau * 9)) / SR; return Math.sin(ph) * Math.exp(-tau * 3.2); }); for (const b of [dry, wet]) voice(b, h.t, 1.8, 0.22 * h.g, 0, (tau) => { const x = noise(), hp = x - p1; p1 = x; return (hp * 0.5 + x * 0.3) * Math.exp(-tau * 2.6); }); },
};

// ---- sequence ----
const beats = [], bars = [], kicks = [];
for (let b = 0; b * beat < dur - 1e-6; b++) { beats.push(+(b * beat).toFixed(4)); if (b % 4 === 0) bars.push(+(b * beat).toFixed(4)); }
for (let s = 0; s * beat / 4 < dur - 1e-6; s++) {            // 16th-note grid
  const t = s * beat / 4, st = s % 16, ch = chordAt(t);
  let g;
  if (st % 4 === 0 && (g = layerGain('kick', t)) > 0) { kick(t, g); kicks.push(+t.toFixed(4)); }
  if ((st === 4 || st === 12) && (g = layerGain('clap', t)) > 0) clap(t, g);
  if ((g = layerGain('hat', t)) > 0) { if (st % 4 === 2) hat(t, g, st === 14); else if (st % 2 === 1) hat(t, g * 0.35); }
  if (st % 2 === 0 && (g = layerGain('bass', t)) > 0) bass(t, beat / 2 * 0.92, root - 12 + ch[0] + (st === 14 ? 12 : 0), g * (st % 4 === 0 ? 0.75 : 1));
  if (st === 0 && (g = layerGain('pad', t)) > 0) pad(t, bar, ch.map((n) => root + 12 + n), g);
  if ((g = layerGain('arp', t)) > 0) {
    const pat = [0, 1, 2, 1, 0, 2, 1, 2], idx = pat[s % pat.length] % ch.length, oct = (s % 8 >= 6 ? 12 : 0);
    pluck(t, root + 24 + ch[idx] + oct, g * (st % 4 === 0 ? 1 : 0.7), ((s % 4) / 3 - 0.5) * 1.2);
  }
}
for (const h of spec.hits ?? []) { const fn = hitFns[h.type]; if (!fn) { console.error(`unknown hit type: ${h.type}`); continue; } fn({ ...h, g: h.gain ?? 1, pan: h.pan ?? 0 }); }

// ---- mix: echo on the arp, kick ducking, reverb, limiter ----
{ // ping-pong echo, dotted 8th
  const d = Math.round(beat * 0.75 * SR);
  for (let i = d; i < N; i++) { arpBus[0][i] += arpBus[1][i - d] * 0.36; arpBus[1][i] += arpBus[0][i - d] * 0.36; }
  for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) { duckable[c][i] += arpBus[c][i]; wet[c][i] += arpBus[c][i] * 0.5; }
}
{ // sidechain: pull the musical layers down on each kick so the beat breathes
  let ki = 0, last = -10;
  for (let i = 0; i < N; i++) {
    const t = i / SR; while (ki < kicks.length && kicks[ki] <= t) last = kicks[ki++];
    const duck = 1 - 0.62 * Math.exp(-(t - last) * 9);
    dry[0][i] += duckable[0][i] * duck; dry[1][i] += duckable[1][i] * duck;
    wet[0][i] += duckable[0][i] * duck * 0.22; wet[1][i] += duckable[1][i] * duck * 0.22;
  }
}
function reverb(x, combs, allpasses) {   // small Schroeder reverb
  const y = new Float32Array(N);
  for (const [ms, fb] of combs) { const d = Math.round(ms * SR / 1000), buf = new Float32Array(N); let lp = 0; for (let i = 0; i < N; i++) { const del = i >= d ? buf[i - d] : 0; lp += 0.35 * (del - lp); buf[i] = x[i] + lp * fb; y[i] += del * 0.25; } }
  let z = y;
  for (const [ms, g] of allpasses) { const d = Math.round(ms * SR / 1000), o = new Float32Array(N); for (let i = 0; i < N; i++) { const xd = i >= d ? z[i - d] : 0, od = i >= d ? o[i - d] : 0; o[i] = -g * z[i] + xd + g * od; } z = o; }
  return z;
}
const revL = reverb(wet[0], [[29.7, 0.80], [37.1, 0.78], [41.1, 0.76], [43.7, 0.74]], [[5.0, 0.6], [1.7, 0.6]]);
const revR = reverb(wet[1], [[30.9, 0.80], [36.3, 0.78], [42.3, 0.76], [44.9, 0.74]], [[5.3, 0.6], [1.9, 0.6]]);

const master = spec.master ?? 0.9, fade = spec.fadeOut ?? 1;
let peak = 0;
const L = new Float32Array(N), R = new Float32Array(N);
for (let i = 0; i < N; i++) {
  const t = i / SR, f = Math.min(1, t / 0.01) * Math.min(1, Math.max(0, (dur - t) / fade));
  L[i] = Math.tanh((dry[0][i] + revL[i] * 0.5) * 1.15) * f; R[i] = Math.tanh((dry[1][i] + revR[i] * 0.5) * 1.15) * f;
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const norm = peak > 0 ? master / peak : 1;

const pcm = Buffer.alloc(44 + N * 4);
pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + N * 4, 4); pcm.write('WAVEfmt ', 8); pcm.writeUInt32LE(16, 16);
pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(2, 22); pcm.writeUInt32LE(SR, 24); pcm.writeUInt32LE(SR * 4, 28);
pcm.writeUInt16LE(4, 32); pcm.writeUInt16LE(16, 34); pcm.write('data', 36); pcm.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * norm)) * 32767), 44 + i * 4); pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * norm)) * 32767), 46 + i * 4); }
mkdirSync(path.dirname(out), { recursive: true });
writeFileSync(out, pcm);

const data = { bpm, beat: +beat.toFixed(4), bar: +bar.toFixed(4), duration: dur, beats, bars, kicks, hits: spec.hits ?? [] };
const dataPath = out.replace(/\.wav$/i, '') + '.js';
writeFileSync(dataPath, `window.SCORE = ${JSON.stringify(data)};\n`);
console.log(`${out}  ${dur}s @ ${bpm} bpm, ${beats.length} beats, ${kicks.length} kicks, ${(spec.hits ?? []).length} hits`);
console.log(dataPath);

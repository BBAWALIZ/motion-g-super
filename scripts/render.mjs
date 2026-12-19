#!/usr/bin/env node
// Render a time-driven HTML page to MP4 (or PNG stills) by seeking frame by frame.
//
//   node render.mjs video.html -o out.mp4 [--audio mix.m4a] [--fps 30] [--duration 12]
//   node render.mjs video.html --stills 0.5,3,7.2 -o out_dir/
//   node render.mjs titles.html --alpha -o titles.mov      (ProRes 4444 with transparency)
//   node render.mjs titles.html --alpha -o titles_frames/  (transparent PNG sequence)
//
// --alpha keeps the page's transparency, for titles laid over footage from another engine
// (Blender, Manim, live video). The page must not paint a background on <html>/<body>.
// MP4/H.264 cannot carry transparency, so --alpha writes a .mov or a folder of PNGs;
// with --stills it writes transparent PNG stills.
//
// Contract with the page:
//   - CSS / Web Animations are paused and seeked by this script (currentTime = t).
//   - If the page defines window.onFrame(t), it is called with t in seconds before each capture.
//   - window.__RENDER__ is true, so the page can skip its own real-time preview loop.
//   - Size/fps/duration default to <html data-width data-height data-fps data-duration>.

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

function parseArgs(argv) {
  const a = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === '-o') a.out = argv[++i];
    else if (k.startsWith('--')) {
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) a[k.slice(2)] = true;
      else a[k.slice(2)] = argv[++i];
    } else a._.push(k);
  }
  return a;
}

const args = parseArgs(process.argv.slice(2));
if (!args._[0] || args.help) {
  console.error('usage: render.mjs <page.html> -o <out.mp4 | dir/> [--stills t1,t2] [--audio file] ' +
    '[--fps n] [--width n] [--height n] [--duration s] [--from s] [--to s] [--crf n] [--png]\n' +
    '       --alpha: transparent background; -o must be a .mov (ProRes 4444) or a folder (PNG sequence)');
  process.exit(args.help ? 0 : 1);
}

let puppeteer;
try {
  puppeteer = (await import('puppeteer-core')).default;
} catch {
  const dir = path.dirname(new URL(import.meta.url).pathname);
  console.error(`puppeteer-core is not installed. Run once:\n  npm install --prefix "${dir}"`);
  process.exit(1);
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  ].filter(Boolean);
  const found = candidates.find((p) => existsSync(p));
  if (!found) {
    console.error('No Chrome/Chromium found. Install Chrome or set CHROME_PATH to a Chromium-based browser.');
    process.exit(1);
  }
  return found;
}

const input = path.resolve(args._[0]);
if (!existsSync(input)) { console.error(`not found: ${input}`); process.exit(1); }

const alpha = !!args.alpha;
// With --alpha (and no --stills) the output is a .mov, or a folder for a PNG sequence.
let alphaSeq = false;
if (alpha && !args.stills) {
  const o = String(args.out || '');
  const ext = path.extname(o).toLowerCase();
  if (ext === '.mov') alphaSeq = false;
  else if (ext === '' && o) alphaSeq = true;
  else {
    console.error('--alpha needs -o <file.mov> (ProRes 4444) or -o <folder/> (PNG sequence); ' +
      'MP4 cannot carry transparency.');
    process.exit(1);
  }
  if (alphaSeq && args.audio) { console.error('--audio cannot be used with a PNG sequence.'); process.exit(1); }
}

const browser = await puppeteer.launch({
  executablePath: findChrome(),
  headless: true,
  args: ['--hide-scrollbars', '--force-color-profile=srgb', '--font-render-hinting=none',
    '--autoplay-policy=no-user-gesture-required', '--allow-file-access-from-files'],
});

try {
  const page = await browser.newPage();
  await page.evaluateOnNewDocument(() => { window.__RENDER__ = true; });
  page.on('pageerror', (e) => console.error('[page error]', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.error('[page console]', m.text()); });

  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(input).href, { waitUntil: 'load' });

  const meta = await page.evaluate(() => ({ ...document.documentElement.dataset }));
  const num = (v, d) => (v !== undefined && v !== true && !Number.isNaN(Number(v)) ? Number(v) : d);
  const width = num(args.width, num(meta.width, 1080));
  const height = num(args.height, num(meta.height, 1920));
  const fps = num(args.fps, num(meta.fps, 30));
  const duration = num(args.duration, num(meta.duration, 10));
  const from = num(args.from, 0);
  const to = num(args.to, duration);

  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))));
    // Grab every animation once, while all are still pending, and keep them: finished
    // animations drop out of getAnimations(), so we hold our own list to seek backwards/forwards.
    window.__anims = document.getAnimations();
    window.__anims.forEach((a) => a.pause());
    window.__seek = (t) => {
      for (const a of window.__anims) a.currentTime = t * 1000;
      if (typeof window.onFrame === 'function') window.onFrame(t);
    };
  });

  const shoot = async (t, opts) => {
    await page.evaluate((tt) => window.__seek(tt), t);
    return page.screenshot(alpha ? { type: 'png', omitBackground: true } : opts);
  };
  const progress = (i, total) => {
    if (i % (fps * 2) === 0 || i === total - 1) {
      process.stderr.write(`\rframe ${i + 1}/${total} (${(((i + 1) / total) * 100).toFixed(0)}%)`);
    }
  };

  if (args.stills) {
    const dir = path.resolve(args.out || 'stills');
    mkdirSync(dir, { recursive: true });
    for (const t of String(args.stills).split(',').map(Number)) {
      const file = path.join(dir, `still_${t.toFixed(2).padStart(6, '0')}s.png`);
      writeFileSync(file, await shoot(t, { type: 'png' }));
      console.log(file);
    }
  } else if (alphaSeq) {
    const dir = path.resolve(String(args.out));
    mkdirSync(dir, { recursive: true });
    const total = Math.round((to - from) * fps);
    const started = Date.now();
    for (let i = 0; i < total; i++) {
      writeFileSync(path.join(dir, `frame_${String(i + 1).padStart(5, '0')}.png`), await shoot(from + i / fps));
      progress(i, total);
    }
    process.stderr.write('\n');
    console.log(`${dir}/frame_%05d.png  ${total} transparent frames, ${width}x${height} @ ${fps}fps, ` +
      `rendered in ${((Date.now() - started) / 1000).toFixed(0)}s`);
  } else {
    const out = path.resolve(args.out || 'out.mp4');
    mkdirSync(path.dirname(out), { recursive: true });
    const png = !!args.png || alpha;
    const ff = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps),
      '-c:v', png ? 'png' : 'mjpeg', '-i', '-'];
    if (args.audio) ff.push('-i', path.resolve(String(args.audio)));
    if (alpha) {
      ff.push('-c:v', 'prores_ks', '-profile:v', '4444', '-pix_fmt', 'yuva444p10le', '-t', String(to - from));
    } else {
      ff.push('-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', String(num(args.crf, 16)), '-preset', 'medium',
        '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', '-movflags', '+faststart', '-t', String(to - from));
    }
    if (args.audio) ff.push('-c:a', 'aac', '-b:a', '192k');
    ff.push(out);

    const ffmpeg = spawn('ffmpeg', ff, { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((res, rej) => {
      ffmpeg.on('error', (e) => rej(new Error(`could not start ffmpeg (${e.message}); is it installed?`)));
      ffmpeg.on('close', (code) => (code === 0 ? res() : rej(new Error(`ffmpeg exited with ${code}`))));
    });

    const total = Math.round((to - from) * fps);
    const started = Date.now();
    for (let i = 0; i < total; i++) {
      const buf = await shoot(from + i / fps, png ? { type: 'png' } : { type: 'jpeg', quality: 95 });
      if (!ffmpeg.stdin.write(buf)) await new Promise((r) => ffmpeg.stdin.once('drain', r));
      progress(i, total);
    }
    ffmpeg.stdin.end();
    await done;
    process.stderr.write('\n');
    console.log(`${out}  ${width}x${height} @ ${fps}fps, ${(to - from).toFixed(2)}s, ` +
      `rendered in ${((Date.now() - started) / 1000).toFixed(0)}s`);
  }
} finally {
  await browser.close();
}

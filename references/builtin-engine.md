# The built-in engine: HTML → MP4

Use this when the chosen direction is made with the skill's own renderer. The film is one HTML page whose
every pixel is a function of time; the renderer seeks frame by frame and encodes with ffmpeg.

## Build

Copy `assets/template.html` to the project as `video.html` and edit it. It is a working example; open it in a
browser to preview in real time. The model:

- `<html data-width data-height data-fps data-duration>` sets the output.
- Each `<section class="scene" style="--from:0; --to:4.5">` is visible only between those seconds.
- Inside a scene, `class="in"` plus `style="--at:1.2"` makes an element enter 1.2 s after its scene starts.
  Entrance variants: `in rise` (default), `in fade`, `in pop`, `in stamp`, `in wipe`, `in drop`. Add your own
  as ordinary CSS `@keyframes`; any CSS animation with a delay is automatically on the timeline.
- `data-count="99"` counts a number up; `data-type="text"` types it out; both take `data-at` / `data-dur`.
- Anything else time-driven (canvas, SVG path drawing, physics, particles) registers a function of time:
  `MG.add(t => { ... })`, where `t` is seconds from the start of the film.

Everything on screen must be a pure function of `t`. The renderer seeks to each frame's time rather than
playing in real time, which is what makes output smooth and identical on every run. So: no `setTimeout`,
no `Date.now()`, no unseeded `Math.random()` (use `MG.rand(seed)`), no accumulating state between frames,
no `<video>`/GIF playback. For physics, simulate once up front into an array of positions per frame, then
index into it. Keep fonts and images local (relative paths) so the render does not depend on the network.

`references/techniques.md` has worked patterns for going past type and cards: CSS 3D, baked physics,
particles, stroke drawing, music-reactive visuals, cut transitions, and Arabic/RTL.

## Audio

- **Voiceover:** generate it first and time scenes to it, not the other way round. Use whatever TTS the session
  has; on macOS `say -v Samantha -o vo.aiff "..."` is an always-available draft voice. Get per-line timings from
  the file durations (`ffprobe`) and set each scene's `--from/--to` from them.
- **Music, when the user has a track:** `python3 scripts/beats.py track.mp3` prints tempo, beat times and
  stronger downbeats as JSON (needs `librosa`). Snap scene cuts and the biggest entrances to those times. Cuts
  a few frames off the beat read as sloppy; cuts on it read as intentional, more than any other polish step.
- **Music, when there is no track:** compose one in code with `node scripts/score.mjs score.json -o out/score.wav`.
  The spec (documented at the top of the script) sets bpm, key, chords, which layers play in which section,
  and one-shot hits (pop, tick, ding, thud, whoosh, riser, impact) at exact times. Score it to the picture:
  drop the drums out before a reveal, put a riser into every big cut and an impact on it, and give each
  on-screen event its own small sound. Pick the bpm so cuts fall on beats (120 bpm = a beat every 0.5 s).
  It also writes `out/score.js` (`window.SCORE` with beats, bars, kicks) so visuals can react to the music.
  It is a synthesised bed, not a produced track; say so, and offer to swap in a real one.
- Mix VO over ducked music with ffmpeg, then pass the result to the renderer with `--audio`.

## Render

```bash
node <skill>/scripts/render.mjs video.html -o out/video.mp4            # full render
node <skill>/scripts/render.mjs video.html --stills 0.5,3,7.2 -o out/  # PNG stills at those seconds
node <skill>/scripts/render.mjs video.html -o out/v.mp4 --audio mix.m4a
```

### Transparent titles over other footage

When the picture comes from another engine (Blender, Manim, live video) and the built-in engine only adds
titles, render the titles with their transparency kept and lay them over the footage:

```bash
node <skill>/scripts/render.mjs titles.html --alpha -o out/titles.mov   # ProRes 4444 with transparency
node <skill>/scripts/render.mjs titles.html --alpha -o out/titles/      # or PNG sequence frame_00001.png …
ffmpeg -i background.mp4 -i out/titles.mov -filter_complex "[0:v][1:v]overlay=format=auto,format=yuv420p" \
  -c:v libx264 -crf 16 -movflags +faststart out/video.mp4
```

The titles page must leave `<html>` and `<body>` without a background, and should match the footage's size,
fps and duration. MP4 cannot carry transparency, so `--alpha` refuses an `.mp4` output. `--alpha` with
`--stills` gives transparent stills for checking placement over a frame of the footage. The `.mov` is large
(an intermediate, not a deliverable); delete it after compositing.

First use: run `npm install` inside `<skill>/scripts` (installs `puppeteer-core`; it drives the Chrome already
on the machine). Needs `ffmpeg` on PATH. A 60 s 1080×1920 film takes a few minutes; run long renders in the
background.

# Techniques for the built-in engine

Patterns proven in a showcase film (a 30 s Arabic product reel with a code-made score). Each is a few lines
inside `MG.add(t => …)` and stays a pure function of time, so it renders identically every run. Use two or
three per film where they prove a claim; all of them at once is noise.

## Contents
1. Music-reactive visuals
2. Sound design scored to picture
3. Transitions over a cut
4. Camera shake
5. 3D scenes with CSS
6. Baked physics
7. Particles
8. Stroke drawing
9. State changes on a beat
10. Arabic and other RTL scripts
11. Pitfalls found the hard way

## 1. Music-reactive visuals
Load `out/score.js` (from `score.mjs`) before your script. Derive an envelope from the kick times and feed it
to a CSS variable; anything can then use `calc()` on it.

```js
const kickEnv = (t) => { let last = -9; for (const k of SCORE.kicks) { if (k > t) break; last = k; } return Math.exp(-(t - last) * 7); };
MG.add((t) => document.documentElement.style.setProperty('--pulse', kickEnv(t).toFixed(3)));
```
```css
.bg { opacity: calc(.75 + var(--pulse) * .25); }
.index { transform: scale(calc(1 + var(--pulse) * .05)); }
```
Keep it subtle (≤5% scale, ≤25% brightness). A tiny equaliser beside the watermark, driven by the same
envelope, tells the viewer the picture is listening to the music.

## 2. Sound design scored to picture
Write the storyboard on the beat grid first, then list one hit per visible event in `score.json`:
`pop` for things appearing, `tick` for counters and list rows, `ding` for success, `thud` for landings and
stamps, `whoosh` starting ~0.4 s before a cut, `riser` ending on a reveal, `impact` on the reveal itself.
Silence is a tool: an empty section for the bar before the reveal makes the drop land.
An entrance animation should *finish* on its hit, not start on it: for a 0.7 s drop that lands at 62%,
start it 0.434 s early.

## 3. Transitions over a cut
One full-frame panel in the accent colour, swept across so it fully covers the frame at the cut time; the
scene swap happens underneath it. One transition style for the whole film.

```js
const cuts = [4, 8, 13, 18, 23, 26];
MG.add((t) => { let x = -140; for (const c of cuts) { const p = (t - (c - .2)) / .4; if (p > 0 && p < 1) x = -125 + 250 * MG.ease.inOut(p); }
  panel.style.transform = `translateX(${x}%) skewX(-12deg)`; });
```

## 4. Camera shake
Wrap all scenes in one `#stage` and offset it with a decaying oscillation at each big hit. Amplitude 12–26 px,
gone in 0.5 s.

```js
for (const [t0, a] of shakes) { const u = t - t0; if (u >= 0 && u < .7) { const d = a * Math.exp(-u * 8); x += d * Math.sin(u * 83); y += d * Math.cos(u * 67); } }
```

## 5. 3D scenes with CSS
`perspective` on a wrapper, `transform-style: preserve-3d` on the object, and drive rotation from time for a
slow camera orbit (15–40° over a scene).

- **Device or card:** `rotateX/rotateY/rotateZ` lerped across the scene; enter by translating up while
  un-tilting. Use `overflow: hidden` inside for sheets that slide up.
- **Ground plane with standing labels (billboards):** tilt a plane with `rotateX(58deg) rotateZ(rz)`. Children
  positioned on it with `left/top` stand upright and face the camera if they apply the inverse rotation,
  `rotateZ(-rz) rotateX(-58deg)`, with `transform-origin: 50% 100%` and negative margins so their bottom
  centre sits on the point. Add a flat radial-gradient shadow at the same point. Move things by lerping
  `left/top`; add `translateZ` mid-move for a hop.
- Text on a tilted plane is unreadable; put words on billboards or outside the 3D scene.

## 6. Baked physics
Closed form whenever possible: after a trigger time `t0`, with `u = t - t0`,
`x = vx·u`, `y = vy·u + ½·g·u²`, `rotation = w·u`. Give each object its own `vx, vy, w` (data attributes) so a
group scatters convincingly. For real collisions, simulate once at load with a fixed 1/fps step into an array
and index it by frame; never step a simulation from the render loop.

## 7. Particles
One full-frame `<canvas>` above everything. Each burst has a time, origin, seed and count; particle state is
computed from `u = t - burst.t`, with drag integrated in closed form: `d = (1 - e^(-k·u)) / k`,
`x = x0 + vx·d`, `y = y0 + vy·d + ½·g·u²`. Clear and redraw every frame. Seed with `MG.rand(seed)`.
Use the palette (accent, ink, one muted tone), 40–120 particles, on a success moment and the final slam.

## 8. Stroke drawing
Set `pathLength="1"` on any SVG shape, `stroke-dasharray: 1`, and animate `stroke-dashoffset` from 1 to 0.
Works for court lines, connectors, chart lines, a clock arc (`pathLength="60"` makes minutes trivial), and a
logo that draws as an outline and then fills (`fill-opacity` from 0 to 1 as the stroke completes).

## 9. State changes on a beat
Small CSS animations keyed by a second custom property keep markup declarative:
`.lit` (border and glow to accent), `.fill` (becomes the accent), `.dim` (fades back), `.redact` (blurs),
each with `animation-delay: calc((var(--from) + var(--lit)) * 1s)` and `forwards`. To animate an element that
also has an entrance, nest two elements: the outer enters, the inner changes state.

## 10. Arabic and other RTL scripts
- `<html lang="ar" dir="rtl">`; flex and grid then mirror by themselves. Use `margin-inline-start`, not left/right.
- No `letter-spacing` on Arabic (it breaks joining) and no uppercase tricks; use weight and size for hierarchy.
- Line-height 1.25–1.5 and extra bottom padding in pills and buttons; Arabic sits lower and has tall marks.
- Arrows flip: "next" points left (←).
- Set numerals and Latin brand words in a Latin font explicitly (a `.num` class) so they match across scenes.
- Fonts: on macOS `system-ui` gives a good Arabic sans, but **only at weights ≥ 600**; at 500 Chrome silently
  falls back to a different typeface. Render a specimen still and look. Prefer the brand's own font files
  with real bold weights when the user can provide them; a faux-bolded regular looks cheap.
- Reuse the product's own translated strings where they exist. Write new copy with the user's Arabic copy skill when one is available (for example `bilal-arabic-vocabulary-enhancer`), and have the user approve it before the full render (see SKILL.md step 2).
- Count-up numbers, clock sweeps and left-to-right charts can stay LTR inside `direction: ltr` islands.

## 11. Pitfalls found the hard way
- Class names used by the timeline (`in`, `out`, `wipe`, `pop`, `fill`, `lit`…) must not be reused for layout
  elements; a full-screen `.wipe` panel will swallow every `.in.wipe` element.
- A CSS entrance animation overrides any static `transform` on the same element (a centred `translateX(-50%)`
  is lost). Position with a wrapper and animate the child.
- Elements driven by `MG.add` must be hidden before their start time by the function itself (scale or opacity
  0); they have no CSS delay protecting them.
- Scrub a mid-entrance frame of every wordmark and headline: a half-revealed word can spell something else.
- Centre content vertically in the safe area (`justify-content: center` on the scene) or the lower half of a
  9:16 frame sits empty.
- Read stills at full resolution for text; thumbnails hide font fallbacks and clipped glyphs.

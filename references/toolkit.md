# Toolkit: specialist engines and libraries

Seven open-source projects that extend what code-made video can do. All were checked to exist on GitHub in
December 2026 (star counts and licenses as of then). Reach for one when the brief needs what it does; the
built-in HTML engine covers the rest.

**Before installing any of them:** these are third-party projects that run code on the user's machine and
change over time. Tell the user which one you want and why, get a yes, and skim the repo's current README for
the install steps (the ones below may have changed). Browsing a gallery for ideas needs no permission.

| # | Project | What it gives you | Stack | License |
|---|---|---|---|---|
| 1 | [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) | 99 named film styles, each a `STYLE.md` prompt + demo film made in code | JS, Claude Code plugin | see repo (mixed) |
| 2 | [Vincentwei1021/video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft) | 124 shot recipe cards / 150 motion previews for product promos, beat sync, sound design | Remotion (React/TS), Claude Code skill | Apache-2.0 |
| 3 | [ahujasid/mcp-for-blender](https://github.com/ahujasid/mcp-for-blender) | An MCP server that lets Claude drive Blender: build, light, animate and render real 3D | Python + Blender add-on | GPL-3.0 |
| 4 | [3b1b/manim](https://github.com/3b1b/manim) / [ManimCommunity/manim](https://github.com/ManimCommunity/manim) | The math-explainer animation engine: equations, graphs, geometry | Python | MIT |
| 5 | [patch-gg/pixelfx](https://github.com/patch-gg/pixelfx) | 244 pixel-art effects (fire, explosions, lightning, magic, weather, UI, transitions) as small JS files | JS, no deps, Claude Code skill | MIT |
| 6 | [librosa/librosa](https://github.com/librosa/librosa) | Audio analysis: tempo, beats, onsets, loudness | Python | ISC |
| 7 | [pmndrs/react-three-rapier](https://github.com/pmndrs/react-three-rapier) | Rapier rigid-body physics for React Three Fiber scenes | TS/React | MIT |

## 1. lemo-opuscar — named film styles

Use when the user wants a distinctive look (watercolor, neon tubes, LiDAR survey, paper cut…) or says the
output looks generic. The core idea is worth using even without installing: *name a style and hold the whole
film to it*. Gallery: https://lemomo-ai.github.io/lemo-opuscar/ — each style page shows stills and the
`STYLE.md` the agent follows.

Installed as a Claude Code plugin (user scope, one skill, no hooks or MCP servers). To install or update by hand:

```sh
claude plugin marketplace add lemomo-ai/lemo-opuscar
claude plugin install lemo-opuscar@lemolab
claude plugin marketplace update lemolab && claude plugin update lemo-opuscar@lemolab
```
Then: "Make a 45-second film in the **Neon Tubes** style about …". It is a complete film-making skill of its
own (downloads its library to `~/lemo-opuscar` on first use); when it's installed and the user names one of
its styles, let it drive rather than mixing it with the built-in engine.

## 2. video-shotcraft — shot recipes on Remotion

Use for product promos built from the user's real pages/screenshots, and for longer edits with captions and
sound design. Each recipe card is a tuned, named camera/motion move (e.g. *spotlight-hero-card*,
*exploded-view*, *panel-grid-moves*). Gallery: https://vincentwei1021.github.io/video-shotcraft/
Install per its README (it is a skill folder with a Remotion template). Usage pattern: pick shots by name in
the storyboard, then "build SHOT 05 for my video". Even uninstalled, browse the gallery to choose and name
shots, then implement them in the built-in engine.

Plain Remotion (`npx create-video@latest`) is the right base when a project needs React components, many
compositions, or programmatic variants (e.g. 50 personalised videos from data). Note Remotion's license
requires a paid company license for larger teams — mention it for commercial work.

## 3. Blender MCP — real 3D

Use when the brief needs true 3D: product turntables, depth of field, physically based materials, camera
moves through a scene. With Blender installed and no connector, script the scene in Python (`bpy`) and render
headless: `blender -b -P scene.py` (on macOS the binary is `/Applications/Blender.app/Contents/MacOS/Blender`).
That is reproducible and needs no setup. The MCP route (add-on enabled in Blender, server added to Claude, runs
via `uvx`; see the repo README) is for building a scene interactively. Blender text objects do not shape
Arabic or other joined scripts: render type in the built-in engine with a transparent background (`render.mjs --alpha`, see builtin-engine.md) and overlay it. Workflow: build and animate the scene through MCP, render
an image sequence or MP4 from Blender, then either deliver it or use it as a background layer and add titles
with the built-in engine (composite with ffmpeg `overlay`). 3D renders are slow — keep shots short and
preview at low samples.

For light 3D (isometric cards, simple extrusions, rotating logos) CSS 3D transforms or three.js inside the
built-in engine are much faster to make and render.

## 4. Manim — math and diagrams

Use for equations transforming into each other, function graphs, vector fields, geometric constructions,
number lines — anything where mathematical objects need to move correctly.

```sh
pip install manim            # community edition; needs ffmpeg, and LaTeX for typeset math
manim -qh scene.py MyScene   # renders media/videos/.../MyScene.mp4
```
`3b1b/manim` (ManimGL) is the author's own interactive version; the community edition is better documented
and the safer default. Render Manim scenes as clips (transparent with `-t`) and assemble them with other
scenes via ffmpeg, so the titles, progress dots and CTA stay in the film's main style.

## 5. pixelfx — pixel-art effects

Use for game-like punctuation: an explosion on a number landing, lightning on a transition, confetti on a
CTA, a pixel fire loop behind a title. Every effect is `src/fx/<category>/<name>.js`, dependency-free, drawn
into a small pixel frame you scale up with `image-rendering: pixelated`. Catalog:
https://patch-gg.github.io/pixelfx/

Inside the built-in engine: import the effect module, create it once with a fixed `seed`, and step it
deterministically — precompute its frames at load (N steps of 1/fps) and draw frame `Math.floor(t * fps)`
from `MG.add`. Do not advance it with real elapsed time, or renders will stutter and differ between runs.

## 6. librosa — beat sync

Use whenever there is a music track. `scripts/beats.py` wraps it:

```sh
pip install librosa
python3 scripts/beats.py track.mp3 > beats.json   # tempo, beats[], downbeats[], onsets[], duration
```
Put scene cuts on downbeats, large entrances on beats, small accents (dots, ticks) on onsets. If the
storyboard timing and the beats disagree by more than ~0.2 s, move the storyboard, or trim/loop the track.

## 7. Physics — Rapier / react-three-rapier

Use when things should fall, collide, pile up or bounce believably (letters dropping into a title, products
tumbling into a cart, a logo assembled from debris). `@react-three/rapier` is for React Three Fiber projects
(pairs naturally with Remotion's `@remotion/three`). In the built-in engine use the underlying
`@dimforge/rapier2d-compat` / `rapier3d-compat` package directly, or for a handful of boxes write a
30-line integrator.

Whichever you use, physics must be **baked**: run the simulation once with a fixed timestep (1/fps) at load,
store every body's position/rotation per frame, and have the frame function read from that array. A live
simulation advanced by the render loop is not seekable and will not reproduce.

## Combining engines

The reliable pattern is *clips + one master film*: render specialist shots (Manim, Blender, pixel effects)
to clips or PNG sequences, and assemble with ffmpeg; keep titles, the persistent frame and the CTA in one
engine so the film has a single style. Match fps and resolution across everything before assembling.

```sh
# concatenate same-format clips
printf "file '%s'\n" a.mp4 b.mp4 c.mp4 > list.txt && ffmpeg -f concat -safe 0 -i list.txt -c copy out.mp4
# transparent overlay on a background clip
ffmpeg -i bg.mp4 -i titles.mov -filter_complex overlay -c:a copy out.mp4
```

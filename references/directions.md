# Directions: how to shortlist three, and what each route is good and bad at

A **direction** is a complete answer to "what film is this?": a storytelling device, a look, and the route
(skill, engine or connector) that will make it. Choosing the direction is the decision that most determines
whether the film is memorable, so it gets its own step and the user's eyes before production.

## Contents
1. What makes a direction (and what does not)
2. Building the shortlist
3. The sameness test
4. Routes: strengths, weaknesses, cost
5. Picking lemo-opuscar styles for a topic
6. Worked example
7. When the user wants more than one

## 1. What makes a direction

Write each one as four things:

- **Device** — how the idea is told, in one sentence that could not describe a different film. "Three players
  wait beside an empty painted outline; you walk in and fill it" is a device. "Animated explainer of the
  feature" is not. Devices come from the topic: a metaphor, a single place, a character with a goal, one
  object transformed, a countdown, a before/after, a rule demonstrated by people.
- **Look** — a named style with its invariants: ground, palette with one accent, type, texture, how things
  move, how the camera behaves. Either a preset from `references/craft.md`, a lemo-opuscar style, or one you
  write in the same form.
- **Route** — what makes it: the built-in engine, the `lemo-opuscar` skill, Remotion, Manim, Blender, or a mix.
- **Sound** — the palette in a phrase (synth bed with foley hits; dry percussion only; a real track the user
  supplies; voiceover-led).

A direction is not a colour variant of another direction. If two shortlisted options share device and route
and differ only in palette or font, they are one option; replace the weaker.

## 2. Building the shortlist

Generate more than three, then cut. A reliable way to get range is to fill three different seats:

| Seat | What it is | Why it earns a place |
|---|---|---|
| **On-brand** | The brand's own colours and type, the product's real interface as hero, the most controllable route | The safe answer; fastest to revise; what a marketing team expects |
| **Distinctive** | A named style from outside the brand's world that suits the topic's subject (sport → pictograms, a rule → people in a place, a process → a line diagram) | Memorable in a feed; still clearly about the product |
| **Wild card** | A device or medium the user would not have asked for (one-take camera through a physical world, a hand-made medium, a game, a documentary form) | The one that gets shared; highest risk of missing |

Rules that keep the shortlist honest:

- The three must differ in **device**, and at least two must differ in **route**. Three options that all end
  in the built-in engine with different palettes is the failure this skill exists to prevent.
- Fit before novelty: each direction must make the topic's main claim *easier* to see, not just dress it. Say
  in one line what the viewer understands by the end.
- Respect the format. Check each style against the aspect ratio and length (some styles are 16:9 only, some
  need 60 s to breathe, some leave a vertical frame half empty). Say so when it applies.
- Include what the route needs that is not on the machine yet, and whether it needs anything from the user
  (footage, an image generator, a music track, a recorded voice).
- If the user already named a style or supplied a reference video, that is seat one; still offer two
  alternatives briefly, unless they said not to.

## 3. The sameness test

Before showing the shortlist, check each direction against the default output of an AI asked for "an
animation". Reject or rework a direction when most of these are true:

- dark gradient background with a glow; one accent colour used on everything
- centred headline that fades or slides up, then a subtitle, then cards
- rounded cards in a grid, pill badges, a phone mockup floating at an angle
- every scene built the same way; every entrance the same easing
- generic sans type with no scale contrast; no texture; no camera
- nothing on screen that could only belong to this topic

A direction passes when a single still from it could be recognised as *this* film: a specific place, object,
character, medium or composition that the topic suggested.

## 4. Routes: strengths, weaknesses, cost

Use these when writing the pros and cons. Times are for a 30 s vertical film on a laptop, from a clear brief,
and are rough.

| Route | Strong at | Weak at | Needs | Time | Revising |
|---|---|---|---|---|---|
| **Built-in engine** | Brand-exact type and UI, numbers and charts, tight sync to a coded score, Arabic/RTL, fast iteration | Drifts toward the generic look unless the device and style are strong; no real 3D or painterly media | Chrome, ffmpeg, Node | 20–40 min | Seconds per still, under a minute per render |
| **lemo-opuscar style** | A complete, opinionated film language (drawing engine, camera grammar, sound palette) far from the default look; 99 to choose from | Slower; each style has rules that may fight the brand or the format; overruns length; a few styles need footage or an image generator | Plugin + library (~30 MB + packages) | 25–40 min per film, heavier tokens | Rebuild with its `build.sh`; minutes |
| **Remotion (+ video-shotcraft)** | Films built from real screenshots or pages, long edits, captions, many variants from data | Setup weight; React project to maintain; company licence for larger teams | Node, a Remotion project, the skill folder | 40–60 min first time | Good once set up |
| **Manim** | Mathematical objects that must move correctly: equations, graphs, geometry | Anything that is not math; brand styling takes work | Python package; LaTeX for typeset maths (large) | 30–60 min | Re-render per scene |
| **Blender** (headless Python scripts, or live via MCP) | Real light, materials, depth of field, physical objects and product turntables | Slow renders; easy to look like stock 3D; its text objects do not shape Arabic or other joined scripts, so type is composited on top from the built-in engine | Blender app only for scripted scenes (`blender -b -P scene.py`); `uvx` and the Blender MCP connector only to drive it interactively | 1–3 h | Slow: re-render per shot |
| **pixelfx inside the built-in engine** | Game-like punctuation on hits and transitions | Clashes with calm or premium brands | The repo's effect files | adds 10–20 min | Easy |
| **Image-drawn styles** (lemo ✦, or generated plates animated in the built-in engine) | Illustrated characters and scenes code cannot draw well | Consistency between images; cost per image; rights questions | An image-generation connector or CLI the user provides | varies | Regenerate plates |

Costs worth saying out loud: lemo films in this project ran 32–34 s against a 30 s brief; a parallel run of
three used roughly 150–350 thousand tokens each. The built-in Arabic reel took a handful of renders at about
40 s each.

## 5. Picking lemo-opuscar styles for a topic

The full list is in `~/lemo-opuscar/styles/README.md` once the library is downloaded (99 styles in 15
categories); the gallery with demo films is https://lemomo-ai.github.io/lemo-opuscar/ . Read the first screen
of a style's `STYLE.md` before proposing it: the "Essence, and what it is not" section says what it demands.

Match by what the topic *is*, not by what looks nice:

| The topic is… | Styles that tend to fit |
|---|---|
| A sport, an activity, a set of items or steps | Pictogram Motion, Silhouette Rhythm, Rhythm Game Show, Microgame Frenzy |
| A rule, etiquette, a flow of people | Isometric People Scene, Transit Map, Blob Simulation, Stick-figure Explainer |
| An app or software feature | Tabletop App Flythrough, Dark Tech Keynote, Mascot Screencast, Spreadsheet Film |
| How something is built or works | Exploded Teardown, Blueprint, Line-Art Cutaway, Color-Coded Mechanism, Assembly-Line Diagram |
| A lesson or idea | Whiteboard Explainer, Chalkboard, Sketchnote, Marker on Paper, Tablet Sketch Explainer |
| A number or a trend | Data Storytelling, Data Physicalization, Swiss Motion Graphics, Scale Zoom Explainer |
| A place or a journey | Silkscreen Travel Poster, 3D Map Explainer, Tilt-Shift Miniature, Low-poly Isometric Island |
| A story with feeling | Watercolor Brush, Paper-cut Lightbox, Crayon Picture Book, Shadow Puppetry, Double Exposure |
| A launch with attitude | Bauhaus Shapes, Pop Art, Risograph Print, 60s Spy Title Sequence, Neon Tubes, Art Deco |

Watch for:

- **Edit & Documentary styles** (Sports Telestrator, Caption News, Visual Investigation…) are cut from real
  footage or documents the user must have. Do not shortlist them without that material.
- **✦ styles** (Text Flash Cuts, Comic History Cartoon, Manga Panels) need an image generator.
- **A style close to the brand's existing look** (for a dark, one-accent brand: Dark Tech Keynote) will read
  as "the same again". Offer it only as the on-brand seat.
- **Type rules**: several styles specify a serif, a mono or bilingual lines. With Arabic, keep the brand's
  Arabic face, drop letter-spacing, and note the deviation.
- **Vertical framing**: isometric and map styles can leave the lower third empty at 9:16; ask the direction to
  use the height.

## 6. Worked example

Brief: a 30 s vertical Arabic reel for a padel-academy app's new "session preferences" feature (choose a
partner, say you will be late, privately avoid someone; the coach reviews).

- **On-brand — "Court Night"** (built-in engine). Navy and yellow, the app's sheet as a tilting 3D phone, a
  court in perspective with billboard player tokens, a coded 120 bpm score with a hit on every event.
  *Pros:* brand-exact, Arabic handled natively, fastest to revise. *Cons:* closest to what other tools make.
- **Distinctive — Pictogram Motion** (lemo-opuscar). Chat bubbles pile into a wall and collapse into the
  feature's name; then one colour-coded card per preference with geometric athletes. *Pros:* reads as sport
  at a glance; the 01/02/03 structure is native to the style. *Cons:* the style's palette overrides the brand
  until the end card.
- **Wild card — Tabletop App Flythrough** (lemo-opuscar). A pixel-toy padel player hops across the app's
  screens laid out as paper cards on a sunlit desk, in one take. *Pros:* nobody else's feature video looks
  like this. *Cons:* busiest frame; edges crop in close shots; longest to produce.

## 7. When the user wants more than one

Make each film in its own project folder with a subagent, in parallel, from **one shared brief file**
(`assets/brief-template.md` filled in). The brief carries the facts, approved copy, fonts, assets, format and
what "done" means, so the films differ only in direction. Ask each agent to list any new on-screen copy, the
checks it ran, and its deviations. Look at a contact sheet of every final MP4 yourself before sending it.

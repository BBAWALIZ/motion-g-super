---
name: motion-g-super
description: Direct and produce motion graphics videos made in code, delivered as a finished MP4 — explainers, social reels/shorts (9:16), product promos, launch teasers, listicles, kinetic typography, animated data/stat videos, logo stings, intros/outros. Use this skill whenever the user asks for a video, animation, reel, motion graphic, animated explainer, promo, or "make this move", wants to turn a script, article, product page, feature or data into a video, asks which style, look, engine or tool to use for a video, or wants to study a reference video — even if they don't say "motion graphics". It acts as the creative director: it shortlists three genuinely different directions with pros and cons, checks which skills, engines and connectors (lemo-opuscar film styles, the built-in HTML→MP4 renderer, Remotion, Manim, Blender, image generators) are installed, guides the user through onboarding what is missing, then produces the chosen direction and checks the real frames, so the result is distinctive rather than the default AI look.
---

# Motion graphics: direction first, then production

This skill is a creative director with a toolbox. Its main job is to help the user choose **what film to
make** and **which route makes it**, then to see that route through to a finished MP4.

Why direction comes first: code-made video fails by sameness. Ask any model for "an animation" and you get a
dark gradient, a centred headline sliding up, rounded cards, one glow colour. Better code does not fix that;
a better decision does. A film is memorable when it has a *device* that could only belong to its topic and a
*look* with rules, made by the route that is actually good at that look. So the skill spends its effort on
that decision, shows the user real alternatives, and only then builds.

## Workflow

### 1. Brief (ask only what you can't infer)

Establish: purpose and audience, platform (sets aspect ratio and length), the message in one sentence, the
call to action, brand assets (logo, colours, fonts, screenshots), language, and whether there is voiceover,
music, footage or a reference video. Defaults when unstated: 9:16 1080×1920 for social, 16:9 1920×1080
otherwise; 30 fps; 20–60 s. If the user gave a reference video, study it with `scripts/study_video.sh`
(contact sheets + transcript) before proposing anything.

If the subject is the user's own product, read the product (repo, site, strings) for facts and existing
wording rather than asking; do not claim what the product does not do.

### 2. Take inventory

Run `sh scripts/inventory.sh` and look at the session's own skills and connectors (a shell cannot see those).
`references/onboarding.md` says what to look for. The point is to know, before proposing, which routes are
ready, which need setup, and which need something only the user has. Do this quietly; report it only as the
"readiness" line of each direction.

### 3. Shortlist three directions

Read `references/directions.md`. Build more candidates than you need, run its sameness test, and keep three
that differ in **device**, with at least two differing in **route**: an on-brand one, a distinctive one, and a
wild card. Load the `impeccable` skill, when it is available, for judgement on type, colour and hierarchy
while shaping the looks (it is written for interfaces: use its design judgement, ignore what concerns live
pages).

Present them in the conversation in this shape, in the user's language, and keep it scannable:

```
**1. <Name>** — <seat: on-brand | distinctive | wild card>
Device: <one sentence only this film could have>
Look: <style name; ground, accent, type, motion in a phrase>
Made with: <route>   Sound: <palette>
Readiness: <Ready | Needs setup: what, size, time | Needs from you: what>
Pros: <two or three, specific to this topic>
Cons: <two or three, honest; include format or brand conflicts>
Effort: <rough time; how easy it is to revise>
```

Then give **one recommendation with its reason**, and ask which to make. Offer "more than one" as a real
option: seeing two directions side by side is often the fastest way to decide (see directions.md §7).

Show pictures when you can: link a style's gallery page, or render one still per direction if the route is
ready and it takes under a few minutes. A described look is weaker than a seen one.

Skip the shortlist only when the user has already fixed both the look and the route, or asks for a quick
draft; even then say in one line what you chose and one alternative.

### 4. Onboard what the chosen direction needs

If the choice is not "Ready", walk the user through it using `references/onboarding.md`: say what will be
installed or connected, where, how big, its licence, and what it lets the film do; ask; install; verify;
re-run the inventory. Installing runs third-party code and connecting uses the user's accounts, so each one
is their decision, and steps only they can do (signing in, enabling an add-on, restarting) are spelled out
for them. Install only what this film needs. If they decline, fall back to the next direction rather than
quietly rebuilding the same idea on a weaker route.

### 5. Script and beat sheet

Write the on-screen copy or narration, then a beat sheet (`references/craft.md` has structure, pacing and
named shots):

| time | words (VO / on-screen) | shot (named) | what proves the claim on screen |
|---|---|---|---|

Every claim gets a small visual demonstration, not just its words. If a beat is only text, redesign it.
Show the beat sheet for anything over ~15 s unless the user asked not to be stopped.

For Arabic on screen or in voiceover, load the user's Arabic copy skill when one is available (for example `bilal-arabic-vocabulary-enhancer`): reuse the
product's existing strings unchanged, write new lines in its register, and get new lines approved before the
final render (drafts and stills can proceed). For other languages, use the user's copy skill if they have one.

### 6. Produce with the chosen route

- **Built-in engine** → `references/builtin-engine.md` (timeline model, audio, render commands) and
  `references/techniques.md` (3D, physics, particles, music-reactive visuals, RTL).
- **`lemo-opuscar` style** → load that skill and let it make the whole film with its own workflow; do not mix
  its pipeline with the built-in engine in one film. Hand it the brief, the approved copy and the format.
  Its styles are tuned for high effort. Hold it to the length: its films tend to overrun.
- **Remotion, Manim, Blender, pixel effects, physics** → `references/toolkit.md` for use and for combining
  clips into one master film.
- **Several directions at once** → one subagent per film, each in its own folder, all from one shared brief
  written from `assets/brief-template.md`.

Whatever the route: keep fonts and assets local, make everything reproducible from one command, and run long
renders in the background.

### 7. Look at the real output, then deliver

Extract frames from the final MP4 (`scripts/study_video.sh out/video.mp4`, or ffmpeg contact sheets) and read
them yourself, including films a subagent or another skill made. Check: text inside the frame, not clipped or
overlapping, shaped and ordered correctly for its language; nothing mid-entrance at a cut; no dead frames;
the frame's whole height used; the accent used for meaning; the last frame held long enough to read; and the
sameness test from directions.md once more on three random stills. Fix and re-render.

Deliver: the MP4 path, duration and resolution; which direction it is and what makes it this film; any new
copy for review; what you checked and what you could not (you cannot hear audio: say what was measured
instead); and how to ask for changes. If more than one direction was made, compare them in a short table.

## Files

- `references/directions.md` — how to build the three-direction shortlist, the sameness test, strengths and weaknesses of every route, matching lemo-opuscar styles to topics, a worked example. Read at step 3.
- `references/onboarding.md` — finding what is installed, and installing or connecting what is missing, per route. Read at steps 2 and 4.
- `references/craft.md` — structure, pacing, named shots, style presets for the built-in engine. Read at step 5.
- `references/builtin-engine.md` — building, scoring and rendering with the skill's own HTML→MP4 engine.
- `references/techniques.md` — worked patterns: 3D, baked physics, particles, music-reactive visuals, transitions, Arabic/RTL.
- `references/toolkit.md` — the specialist projects (lemo-opuscar, video-shotcraft/Remotion, Blender MCP, Manim, pixelfx, librosa, Rapier): what each does and how to combine them.
- `scripts/inventory.sh` — read-only check of tools, engines and the lemo-opuscar plugin on this machine.
- `scripts/render.mjs` — HTML → MP4 / stills; `--alpha` renders transparent titles to overlay on footage from another engine. `scripts/score.mjs` — music bed and sound design from a JSON spec. `scripts/beats.py` — beats from a music file (needs librosa). `scripts/study_video.sh` — contact sheets and transcript of any video.
- `assets/template.html` — starter film and timeline runtime for the built-in engine. `assets/brief-template.md` — the shared brief for films made by subagents or other skills.

# motion-g-super

A Claude Code skill for making motion graphics videos in code, delivered as a finished MP4: reels and shorts,
explainers, product promos, launch teasers, kinetic typography, animated stats, logo stings.

It acts as a creative director first and a producer second. Code-made video usually fails by sameness (dark
gradient, centred headline, rounded cards), so the skill spends its effort on the decision before it builds:

1. **Brief** – asks only what it can't infer; for your own product it reads the repo for facts and wording.
2. **Inventory** – checks which engines and tools are on your machine (read-only).
3. **Three directions** – an on-brand one, a distinctive one and a wild card, each with its idea, look,
   route, pros, cons and effort, plus one recommendation.
4. **Onboarding** – if the chosen direction needs something missing, it says what and asks before installing.
5. **Script and beat sheet** – every claim gets a visual demonstration.
6. **Production** – with the chosen route; several directions can be made in parallel.
7. **Check and deliver** – it reads frames from the real MP4 and fixes what it finds.

## Examples

Two features of one app, each filmed in several directions from a single brief. Every film is 30 to 40 seconds,
1080×1920, Arabic, with a score made in code. Click a preview to open the full clip.

**Feature A: session preferences**

| Built-in engine | lemo-opuscar: Pictogram Motion | lemo-opuscar: Isometric People Scene | lemo-opuscar: Tabletop App Flythrough |
|:---:|:---:|:---:|:---:|
| [![Built-in engine](examples/preferences-builtin.gif)](examples/preferences-builtin.mp4) | [![Pictogram Motion](examples/preferences-pictogram.gif)](examples/preferences-pictogram.mp4) | [![Isometric People Scene](examples/preferences-isometric.gif)](examples/preferences-isometric.mp4) | [![Tabletop App Flythrough](examples/preferences-tabletop.gif)](examples/preferences-tabletop.mp4) |

**Feature B: anonymous player feedback** (the skill's three-direction shortlist, all three made)

| On-brand: built-in engine | Distinctive: lemo-opuscar Halftone Dossier | Wild card: Blender 3D with overlaid titles |
|:---:|:---:|:---:|
| [![Reasons board](examples/feedback-board.gif)](examples/feedback-board.mp4) | [![Case file](examples/feedback-dossier.gif)](examples/feedback-dossier.mp4) | [![The racket remembers](examples/feedback-racket.gif)](examples/feedback-racket.mp4) |

The clips here are reduced to 720p to keep the repository small.

## Install

```sh
git clone https://github.com/BBAWALIZ/motion-g-super.git ~/.claude/skills/motion-g-super
npm install --prefix ~/.claude/skills/motion-g-super/scripts
```

Then, in Claude Code, type `/motion-g-super` followed by what you want, for example
`/motion-g-super a 30-second reel for our new feature`. It also triggers when you ask for a video, reel or
animation.

To update: `git -C ~/.claude/skills/motion-g-super pull`.

## Requirements

- Claude Code
- Node.js 18 or later, and `ffmpeg` on your PATH
- Chrome, Chromium, Edge or Brave (the renderer drives the browser you already have; set `CHROME_PATH` if
  it is somewhere unusual)

Everything else is optional and the skill tells you when a direction needs it:

| Route | Good for | Needs |
|---|---|---|
| Built-in engine (web page rendered to MP4, synthesised score) | Brand-exact UI films, fast revisions | the requirements above |
| [lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) film styles | Strong illustrated or documentary looks | its Claude Code plugin |
| Blender, scripted headless | True 3D | Blender |
| Manim, Remotion, pixel effects | Maths animation, React video, pixel looks | each tool |

## What's inside

- `SKILL.md` – the workflow.
- `references/` – directions, onboarding, craft, the built-in engine, techniques (3D, physics, music-reactive
  visuals, Arabic/RTL) and the toolkit of specialist engines.
- `scripts/render.mjs` – web page to MP4 or stills; `--alpha` renders transparent titles to lay over footage
  from another engine.
- `scripts/score.mjs` – music bed and sound design from a JSON spec.
- `scripts/inventory.sh` – read-only check of what is installed.
- `scripts/study_video.sh` – contact sheets and transcript of a reference video.
- `scripts/beats.py` – beats from a music file (needs librosa; not yet tested).
- `assets/` – a starter film page and a shared brief template.

## Notes

- Tested on macOS. The renderer looks for Chrome in the usual Linux and Windows places too, but those are
  untested.
- The score is synthesised in code. It is a bed, not a produced track; swap in real music when it matters.
- Third-party tools the skill can guide you to install have their own licences; check them before
  commercial use.

## Licence

MIT. See [LICENSE](LICENSE).

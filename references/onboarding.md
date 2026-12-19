# Onboarding: getting a missing skill, engine or connector ready

A direction is only real if its route works on this machine. This file says how to find out what is there,
and how to walk the user through adding what is not. `references/toolkit.md` describes what each project is
and how to use it once installed.

## 1. Find out what is there

1. Run `sh <skill>/scripts/inventory.sh`. It is read-only and lists command-line tools, the lemo-opuscar
   plugin and library, and specialist engines as `ready` or `missing`.
2. Look at the session itself, which a shell cannot see:
   - **Skills**: is `lemo-opuscar`, `impeccable`, an Arabic (or other language) copy skill in the
     available-skills list?
   - **Connectors (MCP)**: is there an image generator, a voice/TTS tool, a Blender connector in the tool
     list? If connectors need sign-in, the session says so; tell the user which one and that it must be
     authorised in the app before that direction can start.
3. Ask the user only for what neither can tell you: do they have footage, a music track, a recorded voice,
   brand fonts.

Mark every shortlisted direction **Ready**, **Needs setup** (say what, how big, how long) or **Needs
something from you** (say what).

## 2. How to onboard

Onboarding installs third-party code or connects an account, so it is the user's decision each time.

- Propose it with the direction, not before: "This direction needs X. Installing it does Y (size, time,
  where it goes). Licence: Z." Then ask, as a question on its own line.
- Install only what the chosen direction needs. Do not pre-install the toolkit.
- Prefer the route's official installer and read its current README first; commands below were right in
  December 2026 and may have moved.
- After installing, verify with the check given, and re-run `inventory.sh`.
- Things only the user can do (signing in to a connector, enabling a Blender add-on, toggling plugin
  auto-update, restarting Claude Code): give the exact clicks and wait.
- If the user declines, keep the direction on the shortlist marked "not available" and recommend the next.

## 3. Per route

| Route | Install | Verify | Size / time | User-only steps | Licence note |
|---|---|---|---|---|---|
| **Core** (ffmpeg, Node, Chrome, renderer) | `brew install ffmpeg node`; `npm install` in `<skill>/scripts` | `inventory.sh` core section all `ready` | small; 1–3 min | Installing Chrome | — |
| **lemo-opuscar** | `claude plugin marketplace add lemomo-ai/lemo-opuscar` then `claude plugin install lemo-opuscar@lemolab`; on first use its `setup.sh` clones `~/lemo-opuscar`, and `setup.sh deps` installs packages | `claude plugin list` shows it enabled; skill appears after a restart | ~30 MB + packages; 3–6 min | Restart Claude Code; optional auto-update toggle under `/plugin` → Marketplaces | Films are the user's, commercial included; style prompts CC BY-NC; some demo assets third-party |
| **librosa** | `python3 -m pip install librosa` (a virtualenv is cleaner) | `python3 -c "import librosa"` | ~150 MB with numpy/scipy; 1–2 min | — | ISC |
| **Manim** | `python3 -m pip install manim`; LaTeX only if typeset maths is needed | `manim --version` | package small; LaTeX is 1–4 GB | — | MIT |
| **Blender** | Install Blender. That is enough for scripted scenes: write `scene.py` with `bpy` and run `blender -b -P scene.py` to render frames. Add the MCP server (repo README; runs with `uvx`) only to build scenes interactively | `blender --version`; for MCP, a Blender tool appears in the session and answers a scene query | Blender ~1 GB | Enable the add-on inside Blender and press its connect button; add the connector in Claude | GPL-3.0 (the tool, not your renders) |
| **video-shotcraft / Remotion** | Clone the skill into `~/.claude/skills/`; `npx create-video@latest` for a project | Skill listed after restart; `npx remotion --version` | ~300 MB node_modules per project | Restart Claude Code | Apache-2.0; Remotion itself needs a paid company licence for larger teams |
| **pixelfx** | Copy the needed effect files into the film's project | Effect module imports in the page | KBs | — | MIT |
| **Image generator** | A connector or CLI the user already has | Generate one test image | — | Sign in / authorise the connector; costs credits | The provider's terms |
| **A design-judgement skill (`impeccable`)**, **a copy skill for the film's language** | Whatever the user's skill source is | Listed in available skills | — | Install from their skill manager | — |

## 4. Keeping installed things current

A scheduled task can update a plugin weekly and report what changed (for example one named
`lemo-opuscar-update-check`). Offer the same for anything else the user installs as a plugin; have the task
flag any new hooks, agents or MCP servers for review rather than accepting them silently.

#!/bin/sh
# inventory.sh — what this machine can make motion graphics with, right now.
# Prints one line per capability: "ready" or "missing", with what it unlocks. Read-only: installs nothing.
# Skills and MCP connectors loaded in the session are NOT visible from a shell: check the session's own
# available-skills list and tool list for those (see references/onboarding.md).
have() { command -v "$1" >/dev/null 2>&1; }
row() { printf '%-8s %-22s %s\n' "$1" "$2" "$3"; }
SK=$(cd "$(dirname "$0")" && pwd)

echo "== Core (built-in engine)"
have ffmpeg && row ready ffmpeg "$(ffmpeg -version 2>/dev/null | head -1 | cut -d' ' -f1-3)" || row missing ffmpeg "encoding, stills, contact sheets — required by every direction"
have node && row ready node "$(node -v)" || row missing node "the renderer and the score synth"
[ -d "$SK/node_modules/puppeteer-core" ] && row ready renderer "puppeteer-core installed" || row missing renderer "run: npm install in $SK"
CH=""
for c in "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" "/Applications/Chromium.app/Contents/MacOS/Chromium" "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"; do [ -x "$c" ] && CH="$c" && break; done
[ -z "$CH" ] && for c in google-chrome chromium chromium-browser; do have "$c" && CH="$c" && break; done
[ -n "$CH" ] && row ready chrome "$CH" || row missing chrome "a Chromium browser draws the frames"

echo "== Film styles"
if have claude && claude plugin list 2>/dev/null | grep -q "lemo-opuscar"; then
  V=$(claude plugin list 2>/dev/null | grep -A1 "lemo-opuscar" | grep -i version | awk '{print $2}')
  row ready lemo-opuscar "plugin ${V:-installed}"
else row missing lemo-opuscar "99 named film styles (plugin)"; fi
if [ -d "$HOME/lemo-opuscar/styles" ]; then
  N=$(ls "$HOME/lemo-opuscar"/styles/*/STYLE.md 2>/dev/null | wc -l | tr -d ' ')
  D=missing; [ -d "$HOME/lemo-opuscar/node_modules" ] && D=installed
  row ready lemo-library "$N styles at ~/lemo-opuscar, core packages $D"
else row missing lemo-library "downloads on the plugin's first use"; fi
[ -d "$HOME/lemo-my-styles" ] && row ready my-styles "saved styles in ~/lemo-my-styles" || row "-" my-styles "none saved yet"

echo "== Specialist engines"
PY=""; have python3 && PY=python3
pymod() { [ -n "$PY" ] && $PY -c "import $1" >/dev/null 2>&1; }
pymod librosa && row ready librosa "beat sync from a real track (scripts/beats.py)" || row missing librosa "beat sync from a real music track"
(have manim || pymod manim) && row ready manim "math and diagram animation" || row missing manim "equations, graphs, geometry"
BL=""; have blender && BL=blender; [ -x "/Applications/Blender.app/Contents/MacOS/Blender" ] && BL=/Applications/Blender.app
[ -n "$BL" ] && row ready blender "$BL — scriptable headless now (blender -b -P scene.py); the Blender MCP connector is only for driving it live" || row missing blender "real 3D: lighting, materials, cameras"
have uvx && row ready uvx "runs the Blender MCP server" || row missing uvx "needed by the Blender MCP server"
(have whisper-cli || have whisper || have whisper-cpp) && row ready whisper "transcripts of reference videos" || row missing whisper "transcripts of reference videos (optional)"
FOUND=""
for d in "$HOME/.claude/skills" "$PWD/.claude/skills"; do
  for s in video-shotcraft pixelfx; do [ -d "$d/$s" ] && FOUND="$FOUND $s"; done
done
case "$FOUND" in *video-shotcraft*) row ready video-shotcraft "Remotion shot recipes";; *) row missing video-shotcraft "promos from real screenshots (Remotion)";; esac
case "$FOUND" in *pixelfx*) row ready pixelfx "pixel-art effects";; *) row missing pixelfx "pixel-art effects";; esac

echo "== Voice"
have say && row ready say "macOS draft voices: $(say -v '?' 2>/dev/null | wc -l | tr -d ' ') installed" || row missing say "no built-in draft voice"

echo "== Check in the session, not here"
echo "skills: impeccable (design judgement), an Arabic copy skill, lemo-opuscar"
echo "connectors: an image generator (unlocks image-drawn styles), a voice/TTS tool, Blender MCP"

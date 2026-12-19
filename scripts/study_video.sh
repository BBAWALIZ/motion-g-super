#!/bin/sh
# Turn a video into things you can read: contact sheets of frames, and a transcript if possible.
# Use it on a reference video before imitating it, and on your own render before delivering it.
#
#   study_video.sh <video> [out_dir] [frames_per_second=2]
#
# Writes out_dir/sheet_NN.jpg (12 frames each, left-to-right then top-to-bottom, in time order),
# out_dir/info.txt, and out_dir/transcript.txt when the video has speech and whisper-cli plus a
# model are available (set WHISPER_MODEL=/path/to/ggml-*.bin). Needs ffmpeg.
set -eu

video="${1:?usage: study_video.sh <video> [out_dir] [fps]}"
out="${2:-study}"
rate="${3:-2}"
mkdir -p "$out"

command -v ffmpeg >/dev/null || { echo "ffmpeg is required (macOS: brew install ffmpeg)" >&2; exit 1; }

ffprobe -v error -show_entries format=duration:stream=codec_type,codec_name,width,height,r_frame_rate \
  -of default=nw=1 "$video" > "$out/info.txt"
cat "$out/info.txt"

ffmpeg -v error -y -i "$video" -vf "fps=$rate,scale=320:-1,tile=6x2:padding=4" "$out/sheet_%02d.jpg"
count=$(ls "$out"/sheet_*.jpg | wc -l | tr -d ' ')
echo "contact sheets: $count  (each cell = 1/$rate s; 12 cells per sheet)"

if grep -q "codec_type=audio" "$out/info.txt"; then
  ffmpeg -v error -y -i "$video" -vn -ac 1 -ar 16000 "$out/audio.wav"
  if command -v whisper-cli >/dev/null && [ -n "${WHISPER_MODEL:-}" ] && [ -f "$WHISPER_MODEL" ]; then
    whisper-cli -m "$WHISPER_MODEL" -f "$out/audio.wav" -l auto 2>/dev/null | grep -- '-->' > "$out/transcript.txt" || true
    echo "transcript: $out/transcript.txt"
  else
    echo "audio extracted to $out/audio.wav (no transcript: install whisper-cpp and set WHISPER_MODEL to transcribe)"
  fi
fi

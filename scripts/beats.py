#!/usr/bin/env python3
"""Print beat timing for a music file as JSON, for syncing cuts and entrances.

    python3 beats.py track.mp3 [--beats-per-bar 4] [--fps 30] > beats.json

Output: tempo (BPM), duration, beats[] (every beat, seconds), downbeats[] (first beat of each bar,
estimated as the strongest phase), onsets[] (every note attack). With --fps, times are snapped to
frame boundaries so a cut placed on one lands exactly on a frame.

Needs: pip install librosa
"""
import argparse
import json
import sys


def main():
    p = argparse.ArgumentParser()
    p.add_argument("audio")
    p.add_argument("--beats-per-bar", type=int, default=4)
    p.add_argument("--fps", type=float, default=0)
    a = p.parse_args()

    try:
        import librosa
        import numpy as np
    except ImportError:
        sys.exit("librosa is not installed. Run: pip install librosa")

    y, sr = librosa.load(a.audio, mono=True)
    onset_env = librosa.onset.onset_strength(y=y, sr=sr)
    tempo, beat_frames = librosa.beat.beat_track(onset_envelope=onset_env, sr=sr)
    beats = librosa.frames_to_time(beat_frames, sr=sr)
    onsets = librosa.onset.onset_detect(onset_envelope=onset_env, sr=sr, units="time")

    # Downbeats: pick the bar phase whose beats carry the most onset energy.
    n = max(1, a.beats_per_bar)
    strength = onset_env[beat_frames] if len(beat_frames) else np.array([])
    phase = 0
    if len(strength) >= n:
        phase = int(np.argmax([strength[k::n].mean() for k in range(n)]))
    downbeats = beats[phase::n]

    def snap(ts):
        if a.fps > 0:
            return [round(round(float(t) * a.fps) / a.fps, 4) for t in ts]
        return [round(float(t), 3) for t in ts]

    json.dump({
        "tempo": round(float(np.atleast_1d(tempo)[0]), 2),
        "duration": round(float(len(y) / sr), 3),
        "beats_per_bar": n,
        "beats": snap(beats),
        "downbeats": snap(downbeats),
        "onsets": snap(onsets),
    }, sys.stdout, indent=1)
    print()


if __name__ == "__main__":
    main()

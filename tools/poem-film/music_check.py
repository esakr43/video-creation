"""Check a generated music track for the two problems MusicGen continuation causes:
long silent stretches (the continuation fades out) and tempo changes between parts.

Usage: python music_check.py track.wav [window_seconds]
Prints silent stretches (below -45 dB for 1 s or more) and the beat period per window.
Fix silences with music_splice.py: keep the good parts and crossfade them, cutting
loops on a whole number of beats (bar = 2 x period) so the drums stay in time.
"""
import subprocess
import sys

import numpy as np

path = sys.argv[1]
win = float(sys.argv[2]) if len(sys.argv) > 2 else 20.0
SR = 16000
raw = subprocess.run(
    ["ffmpeg", "-loglevel", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
    check=True, capture_output=True,
).stdout
x = np.frombuffer(raw, np.float32)
dur = len(x) / SR
print(f"duration {dur:.1f}s")

hop = int(SR * 0.05)
frames = x[: len(x) // hop * hop].reshape(-1, hop)
db = 10 * np.log10((frames**2).mean(1) + 1e-12)
quiet = db < -45
start = None
for i, q in enumerate(np.append(quiet, False)):
    if q and start is None:
        start = i
    elif not q and start is not None:
        if (i - start) * 0.05 >= 1.0:
            print(f"SILENCE {start * 0.05:6.1f}s - {i * 0.05:6.1f}s")
        start = None


def period(seg):
    h = 256
    fr = np.lib.stride_tricks.sliding_window_view(seg, 1024)[::h]
    e = np.log1p((fr**2).sum(1))
    on = np.maximum(0, np.diff(e))
    on -= on.mean()
    ac = np.correlate(on, on, "full")[len(on) - 1 :]
    lags = np.arange(len(ac)) / (SR / h)
    m = (lags > 0.3) & (lags < 2.0)
    return lags[m][np.argmax(ac[m])] if m.any() and len(on) > 50 else float("nan")


t = 0.0
while t < dur - 2:
    seg = x[int(t * SR) : int(min(dur, t + win) * SR)]
    p = period(seg)
    print(f"{t:6.1f}s - {min(dur, t + win):6.1f}s  beat period {p:.3f}s (~{60 / p:.0f} bpm)")
    t += win

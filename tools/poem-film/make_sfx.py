"""Synthesize simple sound effects: desert wind bed, low impact hit, whoosh.

Usage: python make_sfx.py <out_dir>  -> sfx-wind.wav (85 s), sfx-impact.wav, sfx-whoosh.wav
"""
import sys

import numpy as np
import scipy.io.wavfile as wav
from scipy.signal import butter, sosfilt

out = sys.argv[1]  # output folder for the .wav files
SR = 44100
rng = np.random.default_rng(7)


def bandpass(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)


def save(name, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    wav.write(f"{out}/{name}.wav", SR, (x * 32767).astype(np.int16))


# Wind: band-passed noise with slow gusts, 85 s, stereo-ish by two noise sources.
n = SR * 85
t = np.arange(n) / SR
gust = 0.55 + 0.45 * np.sin(2 * np.pi * 0.07 * t) * np.sin(2 * np.pi * 0.023 * t + 1.3)
wind = np.stack([bandpass(rng.standard_normal(n), 200, 1400) * gust, bandpass(rng.standard_normal(n), 220, 1300) * gust], 1)
save("sfx-wind", wind)

# Impact: falling sine thump + short noise crack, 2.5 s.
n = int(SR * 2.5)
t = np.arange(n) / SR
thump = np.sin(2 * np.pi * (90 * t - 25 * t * t)) * np.exp(-t * 3.2)
crack = bandpass(rng.standard_normal(n), 800, 6000) * np.exp(-t * 30)
save("sfx-impact", thump + 0.5 * crack)

# Whoosh: noise swept through a rising band, 1.2 s.
n = int(SR * 1.2)
t = np.arange(n) / SR
env = np.sin(np.pi * t / t[-1]) ** 2
noise = rng.standard_normal(n)
chunks = []
for i in range(12):
    a, b = i * n // 12, (i + 1) * n // 12
    lo = 300 + i * 250
    chunks.append(bandpass(noise[a:b], lo, lo * 3))
save("sfx-whoosh", np.concatenate(chunks) * env)
print("ok")

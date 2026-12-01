"""Generate long music sections with MusicGen on CPU, extending each section by
continuation (the last seconds of audio are fed back as a prompt) so it stays coherent.

Usage: python gen_music.py sections.json out_dir
sections.json: [{"name", "prompt", "seconds", "seed"?}]
"""
import json
import os
import sys
import time

import numpy as np
import scipy.io.wavfile as wavfile
import torch
from transformers import AutoProcessor, MusicgenForConditionalGeneration

MODEL = "facebook/musicgen-medium"
CHUNK_NEW = 20  # seconds of new audio per continuation step
CONTEXT = 10  # seconds fed back as the audio prompt

jobs_path, out_dir = sys.argv[1], sys.argv[2]
os.makedirs(out_dir, exist_ok=True)
torch.set_num_threads(os.cpu_count() or 4)

processor = AutoProcessor.from_pretrained(MODEL)
model = MusicgenForConditionalGeneration.from_pretrained(MODEL)
model.eval()
sr = model.config.audio_encoder.sampling_rate
fr = model.config.audio_encoder.frame_rate  # tokens per second


def generate(prompt, seconds, audio_prompt=None):
    kwargs = {"text": [prompt], "padding": True, "return_tensors": "pt"}
    if audio_prompt is not None:
        kwargs.update(audio=[audio_prompt], sampling_rate=sr)
    inputs = processor(**kwargs)
    with torch.no_grad():
        out = model.generate(
            **inputs, do_sample=True, guidance_scale=3.0, max_new_tokens=int(seconds * fr)
        )
    return out[0, 0].float().numpy()


for job in json.load(open(jobs_path, encoding="utf-8")):
    path = os.path.join(out_dir, f"{job['name']}.wav")
    if os.path.exists(path):
        continue
    torch.manual_seed(job.get("seed", 0))
    t0 = time.time()
    audio = generate(job["prompt"], min(30, job["seconds"]))
    while len(audio) / sr < job["seconds"]:
        context = audio[-CONTEXT * sr :]
        cont = generate(job["prompt"], CHUNK_NEW, audio_prompt=context)
        # The output starts with the prompt audio; keep only what is new.
        audio = np.concatenate([audio, cont[len(context) :]])
    audio = audio[: int(job["seconds"] * sr)]
    audio = audio / max(1e-6, float(np.abs(audio).max())) * 0.9
    wavfile.write(path, sr, (audio * 32767).astype(np.int16))
    print(f"{job['name']}: {len(audio) / sr:.0f}s audio in {time.time() - t0:.0f}s", flush=True)

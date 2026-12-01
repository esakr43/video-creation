"""Repaint one region of an existing image (keeps the rest identical).

Usage: python inpaint.py job.json
job.json: {"src", "out_prefix", "prompt", "negative", "box": [x0, y0, x1, y1], "strength", "seeds": [..]}
The box is painted as a soft ellipse mask.
"""
import json
import os
import sys

import torch
from compel import CompelForSDXL
from diffusers import EulerAncestralDiscreteScheduler, StableDiffusionXLInpaintPipeline
from PIL import Image, ImageDraw, ImageFilter

job = json.load(open(sys.argv[1], encoding="utf-8"))
torch.set_num_threads(os.cpu_count() or 4)

pipe = StableDiffusionXLInpaintPipeline.from_pretrained(
    "cagliostrolab/animagine-xl-4.0", torch_dtype=torch.bfloat16, use_safetensors=True
)
pipe.scheduler = EulerAncestralDiscreteScheduler.from_config(pipe.scheduler.config)
pipe.set_progress_bar_config(disable=True)
compel = CompelForSDXL(pipe)

src = Image.open(job["src"]).convert("RGB")
mask = Image.new("L", src.size, 0)
ImageDraw.Draw(mask).ellipse(job["box"], fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(12))

with torch.no_grad():
    cond = compel(main_prompt=job["prompt"], negative_prompt=job["negative"])
for seed in job["seeds"]:
    img = pipe(
        prompt_embeds=cond.embeds,
        pooled_prompt_embeds=cond.pooled_embeds,
        negative_prompt_embeds=cond.negative_embeds,
        negative_pooled_prompt_embeds=cond.negative_pooled_embeds,
        image=src,
        mask_image=mask,
        width=src.width,
        height=src.height,
        strength=job["strength"],
        num_inference_steps=30,
        guidance_scale=5.0,
        generator=torch.Generator("cpu").manual_seed(seed),
    ).images[0]
    out = f"{job['out_prefix']}-{seed}.png"
    img.save(out)
    print("saved", out, flush=True)

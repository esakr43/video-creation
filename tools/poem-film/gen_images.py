"""Generate anime stills on CPU with Animagine XL 4.0.

Usage: python gen_images.py jobs.json out_dir
jobs.json: [{"name", "prompt", "negative"?, "seed"?, "width"?, "height"?, "steps"?, "cfg"?}]
Existing outputs are skipped, so the script can be re-run after edits.
"""
import json
import os
import sys
import time

import torch
from diffusers import EulerAncestralDiscreteScheduler, StableDiffusionXLPipeline

QUALITY = "masterpiece, high score, great score, absurdres"
NEGATIVE = (
    "lowres, bad anatomy, bad hands, extra fingers, missing fingers, extra limbs, "
    "deformed, text, logo, signature, watermark, username, blurry, jpeg artifacts, "
    "worst quality, low quality, low score, bad score, average score, cropped, "
    "modern clothing, glasses, chibi"
)

jobs_path, out_dir = sys.argv[1], sys.argv[2]
os.makedirs(out_dir, exist_ok=True)
torch.set_num_threads(os.cpu_count() or 4)

pipe = StableDiffusionXLPipeline.from_pretrained(
    "cagliostrolab/animagine-xl-4.0", torch_dtype=torch.bfloat16, use_safetensors=True
)
pipe.scheduler = EulerAncestralDiscreteScheduler.from_config(pipe.scheduler.config)
pipe.set_progress_bar_config(disable=True)
# Compel splits long prompts into 77-token chunks so nothing gets truncated.
from compel import CompelForSDXL

compel = CompelForSDXL(pipe)

# Character consistency: jobs with "ref" are conditioned on a reference face via
# IP-Adapter. Run ref and non-ref jobs in separate invocations.
JOBS = json.load(open(jobs_path, encoding="utf-8"))
USE_REF = any("ref" in j for j in JOBS)
if USE_REF:
    from PIL import Image

    pipe.load_ip_adapter(
        "h94/IP-Adapter",
        subfolder="sdxl_models",
        weight_name="ip-adapter-plus-face_sdxl_vit-h.safetensors",
        image_encoder_folder="models/image_encoder",
    )

for job in JOBS:
    out = os.path.join(out_dir, f"{job['name']}.png")
    if os.path.exists(out):
        continue
    t0 = time.time()
    extra = {}
    if USE_REF:
        # Jobs without a ref still need an image once the adapter is loaded; scale 0 ignores it.
        ref = job.get("ref") or next(j["ref"] for j in JOBS if "ref" in j)
        pipe.set_ip_adapter_scale(job.get("ref_scale", 0.6) if "ref" in job else 0.0)
        extra["ip_adapter_image"] = Image.open(ref).convert("RGB")
    with torch.no_grad():
        cond = compel(
            main_prompt=f"{QUALITY}, {job['prompt']}",
            negative_prompt=job.get("negative", NEGATIVE),
        )
    image = pipe(
        prompt_embeds=cond.embeds,
        pooled_prompt_embeds=cond.pooled_embeds,
        negative_prompt_embeds=cond.negative_embeds,
        negative_pooled_prompt_embeds=cond.negative_pooled_embeds,
        width=job.get("width", 768),
        height=job.get("height", 1344),
        num_inference_steps=job.get("steps", 25),
        guidance_scale=job.get("cfg", 5.0),
        generator=torch.Generator("cpu").manual_seed(job.get("seed", 1234)),
        **extra,
    ).images[0]
    image.save(out)
    print(f"{job['name']}: {time.time() - t0:.0f}s", flush=True)

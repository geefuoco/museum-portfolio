# Local image generation (no account, no user input)

Set up 2026-12-15 because the user prefers the agent to work without their input. Everything lives in `.local-models/` (gitignored).

## Why local

- The free Gemini API has no image quota (2026); the Gemini app needs the user.
- Anonymous Pollinations (`image.pollinations.ai`) still answers, but serves a weak model ("sana"), adds a watermark and returned an unrelated painting for a crown prompt. Not usable.
- This machine (Ryzen 7 7700X, 16 threads, 15 GB RAM, no GPU) runs SDXL on the CPU with stable-diffusion.cpp.

## Setup (reproduce)

```bash
mkdir -p .local-models/bin && cd .local-models
curl -sL -o sd.zip https://github.com/leejet/stable-diffusion.cpp/releases/download/master-1247-bb5af6a/sd-master-bb5af6a-bin-Linux-Ubuntu-24.04-x86_64.zip
python3 -c "import zipfile; zipfile.ZipFile('sd.zip').extractall('bin')" && rm sd.zip && chmod +x bin/sd-cli
curl -sL -o sd_xl_base_1.0.safetensors https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/resolve/main/sd_xl_base_1.0.safetensors
curl -sL -o sdxl-vae-fp16-fix.safetensors https://huggingface.co/madebyollin/sdxl-vae-fp16-fix/resolve/main/sdxl_vae.safetensors
curl -sL -o pixel-art-xl.safetensors https://huggingface.co/nerijs/pixel-art-xl/resolve/main/pixel-art-xl.safetensors
curl -sL -o lcm-lora-sdxl.safetensors https://huggingface.co/latent-consistency/lcm-lora-sdxl/resolve/main/pytorch_lora_weights.safetensors
```

Licences: SDXL base CreativeML Open RAIL++-M, Pixel Art XL and LCM LoRA open (check before shipping). About 7.8 GB in total.

## Use

- Text to image (1024, 8 LCM steps, cfg 1.5, q8_0): about 7 minutes. The first crown test came out clean pixel art on an exact 8 px grid, but the wrong object (a velvet cap, not a crown on a cushion), with a grey drop shadow and a noisy velvet texture.
- `brain/tools/regen.mjs`: image to image from the current sprite drawn at 8x (the LoRA's own pixel size), so the output keeps our design and size and comes back on an 8 px grid. Then it runs `pixelize.mjs` with `--cell 8`.

## First results (2026-12-15)

`brain/shots/regen-before-after.png` shows the current sprite on the left and the regenerated one on the right; each run took about 3 to 4 minutes at 768 px, strength 0.6.

- Crown: about as good as the trace. It is clean, but the gems read as a face.
- Skull: noisier than the trace (speckled bone texture), not crisper.
- Avatar: worse than the hand-drawn one. The outline is gone, the hair is long, the eyes are blue and there is no mouth.

Verdict: SDXL with Pixel Art XL (a 2023 model) is about at our current quality ceiling, so it does not give the step change. The next candidate is FLUX.2-klein-4B (Apache 2.0, a newer and stronger model) with the Limbicnation pixel-art LoRA (CC0 training data, transparent backgrounds). stable-diffusion.cpp supports it; expect slower CPU runs.

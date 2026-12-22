# Research: free methods for high-quality pixel art with LLMs (2026-12-15)

User verdict on the hand-drawn Avatar: "This isn't working"; renders are not improving. Asked for research on free methods.

## Findings

- What works in practice is a pipeline: an image model generates the art, deterministic code cleans it up (detect the fake pixel grid, downscale by block vote, quantize to a fixed palette, remove the background), and a person or agent makes small fixes in a pixel editor. The LLM orchestrates and critiques; it does not place pixels.
- LLMs placing pixels or writing drawing code (our approach so far) is the weakest path. Research on SVG and code graphics (IntroSVG, RefineSVG, Render-in-the-Loop, RLRF) gets gains only from a render, critique and revise loop, mostly with trained models. Agent-painting tools such as Texel Studio exist, but nothing compares them to diffusion.
- Free generators: the Gemini app (Nano Banana 2) is free, with character consistency from reference images, but Google says it struggles with small details. Local SDXL plus the Pixel Art XL LoRA, or FLUX.2-klein plus a pixel LoRA, is free but needs a GPU, and this machine has none (WSL, CPU only). Retro Diffusion has about 50 trial credits and PixelLab a free trial; both are dedicated pixel-art models and paid beyond that.
- Free cleanup tools: unfake.js (Node, image-q Wu quantization, block voting), pixel-art-grid-fixer (Node CLI), pixelart-cleaner (GPL), SpriteGrid (MIT, ComfyUI node), Pixilate (browser).
- Agent-to-editor: several Aseprite MCP servers (diivi, rkdfx, willibrandon pixel-mcp, aseprite-live-mcp). Aseprite is paid, or free if compiled from source; LibreSprite is a free fork.

## Implication

Our gap is the source art, not the renderer: tracing one painterly reference, or an LLM hand-placing pixels, cannot get to crisp. The candidate next step is per-asset sprites generated from STYLE-REF with an image model, run through grid and palette cleanup into our ramps, and loaded as PNG sprites. That needs the user's answer to open question 4 (allow sprite images).

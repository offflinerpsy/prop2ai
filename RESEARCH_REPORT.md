# AI Virtual Staging — Research Report v2

## Research Team Results (4 Specialized Agents)

### Executive Summary

4 research agents analyzed competitors, models, prompts, and pipelines:
- Agent 1: Competitor Intelligence + Model Scout
- Agent 2: Prompt Engineering Specialist
- Agent 3: Pipeline & Parameter Optimization
- Agent 4: Real-World Testing & Validation

### Critical Parameter Fixes

| Parameter | Before | After | Impact |
|-----------|--------|-------|--------|
| `guidance_scale` | 15 | **7.5** | Eliminates "deep-fried" over-saturated textures |
| `num_inference_steps` | 50 | **30** | Same quality, 40% faster, lower cost |
| `prompt_strength` | 0.5 (flat) | **0.35-0.85 per-style** | Proper balance per transformation type |
| Negative prompts | Basic | **+Anti-CGI** | "cartoon, anime, 3d render, plastic, waxy" |
| Positive prompts | Generic | **Material-precise** | "oiled oak" not "wood" |

---

## Top Models (Ranked)

### Tier 1: FLUX (Best Quality ~$0.05/run)
1. `black-forest-labs/flux-depth-pro` — Depth-conditioned, 9/10 structure
2. `black-forest-labs/flux-fill-pro` — Inpainting, pixel-perfect preservation
3. `black-forest-labs/flux-canny-pro` — Edge-conditioned

### Tier 2: Purpose-Built (~$0.007/run)
4. `adirik/interior-design` — 1.9M+ runs, proven (current)
5. `rocketdigitalai/interior-design-sdxl` — SDXL 1024×1024

---

## Proven Prompt Tokens

**Camera:** `chest-height camera, 24mm wide-angle, straight verticals, rectilinear lines`
**Photo:** `professional real estate photography, DSLR, 8K UHD, photorealistic`
**Light:** `soft natural daylight from windows, warm ambient lighting, accurate shadows`
**Anti-CGI:** `cartoon, anime, 3d render, CGI, plastic look, waxy, illustration, painting, sketch, oversaturated`
**Materials:** Use "oiled oak", "bouclé fabric", "honed travertine" — not "wood", "fabric", "stone"

## Per-Style prompt_strength

| Style | PS | Rationale |
|-------|----|-----------|
| Fresh Walls | 0.35 | Minimal — just refinishing |
| Quick Clean | 0.45 | Remove clutter only |
| Repaint & Light | 0.50 | Moderate — paint + fixtures |
| Curb Appeal | 0.60 | Moderate exterior |
| Empty & Renovated | 0.65 | Major — clear + refinish |
| Basic Staging | 0.75 | Major — add furniture |
| Full Staging | 0.80 | Heavy — designer staging |
| Renovation Preview | 0.85 | Maximum — full renovation |

## Implementation Status

- ✅ All 8 style prompts upgraded with proven patterns
- ✅ Model defaults fixed (guidance=7.5, steps=30)
- ✅ FLUX models added to admin (inactive, enable to use)
- ✅ Support for depth/inpaint model categories
- ⬜ ESRGAN upscaling post-processing
- ⬜ Two-stage pipeline: ZoeDepth → ControlNet-Depth
- ⬜ Selective inpainting with masks

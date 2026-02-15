# Pipeline & Parameter Optimization Report
> Research Date: February 15, 2026
> Scope: Technical pipeline and parameter optimization for structure-preserving room transformation
> Current stack: `adirik/interior-design` on Replicate, Node.js backend

---

## 1. RECOMMENDED PIPELINE (Ranked by Quality)

### Option A: Two-Stage Depth Pipeline (BEST — recommended upgrade)

**Architecture:** Depth Estimation → ControlNet Depth Generation

| Stage | Model (Replicate ID) | Purpose | Cost/run |
|-------|---------------------|---------|----------|
| Stage 1 | `lucataco/zoedepth` | Extract depth map from room photo | ~$0.01 |
| Stage 2 | `lucataco/controlnet-depth-sdxl-1.0` | Generate new interior conditioned on depth | ~$0.05–0.10 |

**Why this wins:**
- Depth map acts as a **hard geometric constraint** — walls, windows, floors, ceiling are locked
- Denoising strength can be pushed to **0.7–0.9** for bold restyling without structure drift
- Industry standard: Collov AI, Virtual Staging AI, StageHQ, and 7/10 top competitors use Depth + ControlNet

**Implementation (Node.js):**
```javascript
// Stage 1: Extract depth map
const depthOutput = await replicate.run("lucataco/zoedepth", {
  input: { image: imageDataUri }
});
const depthMapUrl = depthOutput; // URL to depth map image

// Stage 2: Generate with ControlNet Depth
const result = await replicate.run("lucataco/controlnet-depth-sdxl-1.0", {
  input: {
    image: depthMapUrl,
    prompt: "Modern Scandinavian living room, natural oak flooring, white walls, large windows, photorealistic, interior design magazine, 8k uhd",
    negative_prompt: "lowres, watermark, blur, distorted, impossible architecture, warped geometry",
    num_inference_steps: 30,
    guidance_scale: 7.5,
    condition_scale: 0.85  // how closely to follow depth map
  }
});
```

**Total cost:** ~$0.06–0.11 per generation (2 API calls)
**Quality:** 9/10 structure preservation, 9/10 photorealism

---

### Option B: Single Model — Purpose-Built (GOOD — simplest upgrade)

**Model:** `jschoormans/comfyui-interior-remodel` (Replicate)

| Metric | Value |
|--------|-------|
| Structure preservation | 9/10 |
| Cost per run | $0.14–0.22 |
| Runs on Replicate | 34.2K+ |

**Why:** Purpose-built for room redesign. Uses internal depth ControlNet weighted to ignore furniture but preserve architecture. Single API call, no pipeline orchestration needed.

**Alternative single models:**
- `rocketdigitalai/interior-design-sdxl` — Dual ControlNet (Depth + ProMax), 8/10 structure, $0.14/run
- `melgor/stabledesign_interiordesign` — Best for empty→furnished rooms, 8/10, $0.05–0.10/run
- `black-forest-labs/flux-depth-pro` — Flux-based, 9/10 structure, $0.05–0.10/run (Pro tier)

---

### Option C: Hybrid — IP-Adapter + ControlNet (BEST QUALITY but complex)

**Architecture:** Depth Estimation → ControlNet Depth + IP-Adapter Style Injection

| Stage | Component | Purpose |
|-------|-----------|---------|
| 1 | `lucataco/zoedepth` | Depth map extraction |
| 2 | ControlNet Depth SDXL | Lock room geometry |
| 3 | IP-Adapter | Inject style from reference image (no text prompt needed) |

**Why:** IP-Adapter lets users upload a "reference room" photo and applies its style to the target. This eliminates prompt engineering entirely and produces more coherent style transfers.

**When to use:** When you want to offer "Upload a style inspiration photo" as a feature.
**Cost:** ~$0.10–0.15 per generation (3 components)
**Complexity:** High — requires a model that supports both ControlNet + IP-Adapter (e.g., ComfyUI-based workflows on Replicate)

---

### Option D: Current Approach — Optimized (QUICK FIX — no architecture changes)

Keep `adirik/interior-design` but optimize parameters:

| Parameter | Current | Recommended | Impact |
|-----------|---------|-------------|--------|
| prompt_strength | 0.5 (flat) | **Per-task** (see table below) | Major improvement |
| guidance_scale | 15 | **7–9** | Reduces over-saturation, more photorealistic |
| num_inference_steps | 50 | **30** | Faster, same quality with DPM++ 2M Karras |
| negative_prompt | basic | **Architecture-preservation prompt** | Prevents geometry hallucination |

---

## 2. OPTIMAL PARAMETERS (Per Approach)

### For adirik/interior-design (current model, img2img)

| Parameter | Value | Notes |
|-----------|-------|-------|
| **prompt_strength** | See task table below | Controls how much image changes |
| **guidance_scale** | **7.5** | Sweet spot: follows prompt without artifacts |
| **num_inference_steps** | **30** | DPM++ 2M Karras converges at 25–30 |
| **negative_prompt** | See below | Architecture preservation keywords |

**prompt_strength by task:**

| Task | prompt_strength | Rationale |
|------|----------------|-----------|
| Wall repainting only | **0.30–0.35** | Minimal change, colors only |
| Lighting refresh | **0.40–0.45** | Moderate, keeps furniture |
| Furniture restyle | **0.45–0.55** | Balance: new furniture but same layout |
| Stage empty room | **0.65–0.75** | Must add furniture |
| Full makeover | **0.75–0.85** | Bold transformation |
| Complete redesign | **0.85–0.95** | Near-total regen (structure at risk without ControlNet) |

### For ControlNet Depth SDXL (recommended upgrade)

| Parameter | Value | Notes |
|-----------|-------|-------|
| **condition_scale** | **0.80–0.90** | How strictly to follow depth map. 0.85 is sweet spot |
| **guidance_scale** | **7.0–8.0** | Lower than img2img because depth map handles structure |
| **num_inference_steps** | **25–30** | DPM++ 2M Karras scheduler |
| **strength / denoising** | **0.75–0.90** | Can be high because depth map preserves geometry |
| **scheduler** | **DPM++ 2M Karras** | Gold standard for photorealistic interiors |
| **resolution** | **1024×1024** or **1152×768** | SDXL native resolution |

### For Flux Depth (next-gen)

| Parameter | Value | Notes |
|-----------|-------|-------|
| **guidance_scale** | **3.5–7.0** | Flux uses lower guidance than SD |
| **num_inference_steps** | **28–50** | Flux converges slower |
| **strength** | **0.80–0.95** | Depth map handles geometry |
| **resolution** | **1024×1024** | Native Flux resolution |

---

## 3. PARAMETER SENSITIVITY GUIDE

### prompt_strength / denoising_strength

```
0.0 ──────── 0.3 ──────── 0.5 ──────── 0.7 ──────── 1.0
│             │             │             │             │
No change    Color only    Restyle      Redesign      Full regen
             Perfect       Good         Some drift    No original
             structure     structure    at edges      preserved
```

**The math:** `Output = (1 - d) × Original + d × Generated`
- At 0.3: 70% original image retained → structure perfect, minimal style change
- At 0.5: 50/50 → good balance for furnished rooms → **current default**
- At 0.7: 30% original → bold changes, ControlNet needed to prevent drift
- At 0.9: 10% original → near-total regeneration

**Critical insight:** Without ControlNet, values above **0.6 risk structural distortion**. With ControlNet Depth, you can safely push to **0.85+** and get bold style changes while maintaining perfect room geometry.

### guidance_scale / CFG scale

```
1.0 ──────── 5.0 ──────── 7.5 ──────── 12 ──────── 20+
│             │             │             │             │
Ignore       Creative      Sweet spot   Over-         "Deep fried"
prompt       loose         photorealism saturated     artifacts
```

- **Below 5:** AI largely ignores the text prompt → "creative" but unpredictable
- **7.0–9.0:** SWEET SPOT for photorealism. Colors are natural, textures are realistic
- **10–15:** Prompt adherence is very strong but colors start over-saturating → our current 15 is too high
- **Above 15:** Artifacts, unnatural contrast, "deep-fried" look

**Recommendation:** Drop from **15 → 7.5** for immediate quality improvement.

### num_inference_steps

```
10 ──────── 20 ──────── 30 ──────── 50 ──────── 100+
│             │             │             │             │
Rough        Draft         Professional  Diminishing   Waste of $
preview      quality       quality       returns       (no visible
                           ✓ TARGET                    improvement)
```

- With DPM++ 2M Karras: **25–30 steps** achieves same quality as 50 steps with Euler
- Going from 30→50 adds ~0.5-2s processing time with negligible quality gain
- UniPC scheduler: can achieve good results in **10–15 steps** for rapid previews

**Recommendation:** Drop from **50 → 30** for same quality, faster generation, lower cost.

---

## 4. PREPROCESSING RECOMMENDATIONS

### Optimal Input Image

| Property | Recommendation | Why |
|----------|---------------|-----|
| **Resolution** | Resize to **1024×1024** (SDXL) or **768×768** (SD 1.5) | Must match model's native training resolution exactly |
| **Aspect ratio** | Use SDXL-aligned ratios: 1024×1024, 1152×768, 768×1152 | Dimensions must be multiples of 64 |
| **Total pixels** | Target ~1 megapixel (1,048,576 px) | SDXL optimal range |
| **Format** | JPEG or PNG | Both work; JPEG for smaller file size |
| **Max file size** | 10MB (recommended), 15MB (hard limit) | Larger causes timeouts |
| **Quality** | ≥ 72 DPI, no extreme compression | Heavily compressed JPEGs lose structure information |

### Preprocessing Pipeline (before sending to AI)

```
1. Validate image (is it actually a room photo?)
2. Resize to nearest SDXL-compatible resolution:
   - Landscape → 1152×768
   - Portrait  → 768×1152
   - Square    → 1024×1024
   Maintain aspect ratio, pad or center-crop
3. OPTIONAL: Auto-enhance (brightness/contrast normalization)
4. OPTIONAL: Generate depth map (for 2-stage pipeline)
```

### Image Quality Thresholds

| Metric | Minimum | Ideal |
|--------|---------|-------|
| Width | 512px | 1024px+ |
| Height | 512px | 768px+ |
| DPI | 72 | 150+ |
| Compression | JPEG q60+ | JPEG q80+ or PNG |
| Blur | No motion blur | Sharp, well-focused |
| Angle | Eye-level preferred | Eye-level |

### Photo Guidelines for Best Results
- **Eye-level shots** (not extreme angles) — helps AI understand room geometry
- **Straight lines visible** — walls, floor edges provide structural cues
- **Good lighting** — dark rooms lose detail in depth estimation
- **No extreme distortion** — wide-angle lens barrel distortion should be corrected

---

## 5. STRUCTURE PRESERVATION TECHNIQUES (Ranked)

### From Most to Least Effective

| Rank | Technique | Effectiveness | Implementation Complexity | Notes |
|------|-----------|--------------|--------------------------|-------|
| 1 | **ControlNet Depth + MLSD** (multi-ControlNet) | ★★★★★ 10/10 | High | MLSD at 1.0 strength, Depth at 0.6–0.8. Gold standard. Requires 2+ preprocessors and multi-ControlNet model. |
| 2 | **ControlNet Depth only** | ★★★★☆ 9/10 | Medium | Single depth map → ControlNet. Best bang-for-buck. Available on Replicate as single API call. |
| 3 | **Purpose-built models** (e.g., comfyui-interior-remodel) | ★★★★☆ 9/10 | Low | Model handles depth internally. Just one API call. Quality depends on specific model. |
| 4 | **ControlNet MLSD only** | ★★★★☆ 8/10 | Medium | Excellent for straight-line architecture (walls, windows). Misses curved/organic elements. |
| 5 | **ControlNet Canny** | ★★★☆☆ 7/10 | Medium | Preserves all edges including furniture → too restrictive for restyling. Better for refinement passes. |
| 6 | **img2img with low denoising** (0.3–0.5) | ★★★☆☆ 7/10 | Low | Simple but limits creative freedom. Current approach. Works for subtle changes only. |
| 7 | **Architecture-aware negative prompts** | ★★☆☆☆ 6/10 | Very Low | Free improvement. Add to any approach. Reduces hallucinated walls/windows. |
| 8 | **Inpainting (mask-based)** | ★★★★★ 10/10 (masked area) | Medium–High | Perfect control — only changes masked region. Requires mask generation. |
| 9 | **IP-Adapter + ControlNet** | ★★★★★ 10/10 | High | Best quality + style control. Requires multi-model orchestration. |

---

## 6. IMMEDIATE ACTION ITEMS (Priority Order)

### Quick Wins (implement today, no architecture changes)

1. **Drop guidance_scale from 15 → 7.5**
   - Immediate photorealism improvement
   - Reduces over-saturation and artifacts
   - Zero code complexity

2. **Drop num_inference_steps from 50 → 30**
   - Same visual quality
   - ~40% faster generation
   - Lower API cost

3. **Add architecture-preservation negative prompt:**
   ```
   impossible architecture, broken walls, floating stairs, disjointed rooms,
   altered room layout, different room shape, moved windows, changed ceiling,
   distorted perspective, warped geometry, impossible angles, extra walls,
   missing walls, curved walls where straight, warped floors
   ```

4. **Per-style prompt_strength** (already partially implemented):
   - Light restyling styles (Coastal, Japandi): 0.40–0.50
   - Medium restyling styles (Modern, Scandinavian): 0.50–0.60
   - Heavy restyling styles (Industrial, Art Deco): 0.65–0.75
   - Staging empty rooms: 0.75–0.85

### Medium-Term (1-2 weeks)

5. **Add input image resizing** to nearest SDXL-compatible resolution before sending to API
6. **Implement 2-stage depth pipeline** (Option A) as an alternative mode
7. **Test `jschoormans/comfyui-interior-remodel`** as a higher-quality model option

### Long-Term (1+ month)

8. **Multi-ControlNet pipeline** (Depth + MLSD) for maximum structure preservation
9. **IP-Adapter integration** for "upload style reference" feature
10. **Selective inpainting** mode for "change just the sofa" type requests

---

## 7. REPLICATE MODEL IDS REFERENCE

| Purpose | Model ID | Notes |
|---------|----------|-------|
| **Depth estimation** | `lucataco/zoedepth` | ZoeDepth, best quality depth maps |
| **ControlNet Depth SDXL** | `lucataco/controlnet-depth-sdxl-1.0` | SDXL + depth ControlNet |
| **ControlNet Depth SDXL** (alt) | `nateraw/controlnet-depth-sdxl-1.0` | Alternative deployment |
| **Flux Depth ControlNet** | `xlabs-ai/flux-controlnet-depth-diffusers` | Next-gen Flux-based |
| **Interior Remodel** | `jschoormans/comfyui-interior-remodel` | 9/10 structure, purpose-built |
| **Interior SDXL** | `rocketdigitalai/interior-design-sdxl` | Dual ControlNet |
| **StableDesign** | `melgor/stabledesign_interiordesign` | Best for empty→furnished |
| **Interior Design** | `adirik/interior-design` | Current model, 7/10 structure |
| **Flux Depth Pro** | `black-forest-labs/flux-depth-pro` | Highest quality |
| **Flux Canny Pro** | `black-forest-labs/flux-canny-pro` | Edge-locked generation |
| **SDXL RealVisXL** | `lucataco/realvisxl-v4.0` | Photorealism specialist |
| **Flux Dev** | `black-forest-labs/flux-dev` | General high quality |
| **Inpainting** | `fermatresearch/flux-controlnet-inpaint` | Mask-based editing |
| **Unstaging** | `jschoormans/unstaging` | Furniture removal |

---

## 8. SAMPLER / SCHEDULER RECOMMENDATION

| Scheduler | Steps Needed | Quality | Best For |
|-----------|-------------|---------|----------|
| **DPM++ 2M Karras** ★ | 25–30 | ★★★★★ | Production photorealistic renders |
| UniPC | 10–15 | ★★★★☆ | Rapid previews / drafts |
| Euler | 30–50 | ★★★★☆ | Structurally sound but less texture |
| Euler A (Ancestral) | 30–50 | ★★★☆☆ | Creative / non-deterministic — avoid for staging |
| DDIM | 50–100+ | ★★★☆☆ | Legacy, slow convergence |

**Winner: DPM++ 2M Karras** — achieves professional quality in 25–30 steps vs 50+ for others.

---

## SUMMARY: What to Change Right Now

| What | From | To | Expected Impact |
|------|------|-----|----------------|
| guidance_scale | 15 | **7.5** | More photorealistic, less saturated |
| num_inference_steps | 50 | **30** | 40% faster, same quality |
| negative_prompt | basic | **Architecture-aware** (see §6.3) | Fewer geometry hallucinations |
| prompt_strength | 0.5 (flat) | **Per-style** (0.35–0.85) | Better results per task type |
| Next model to test | — | `jschoormans/comfyui-interior-remodel` | 9/10 vs 7/10 structure |
| Pipeline upgrade | Single img2img | **Depth → ControlNet** (Option A) | Unlock 0.7+ denoising safely |

# Competitor Intelligence & Model Scout Report (v2)

**Date:** February 15, 2026  
**Purpose:** Deep competitive intelligence + Replicate model scouting for prop2ai  
**Sources:** DuckDuckGo Web, iAsk AI, Replicate.com, Black Forest Labs, GitHub, competitor websites, review sites  

---

## A) TOP COMPETITORS — TECHNOLOGY DEEP DIVE

### 1. Collov AI — MARKET LEADER (collov.ai)
- **Pricing:** $27–$170/mo; 35+ styles; 10+ room types
- **Technology:** Proprietary **"World Engine"** — a Diffusion Transformer (DiT) backbone with zero-shot spatial reasoning
- **Key Tech Stack:** Custom **FlexControl** (computation-aware ControlNet with differentiable router), **Meissonic** (masked generative transformer), **Monetico** (with Stanford/Berkeley AI Lab, Masked Image Modeling)
- **Structure Preservation:** Open-vocabulary detection + segmentation + depth/line/plane understanding → structured scene representation. View-conditional consistency for 3D spatial awareness
- **Self-evolving:** Autonomous retraining loops convert production interactions into training signals
- **Features:** Virtual staging, declutter, weather/seasons, lawn/pool, twilight, video tours, real-time design, batch processing
- **Key Insight:** Most technically advanced competitor. Proprietary DiT backbone, NOT off-the-shelf ControlNet + SD

### 2. Virtual Staging AI — MOST POPULAR (virtualstagingai.app)
- **Pricing:** $0.28–$1/image; 50+ styles; 10+ room types  
- **Technology:** Stable Diffusion + ControlNet (Depth) + custom fine-tuning
- **Structure Preservation:** Depth-aware placement ensures furniture scaled correctly; v2 API supports multi-view staging for consistency across angles (bed/living rooms only currently)
- **Features:** API available (v2), furniture removal, 30-second turnaround, unlimited regenerations
- **Key Insight:** Developer-friendly API, highest image volume, best value/image. Multi-view staging is a unique differentiator

### 3. RoomGPT — OPEN SOURCE REFERENCE (roomgpt.io / Nutlope/roomGPT)
- **Pricing:** Free (open source); SaaS has paid tiers; 61+ styles (clone)
- **Technology:** **ControlNet ML model via Replicate API** (originally `jagilley/controlnet-hough` MLSD)
- **Architecture:** Dead simple — Next.js + Replicate API call + Bytescale image storage
- **Structure:** Basic — single ControlNet preprocessor only. 6/10 structure preservation
- **Fork on Replicate:** `thijssdaniels/room-gpt` (~$0.003/run)
- **GitHub:** github.com/Nutlope/roomGPT (~4K+ stars)
- **Key Insight:** The baseline to beat, not the target quality. Decent starter template

### 4. REimagineHome.ai — REAL ESTATE FOCUSED
- **Pricing:** $9.99–$99/mo; 15+ styles; 8+ room types; CRMLS partnership (30 free credits/mo for agents)
- **Technology:** SD + ControlNet + Depth estimation; conversational AI guide
- **Structure Preservation:** Geometric constraint algorithms detect architectural elements (doors, windows, walls)
- **Features:** Virtual staging, renovation preview, landscaping, "Magic Edit" (swap flooring, declutter), MLS integration
- **Key Insight:** Business advantage (MLS partnerships) over technical quality

### 5. Decor8 AI — DEVELOPER-FIRST (decor8.ai)
- **Pricing:** API pricing, usage-based; 20+ styles; 8+ room types
- **Technology:** Enhanced SD + ControlNet with **custom production-grade improvements**
- **Key Insight:** Explicitly acknowledges "basic SD + ControlNet falls short for real-world room photos." Custom post-processing: lighting normalization, perspective correction, artifact removal

### 6. Other Notable Competitors
| Competitor | Key Differentiator | Tech |
|---|---|---|
| **aiStager** | Product URL → renders exact branded furniture (e.g., West Elm sofa) with correct scale | Custom pipeline |
| **BoxBrownie** | Human-AI hybrid. Highest quality output bar none | Manual + AI assist |
| **StageHQ** | 30-second turnaround, 30+ styles | SDXL + ControlNet |
| **Spacely AI** | Lock color palettes/styles before generation | Custom SD pipeline |
| **MyArchitectAI** | CAD→photorealistic in <10s (SketchUp support) | Custom |
| **RoomPivot** | Natural language editing + shared team credits | Custom |
| **RoomLab** | Most granular: swap individual items, reference images, precise fixture editing | SD + Inpainting |

---

## B) BEST REPLICATE MODELS — RANKED (Feb 2026)

### TIER 0 — Next-Generation Models (NEW since prior research)

| # | Model | Replicate ID | Runs | Cost | Type | Structure | Notes |
|---|---|---|---|---|---|---|---|
| 1 | **Google Nano Banana** | `google/nano-banana` | **79.4M** | ~$0.04–0.06 | Multi-image fusion, text edit | 9/10 | **GAME CHANGER.** Multi-image fusion, style transfer, object removal, colorization, scene restyling. Understands spatial relationships |
| 2 | **FLUX Kontext Pro** | `black-forest-labs/flux-kontext-pro` | **34.0M** | ~$0.05 | Text-guided image editing | 8/10 | Edit from natural language. Style transfer, object changes, background replacement. Layout-preserving edits WITHOUT masks |
| 3 | **ByteDance SeedEdit 3.0** | `bytedance/seededit-3.0` | **522.2K** | ~$0.03–0.05 | Text-guided precise editing | 8/10 | Background replacement, relighting, selective removal. No mask required. 2D→photorealistic |
| 4 | **FLUX Kontext Fast** | `prunaai/flux-kontext-fast` | **8.3M** | ~$0.02–0.04 | Fast text-guided editing | 7/10 | Optimized speed. Real-time modes. Layout-preserving |

### TIER 1 — Best Structure Preservation (FLUX Official)

| # | Model | Replicate ID | Runs | Cost | Type | Structure | Notes |
|---|---|---|---|---|---|---|---|
| 5 | **FLUX Fill Pro** | `black-forest-labs/flux-fill-pro` | **3.8M** | $0.05/img | Inpainting/Outpainting | 9/10 | **State-of-the-art inpainting.** Complex scene understanding. Best for furniture placement via masking |
| 6 | **FLUX Fill Dev** | `black-forest-labs/flux-fill-dev` | **1.0M** | ~$0.03 | Inpainting (open-weight) | 8/10 | Open-weight. LoRA support. Match-input up to 1440×1440 |
| 7 | **FLUX Depth Pro** | `black-forest-labs/flux-depth-pro` | **295.6K** | $0.05/img | Depth-guided generation | 9/10 | **Outperforms Midjourney ReTexture.** Preserves 3D spatial relationships, perspective, scale |
| 8 | **FLUX Depth Dev** | `black-forest-labs/flux-depth-dev` | **797.9K** | ~$0.03 | Depth-guided (open-weight) | 9/10 | Open-weight, cheaper. Auto depth estimation |
| 9 | **FLUX Canny Pro** | `black-forest-labs/flux-canny-pro` | **415.5K** | $0.05/img | Edge-guided generation | 9/10 | Locks walls, windows, doors via edge detection while restyling |
| 10 | **FLUX Canny Dev** | `black-forest-labs/flux-canny-dev` | **147.3K** | ~$0.03 | Edge-guided (open-weight) | 8/10 | Open-weight. LoRA support |

### TIER 2 — Purpose-Built Interior Design

| # | Model | Replicate ID | Runs | Cost | Type | Structure | Notes |
|---|---|---|---|---|---|---|---|
| 11 | **adirik/interior-design** | `adirik/interior-design` | **1.9M** | ~$0.007 | img2img ControlNet | 7/10 | OUR CURRENT MODEL. Cheapest. Realistic Vision V3.0 + ControlNet (SEG+MLSD) |
| 12 | **StableDesign** | `melgor/stabledesign_interiordesign` | **553K** | ~$0.05–0.10 | Empty→Furnished | 8/10 | 2nd place Generative Interior Design 2024. Best for EMPTY rooms |
| 13 | **Interior Remodel** | `jschoormans/comfyui-interior-remodel` | **~35K** | ~$0.088 | ComfyUI ControlNet workflow | 9/10 | Depth ControlNet weighted to IGNORE furniture. Preserves windows/ceilings/doors |
| 14 | **Interior Design SDXL** | `rocketdigitalai/interior-design-sdxl` | **2.6K** | ~$0.14 | Dual ControlNet (Depth+ProMax) | 8/10 | RealVisXL V5.0 + Depth + Union SDXL ProMax. Tunable strength params |
| 15 | **Virtual Staging** | `proplabs/virtual-staging` | **~3.1K** | ~$0.14 | Purpose-built staging | 7/10 | Room type + style selection built-in |

### TIER 3 — Supplementary / Specialized

| # | Model | Replicate ID | Runs | Cost | Purpose |
|---|---|---|---|---|---|
| 16 | **ControlNet (rossjillian)** | `rossjillian/controlnet` | **7.6M** | ~$0.003 | Multi-mode: canny, depth, MLSD, normal, pose, scribble, segmentation |
| 17 | **SDXL ControlNet** | `lucataco/sdxl-controlnet` | **3.3M** | ~$0.01 | SDXL + Canny edge ControlNet |
| 18 | **ControlNet Depth** | `jagilley/controlnet-depth2img` | **679.5K** | ~$0.003 | SD + depth map ControlNet |
| 19 | **T2I-Adapter SDXL Depth** | `adirik/t2i-adapter-sdxl-depth-midas` | **654.6K** | ~$0.01 | SDXL + MiDaS depth adapter |
| 20 | **ControlNet 1.1 + Realistic Vision** | `usamaehsan/controlnet-1.1-x-realistic-vision-v2.0` | **5.7M** | ~$0.003 | Lineart ControlNet + Realistic Vision |
| 21 | **Bria Expand Image** | `bria/expand-image` | **346.7K** | ~$0.02 | Outpainting to any aspect ratio |
| 22 | **Color Matcher** | `fofr/color-matcher` | **214K** | ~$0.01 | Match white balance/color profile |

---

## C) STATE OF THE ART — TECHNICAL ANALYSIS (Feb 2026)

### FLUX vs SDXL for Interior Design

| Aspect | SDXL | FLUX.1 | Winner |
|---|---|---|---|
| **Output Quality** | Excellent, 1024×1024 native | Superior, 4MP native | **FLUX** |
| **Prompt Adherence** | Good | Exceptional | **FLUX** |
| **ControlNet** | Mature, many options | Depth/Canny/Fill official | Tie |
| **LoRA Ecosystem** | Huge (CivitAI) | Growing | **SDXL** |
| **Cost** | $0.003–0.01/run | $0.03–0.05/run | **SDXL** (5-10x cheaper) |
| **Speed** | 5–15 seconds | 10–25 seconds | **SDXL** |
| **Structure Preservation** | 7-8/10 | 9/10 | **FLUX** |
| **Recommendation** | Budget/volume | Quality | **FLUX for production** |

### ControlNet vs IP-Adapter vs Mask-Free Editing

| Technique | Best For | Weakness |
|---|---|---|
| **ControlNet Depth** | 3D spatial relationships, furniture placement | Can't distinguish furniture from walls in depth map |
| **ControlNet Canny** | Architectural lines (walls, doors, windows) | Too rigid — captures furniture edges too |
| **ControlNet MLSD** | Straight-line architecture only | Misses curved elements |
| **IP-Adapter** | Stylistic consistency from reference images | Does NOT preserve geometry — only style |
| **Multi-ControlNet (Depth+MLSD)** | Gold standard for architecture | Slower, more expensive |
| **FLUX Kontext (mask-free)** | Natural language editing | Less control over exact placement |
| **Nano Banana (multi-modal)** | Everything: spatial + style + edit | Still new, needs evaluation |

### Optimal Pipeline Architecture (2026 Best Practice)

```
INPUT: Room photo
  │
  ├─ Step 1: Depth Estimation (MiDaS/ZoeDepth/DPT)
  │    → Depth map preserving 3D geometry
  │
  ├─ Step 2: Semantic Segmentation (optional)
  │    → Walls/floor/ceiling/furniture/windows identification
  │    → Mask: what to keep vs what to change
  │
  ├─ Step 3: Edge Detection (Canny/MLSD)
  │    → Architectural lines (walls, doors, windows)
  │
  ├─ Step 4: Generation (FLUX Depth Pro or FLUX Fill Pro)
  │    → Control: depth map | Mask: segmentation mask
  │    → Prompt: style + architecture negatives
  │    → guidance: 25-30 (Depth), 60 (Fill)
  │
  └─ Step 5: Post-processing
       → Color matching (fofr/color-matcher)
       → Quality check / artifact removal

COST: $0.05–0.10/image | TIME: 10–30 seconds
```

---

## D) RANKINGS & RECOMMENDATIONS

### Top 5 Models Ranked: Quality × Structure × Practicality

| Rank | Model | Why | Cost | Recommendation |
|---|---|---|---|---|
| **#1** | `black-forest-labs/flux-depth-pro` | Best depth preservation. 9/10 structure. Outperforms Midjourney. Official, 295K runs | $0.05 | **PRIMARY: room restyling** |
| **#2** | `black-forest-labs/flux-fill-pro` | SOTA inpainting. 3.8M runs. Best for furniture placement + selective editing | $0.05 | **PRIMARY: staging + decluttering** |
| **#3** | `google/nano-banana` | 79.4M runs. Multi-image fusion, NL editing. Future-proof | ~$0.05 | **EVALUATE** — may replace depth+fill |
| **#4** | `black-forest-labs/flux-canny-pro` | Best edge preservation. 415K runs. Locks architectural lines | $0.05 | **SECONDARY: architecture-heavy rooms** |
| **#5** | `adirik/interior-design` | 1.9M runs. Cheap ($0.007). Proven baseline | $0.007 | **BUDGET FALLBACK** |

### Recommended Upgrade Strategy

**Option A: Single Model Swap (Simplest, recommended for MVP)**
```
adirik/interior-design → UPGRADE TO → black-forest-labs/flux-depth-pro
```
- Cost: $0.05/image (7x more than current, but 9/10 vs 7/10 quality)
- Effort: Swap one API call. Minimal code change

**Option B: Two-Model Pipeline (Best Quality)**
```
Restyle furnished room  → flux-depth-pro ($0.05)
Stage empty room        → flux-fill-pro ($0.05) with mask
Declutter               → flux-fill-pro ($0.05) with mask
Selective furniture edit → flux-fill-pro ($0.05) with mask
```

**Option C: Three-Model Pipeline (Maximum Quality)**
```
Step 1: flux-depth-pro    → Generate depth-preserved restyling
Step 2: flux-fill-pro     → Inpaint artifacts or add specific items
Step 3: fofr/color-matcher → Color-correct to match original lighting
```
- Cost: ~$0.11/image | Time: ~45 seconds

**RECOMMENDATION: Start with Option A, evolve to Option B as features expand.**

---

## E) KEY TECHNICAL INSIGHTS

1. **Our current model (adirik/interior-design) is outdated.** SD 1.5 + Realistic Vision V3.0. Industry moved to FLUX. Quality gap is dramatic.

2. **Google Nano Banana (79.4M runs) is a paradigm shift.** Multi-modal image editing from natural language. Understands spatial relationships. Worth evaluating immediately.

3. **FLUX Kontext Pro (34M runs) enables mask-free editing.** "Change the sofa to mid-century modern" without segmentation. This is the future UX.

4. **Price gap narrowed.** Current: $0.007/run, 7/10 quality. FLUX: $0.05/run, 9/10 quality. At $1/image to customer, BOTH are negligible costs.

5. **Collov AI's proprietary World Engine** (DiT + FlexControl + Meissonic) is where industry is heading — custom architectures, not off-the-shelf ControlNet. But their R&D is millions; we should use best available API models.

6. **Multi-view consistency** is the next frontier. Virtual Staging AI v2 API supports consistent staging across multiple photos. No Replicate model does this yet.

7. **Structure preservation hierarchy:** Depth (best for 3D) > MLSD (straight walls) > Canny (all edges) > Segmentation (selective editing). Optimal: Depth + MLSD at different weights.

---

## F) IMMEDIATE ACTION ITEMS

1. **A/B Test:** Run same 10 rooms through `adirik/interior-design` AND `flux-depth-pro` — compare side-by-side
2. **Evaluate Nano Banana:** Run 5 interior design tests with `google/nano-banana`
3. **Upgrade primary model:** If flux-depth-pro wins A/B test, swap as default
4. **Add FLUX Fill Pro** for decluttering/staging features (mask-based editing)
5. **Keep adirik as budget fallback** for cost-sensitive API consumers

---

## G) COMMON STYLES & FEATURES (Industry Standard)

### Must-Have 8 Styles (every competitor has these)
1. Modern | 2. Contemporary | 3. Scandinavian | 4. Farmhouse  
5. Industrial | 6. Traditional | 7. Minimalist | 8. Coastal

### Extended Power 16 (full market coverage)
Add: Mid-Century Modern, Luxury, Transitional, Art Deco, Bohemian, Hampton/Japandi, Mediterranean, Urban Modern

### Must-Have Features
| Feature | % competitors | Priority |
|---|---|---|
| Stage empty room | 100% | MUST |
| Item/furniture removal | ~80% | MUST |
| Declutter | ~70% | MUST |
| Unlimited regeneration | ~70% | MUST |
| Day-to-dusk | ~40% | HIGH |
| Material/paint change | ~35% | HIGH |
| Exterior/landscaping | ~25% | DIFFERENTIATOR |

### Must-Have Room Types
Living Room, Bedroom, Dining Room, Kitchen, Home Office (100% of competitors support these)

---

*Report generated Feb 15, 2026. Cross-referenced: Replicate.com, BFL docs, competitor websites, Reddit, GitHub, review sites.*

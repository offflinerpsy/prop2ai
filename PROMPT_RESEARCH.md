# PROMPT ENGINEERING RESEARCH REPORT — prop2ai Virtual Staging

**Date:** February 15, 2026  
**Purpose:** Find proven, community-tested prompts for AI interior design / virtual staging  
**Target Model:** `adirik/interior-design` (Realistic Vision V3.0 + ControlNet segmentation + MLSD)

---

## 1. TOP 10 POSITIVE PROMPTS (Ranked by Quality)

### #1 — Virtual Staging Master Template (Real Estate)
**Prompt:**
```
Photorealistic interior photograph of a {style} {room_type}, {material_1}, {material_2}, {lighting_condition}, shot on a wide-angle lens at eye level, architectural magazine editorial style, straight verticals, rectilinear lines, balanced exposure, lived-in details
```
- **Source:** iAsk.ai synthesis from replicate.com/adirik/interior-design, fenestra.app, bananadesigner.com
- **Model:** adirik/interior-design (Realistic Vision V3.0), any img2img pipeline
- **Type:** Positive (parameterized template)
- **Quality:** Synthesized from 13+ authoritative sources, optimized for structure preservation
- **Structure Preservation:** ✅ "straight verticals, rectilinear lines, at eye level"

### #2 — Scandinavian Calm (Proven V7 Template)
**Prompt:**
```
living room, Scandinavian minimalism, oiled oak floor, whitewashed walls, pale oak credenza, low linen sofa, wool rug, greenery in clay pot, soft north-facing daylight, camera at chest height, 24mm perspective, straight verticals, balanced exposure, lived-in book stack and throw blanket
```
- **Source:** promptsref.com — "23 Free Copy-Paste Midjourney Prompts for Interior Design (V7)"
- **Model:** Midjourney V7 (adaptable to SD/SDXL)
- **Type:** Positive
- **Quality:** Professionally tested, produces photorealistic results consistently
- **Structure Preservation:** ✅ "straight verticals, 24mm perspective"

### #3 — Quiet-Luxury Modern
**Prompt:**
```
living room, quiet luxury, dark walnut paneling, travertine coffee table, velvet lounge chairs, matte brass accents, warm lamp pools 2700K + faint window glow, chest-height camera, 28mm, rectilinear lines, two decor clusters, subtle art
```
- **Source:** promptsref.com V7 collection
- **Model:** Midjourney V7 (adaptable)
- **Type:** Positive
- **Quality:** High — tested with professional results
- **Structure Preservation:** ✅ "rectilinear lines, 28mm"

### #4 — Luxurious Bauhaus Living Room
**Prompt:**
```
Luxurious Interior design of a living room, Bauhaus style, two story apartment, wabi sabi dark green
```
- **Source:** vermeulen-design.com — Copy-Paste Midjourney Prompts for Interior Design
- **Model:** Midjourney (adaptable)
- **Type:** Positive
- **Quality:** Professionally tested, published with example outputs
- **Structure Preservation:** ❌ Minimal

### #5 — Relaxing Zen Bedroom (with Quality Tokens)
**Prompt:**
```
Relaxing bedroom, Zen style, minimalist decor, natural materials, calming colors, hyperrealistic, 8k, hd, high attention to detail
```
- **Source:** vermeulen-design.com
- **Model:** Midjourney (adaptable to SD)
- **Type:** Positive
- **Quality:** Published with quality tokens, proven outputs shown
- **Structure Preservation:** ❌ Minimal

### #6 — Hyper-Realistic Dark Bedroom
**Prompt:**
```
Cliff charcoal wall, hyper-realistic modern bedroom interior design, grey charcoal color balance, two floors atrium, walnut veneer, black basalt cliff stone wall, big mirror, big square window, night view to the city
```
- **Source:** vermeulen-design.com
- **Model:** Midjourney (adaptable)
- **Type:** Positive
- **Quality:** Highly specific materials produce excellent textures
- **Structure Preservation:** ✅ Specific architectural elements named

### #7 — Modern Luxe Staging (Real Estate Specific)
**Prompt:**
```
Virtually stage this empty living room in a Modern Luxe style. Add a cream-colored sectional sofa, a round wooden coffee table, and a large neutral area rug. Maintain the original wall positions and window views. Use soft natural window lighting and 85mm lens for a professional real estate photography look. Hyper-realistic, 8K, high-fidelity textures.
```
- **Source:** iAsk.ai synthesis from getresi.com, bananadesigner.com, aiagentskit.com
- **Model:** GPT-4o, Banana Designer, Stable Diffusion (adaptable)
- **Type:** Positive (staging-specific)
- **Quality:** Multiple source validation
- **Structure Preservation:** ✅ "Maintain the original wall positions and window views"

### #8 — Interior Generator (Reddit Community Proven)
**Prompt:**
```
{style} interior, professional interior design photography, award-winning design, Architectural Digest feature, natural daylight, wide angle shot, photorealistic, highly detailed, 8k resolution
```
- **Source:** r/StableDiffusion — u/interior_generator_dynamic_prompt_upscale
- **Model:** theallysMixIV_v10 (SD 1.5 merge)
- **Type:** Positive
- **Quality:** 960x544 base, upscaled with 1.5x Latent, DPM++ SDE Karras sampler
- **Settings:** Steps: 20, CFG scale: 7, Denoising strength: 0.6
- **Structure Preservation:** ❌ (relies on denoising strength)

### #9 — Contemporary Loft (Architectural)
**Prompt:**
```
living room, contemporary loft, exposed brick + black steel + oak, modular sofa, oversized abstract art, skylight glow, 24mm, straight verticals, clean perspective, curated clutter (books, tray)
```
- **Source:** promptsref.com V7
- **Model:** Midjourney V7
- **Type:** Positive
- **Quality:** Professional, interior-specific
- **Structure Preservation:** ✅ "straight verticals, clean perspective"

### #10 — ControlNet Interior (Colab Community)
**Prompt:**
```
{style} interior, photo of {room_type}
```
With styles like: "Modern interior", "Scandinavian interior", "Industrial style interior", "Loft interior", "Art Deco interior"
- **Source:** github.com/tg-bomze/collection-of-notebooks — AI Interior Designer v1.0
- **Model:** ControlNet (SD 1.5 + ControlNet hough/depth/segmentation)
- **Type:** Positive
- **Quality:** Widely used Colab notebook (visitor badge shows heavy traffic)
- **Settings:** guidance_scale: 10, generation_steps: 30, negative: "text, watermark"
- **Structure Preservation:** ✅ ControlNet preserves structure by design

---

## 2. TOP 5 NEGATIVE PROMPTS (Artifact Elimination)

### #1 — Comprehensive Interior Design Negative (BEST)
```
worst quality, low quality, normal quality, lowres, (blurry:1.2), (jpeg artifacts:1.3), (watermark, signature, text, logo:1.2), (deformed furniture:1.4), (warped structures:1.3), (melted objects:1.3), (floating objects:1.2), (crooked lines:1.2), (bad perspective:1.3), (asymmetrical:1.1), (cluttered:1.1), (cartoon, anime, illustration, painting, sketch, 3d render, unreal engine, octane render:1.4), (plastic look:1.3), (waxy textures:1.2), (oversaturated:1.2), (flat lighting:1.2), (harsh shadows:1.1), (unrealistic reflections:1.2), (washed out:1.1), (pixelated:1.2), (distorted walls:1.3), (extra windows:1.1)
```
- **Source:** iAsk.ai synthesis from clickup.com, aiarty.com, segmind.com, novita.ai
- **Model:** SD 1.5, SDXL, any model supporting weighted negative prompts
- **Quality:** Expert-level, multi-layered approach with weighted tokens

### #2 — Our Current Base Negative (IMPROVED)
```
lowres, watermark, banner, logo, text, deformed, blurry, blur, out of focus, out of frame, surreal, ugly, impossible architecture, broken walls, altered room layout, different room shape, moved windows, changed ceiling, distorted perspective, warped geometry
```
- **Source:** Current prop2ai project (_seed_15_styles.mjs)
- **Model:** adirik/interior-design
- **Assessment:** Good structure preservation tokens, but missing anti-CGI and anti-artifact tokens

### #3 — Reddit Community Standard (Photorealism)
```
lowres, text, error, cropped, worst quality, low quality, jpeg artifacts, ugly, duplicate, morbid, mutilated, out of frame, extra fingers, mutated hands, poorly drawn hands, poorly drawn face, mutation, deformed, blurry, dehydrated, bad anatomy, bad proportions, extra limbs, cloned face, disfigured, gross proportions, malformed limbs, missing arms, missing legs, extra arms, extra legs, fused fingers, too many fingers, long neck
```
- **Source:** r/StableDiffusion top voted negative prompt thread
- **Model:** SD 1.5 (EasyNegative equivalent)
- **Quality:** Thousands of upvotes, community standard
- **Note:** Originally for portraits — adapt for interiors by removing body-specific tokens

### #4 — Interior-Specific Minimal (Reddit Proven)
```
haze, blurry, b&w, monochrome, person, people, character, man, human, entity
```
- **Source:** r/StableDiffusion — Interior Generator post
- **Model:** theallysMixIV_v10
- **Quality:** Simple but effective — prevents people from appearing in room shots

### #5 — Civitai Photorealistic Negative
```
(CyberRealistic_Negative-neg:0.8), (deformed, distorted, disfigured:1.25), poorly drawn, bad anatomy, wrong anatomy, extra limb, missing limb, floating limbs, (mutated hands and fingers:1.3), disconnected limbs, mutation, mutated, blurry, amputation
```
- **Source:** civitai.com/articles/3617/negatif-prompt-for-photorealistic
- **Model:** CyberRealistic, Realistic Vision
- **Quality:** Uses embedding references for maximum effect

---

## 3. PARAMETERIZED PROMPT TEMPLATE

### Base Template (for `adirik/interior-design` model)
```
A {style} {room_type}, {furniture_description}, {material_tokens}, {lighting_condition}, {photography_tokens}, {quality_tokens}, {preservation_tokens}
```

### Best Tokens for Each Placeholder:

#### `{style}` — Design Style
| Style | Token |
|-------|-------|
| Modern | `modern minimalist` |
| Contemporary | `contemporary with current design trends` |
| Scandinavian | `Scandinavian minimalism` |
| Industrial | `industrial loft` |
| Luxury | `quiet luxury` / `high-end luxury` |
| Mid-Century Modern | `mid-century modern` |
| Farmhouse | `modern farmhouse` |
| Japandi | `Japandi, blending Japanese and Scandinavian aesthetics` |
| Coastal | `coastal, airy and relaxed` |
| Art Deco | `glamorous art deco` |
| Mediterranean | `Mediterranean, sun-drenched` |
| Traditional | `traditional, classic elegance` |
| Bohemian | `bohemian, eclectic` |
| Transitional | `transitional, blending traditional and contemporary` |
| Urban Modern | `urban modern, sophisticated city living` |

#### `{room_type}` — Room Types
`living room` | `bedroom` | `kitchen` | `bathroom` | `dining room` | `home office` | `studio apartment` | `loft`

#### `{furniture_description}` — Style-Specific Furniture
- **Modern:** "low-profile sofa, glass coffee table, sculptural accent chair"
- **Scandinavian:** "pale oak credenza, low linen sofa, wool rug"
- **Industrial:** "leather sofa, reclaimed wood table, metal shelving"
- **Luxury:** "velvet lounge chairs, marble-top coffee table with brass base"
- **Mid-Century:** "teak sideboard, leather lounge chair, geometric wool rug"

#### `{material_tokens}` — Material Descriptors
- **Wood:** "oiled oak", "light oak flooring", "walnut veneer", "reclaimed wood", "teak"
- **Stone:** "honed marble", "travertine", "concrete", "terrazzo", "basalt"
- **Fabric:** "linen", "bouclé", "velvet", "wool", "leather"
- **Metal:** "matte brass", "black steel", "brushed nickel", "aged brass"

#### `{lighting_condition}` — Lighting Tokens
| Type | Token |
|------|-------|
| Natural Day | `soft natural daylight from windows` |
| Golden Hour | `late afternoon golden hour warm light` |
| Evening | `warm lamp pools 2700K + faint window glow` |
| North-facing | `soft north-facing daylight` |
| Bright & Airy | `bright yet soft daylight` |
| Dramatic | `side daylight with gentle falloff` |

#### `{photography_tokens}` — Camera/Lens Tokens
```
shot on wide-angle lens at eye level
```
or specifically:
```
85mm lens, f/2.8, shallow depth of field
```
or for real estate:
```
DSLR, 24mm wide-angle, chest-height camera, professional real estate photography
```

#### `{quality_tokens}` — Quality Boosters
```
photorealistic, hyper-realistic, highly detailed, 8K resolution, interior design magazine quality
```
Compact version:
```
photorealistic, 8k uhd, magazine quality
```

#### `{preservation_tokens}` — Structure Preservation
```
maintain original wall positions, preserve room geometry, straight verticals, rectilinear lines, architectural precision
```

---

## 4. STYLE-SPECIFIC PROMPT ADDITIONS

### Modern / Contemporary
```
clean lines, minimalist furniture, neutral color palette, sleek surfaces, geometric lighting fixtures, understated elegance, smooth surfaces contrasting with textured fabrics, statement art pieces
```
**Materials:** glass, polished concrete, matte white, chrome, smooth leather  
**Lighting:** `natural daylight, clean even illumination`  
**Avoid:** ornate, rustic, vintage, antique, cluttered

### Scandinavian / Minimalist
```
light oak furniture, white and pale gray palette, soft wool textiles, minimal decor, large windows with natural light, hygge atmosphere, potted plants, airy and serene
```
**Materials:** oiled oak, whitewashed walls, linen, wool, clay pots  
**Lighting:** `soft north-facing daylight, bright yet gentle`  
**Avoid:** dark, heavy, ornate, cluttered, busy patterns, chrome, shiny

### Industrial / Loft
```
exposed brick walls, black metal fixtures, Edison bulb pendant lights, reclaimed wood surfaces, leather seating, raw concrete elements, loft aesthetic, high ceilings
```
**Materials:** exposed brick, reclaimed wood, black steel, raw concrete, aged leather, metal shelving  
**Lighting:** `Edison bulb warm glow, skylight spill, industrial pendant lights`  
**Avoid:** delicate, frilly, pastel, overly decorated

### Luxury / Classic
```
rich wood finishes, elegant upholstery, gold and brass accents, velvet in emerald or navy, lacquered surfaces, glamorous chandelier, marble surfaces, crown molding details
```
**Materials:** marble, velvet, brass, lacquer, silk, dark walnut, crystal  
**Lighting:** `warm ambient light from chandeliers, accent lighting on art, 2700K pools`  
**Avoid:** casual, budget, minimalist, plastic

### Mid-Century Modern
```
teak and walnut furniture, iconic design pieces, hairpin legs, geometric patterns, bold accent colors mustard teal burnt orange, retro-futuristic aesthetic, organic shapes
```
**Materials:** teak, walnut, molded plywood, fiberglass, ceramics, terrazzo  
**Lighting:** `golden-hour beam on wall, arc floor lamp, warm and inviting`  
**Avoid:** ornate, Victorian, rustic, chrome, ultramodern

### Japandi
```
low-profile furniture, wabi-sabi elements, muted earth tones, natural wood and stone materials, clean lines with organic shapes, zen tranquility, negative space
```
**Materials:** light oak, stone, bamboo, paper lantern, linen, tatami  
**Lighting:** `diffuse daylight from left, soft overcast window light`  
**Avoid:** cluttered, bright colors, shiny, chrome, heavy patterns

### Coastal / Beach
```
blue and white color scheme, natural fiber rugs, driftwood accents, light airy curtains, rattan furniture, sea-inspired decor, relaxed beachy atmosphere
```
**Materials:** driftwood, rattan, jute, cotton, linen, limewashed walls  
**Lighting:** `bright natural daylight, airy and open`  
**Avoid:** dark, heavy, industrial, urban

### Bohemian
```
layered textiles and throw pillows, macrame wall hangings, mix of global-inspired patterns, abundant indoor plants, warm jewel tones, vintage furniture, eclectic collected aesthetic
```
**Materials:** macrame, kilim, rattan, brass, terracotta, reclaimed wood  
**Lighting:** `warm ambient, fairy lights, candle-like glow`  
**Avoid:** sterile, clinical, uniform, monochrome

### Farmhouse
```
shiplap accent walls, reclaimed wood elements, warm neutral palette, vintage-inspired fixtures, woven baskets, fresh flowers, comfortable linen upholstery
```
**Materials:** shiplap, reclaimed barn wood, wrought iron, linen, mason jars  
**Lighting:** `natural soft lighting, warm and inviting`  
**Avoid:** ultramodern, cold, sterile, industrial

### Mediterranean
```
terracotta tile elements, warm earth tones, wrought iron accents, rustic wood beams, olive and sage green accents, sun-drenched atmosphere
```
**Materials:** terracotta, wrought iron, rustic wood, stone, ceramic tiles  
**Lighting:** `warm sun-drenched natural lighting, golden tones`  
**Avoid:** cold, industrial, ultramodern

---

## 5. ANTI-ARTIFACT STRATEGIES

### Strategy 1: Explicit Geometry Anchoring
Add to EVERY prompt:
```
straight verticals, rectilinear lines, architectural clarity, grounded furniture, contact shadows on floor
```
This prevents: floating furniture, bent walls, funhouse perspective

### Strategy 2: Material Precision (Anti-Plastic)
Name finishes precisely instead of generically:
- ❌ "wood table" → ✅ "honed travertine coffee table"
- ❌ "metal fixtures" → ✅ "matte brass hardware"
- ❌ "fabric sofa" → ✅ "bouclé upholstered sofa"
This prevents: plastic-looking, waxy, CGI-like textures

### Strategy 3: Lighting Direction Specification
Always specify WHERE light comes from:
```
natural daylight from large windows on the left, soft ambient glow, gentle falloff
```
This prevents: flat lighting, harsh unnatural shadows, washed out images

### Strategy 4: "Lived-In" Detail Tokens
Add 2-3 specific lifestyle objects:
```
stack of design books, wool throw draped on arm, single ceramic vase with eucalyptus branch
```
This prevents: sterile showroom look, uncanny valley emptiness

### Strategy 5: Negative Prompt Layering
Use a 4-layer negative prompt:
1. **Technical:** `worst quality, low quality, blurry, jpeg artifacts, watermark, text`
2. **Structural:** `deformed furniture, warped structures, floating objects, distorted walls, crooked lines`
3. **Anti-CGI:** `cartoon, anime, illustration, 3d render, plastic look, waxy textures`
4. **Anti-Chaos:** `oversaturated, flat lighting, harsh shadows, messy, cluttered`

### Strategy 6: Weighted Negatives for SDXL/SD
Use parentheses with weights to emphasize critical exclusions:
```
(deformed furniture:1.4), (warped structures:1.3), (plastic look:1.3), (cartoon:1.4)
```
Higher weight = stronger exclusion. Stay in 1.1-1.5 range.

### Strategy 7: Camera Parameters
Specify real camera settings to force photorealism:
```
DSLR, Canon EOS 5D, 24mm f/2.8, ISO 400, natural lighting
```
This anchors the model to real-world photography patterns.

---

## 6. OPTIMAL MODEL SETTINGS (adirik/interior-design)

Based on research from replicate.com/adirik/interior-design and community testing:

| Parameter | Optimal | Range | Notes |
|-----------|---------|-------|-------|
| `guidance_scale` | **7.5** | 7.0 - 9.0 | >10 = over-saturated, "deep fried" |
| `prompt_strength` | **0.8** | 0.7 - 0.85 | <0.7 = too subtle, 1.0 = loses geometry |
| `num_inference_steps` | **40** | 30 - 50 | >50 = diminishing returns, waste of compute |
| `negative_prompt` | See #1 above | — | Always include anti-deform + anti-CGI tokens |

---

## 7. RECOMMENDED PROMPT UPGRADES FOR prop2ai

### Current Baseline (from `_seed_15_styles.mjs`):
```
A modern interior with clean lines, minimalist furniture, neutral color palette, sleek surfaces, geometric lighting fixtures, understated elegance, photorealistic, interior design magazine quality, natural lighting, 8k uhd
```

### Recommended Upgrade:
```
A modern minimalist interior, clean lines, low-profile sofa, glass coffee table, honed concrete surfaces, geometric pendant lighting, understated elegance, oiled oak flooring, soft natural daylight from large windows, shot at chest height on wide-angle lens, straight verticals, rectilinear lines, photorealistic, interior design magazine quality, DSLR, 8k uhd, lived-in details
```

### Key Improvements:
1. **Added material precision:** "oiled oak flooring", "honed concrete"
2. **Added camera tokens:** "shot at chest height on wide-angle lens"
3. **Added structure preservation:** "straight verticals, rectilinear lines"
4. **Added lighting direction:** "soft natural daylight from large windows"
5. **Added realism tokens:** "DSLR", "lived-in details"
6. **Added specific furniture:** "low-profile sofa, glass coffee table"

### Recommended Negative Prompt Upgrade:
**Current:**
```
lowres, watermark, banner, logo, text, deformed, blurry, blur, out of focus, out of frame, surreal, ugly, impossible architecture, broken walls, altered room layout, different room shape, moved windows, changed ceiling, distorted perspective, warped geometry
```

**Recommended:**
```
lowres, watermark, banner, logo, text, deformed, blurry, out of focus, out of frame, surreal, ugly, impossible architecture, broken walls, altered room layout, different room shape, moved windows, changed ceiling, distorted perspective, warped geometry, deformed furniture, floating objects, cartoon, anime, illustration, 3d render, plastic look, waxy textures, oversaturated, flat lighting, harsh shadows, crooked lines, bad perspective, jpeg artifacts, worst quality, low quality
```

---

## 8. SOURCES & REFERENCES

| # | Source | URL | Data Type |
|---|--------|-----|-----------|
| 1 | PromptSref V7 Collection | promptsref.com/guide/midjourney-prompts-for-interior-design-v7 | 23 tested prompts with anti-artifact fixes |
| 2 | Vermeulen Design Studio | vermeulen-design.com/blog/midjourney-prompt-copy-paste-interior-design | 5 copy-paste prompts with visual outputs |
| 3 | monju252/AI-Prompts-for-Interior-Design | github.com/monju252/AI-Prompts-for-Interior-Design | 10 prompt templates + tips |
| 4 | AI Interior Designer Colab | github.com/tg-bomze/collection-of-notebooks | ControlNet pipeline with 50+ style presets |
| 5 | r/StableDiffusion Interior Generator | reddit.com/r/StableDiffusion/comments/133b2cf | Dynamic prompt + settings (theallysMixIV) |
| 6 | r/StableDiffusion Negative Prompts | reddit.com/r/StableDiffusion/comments/y2s0fi | Community-voted best negatives |
| 7 | Civitai Interior Workflow | civitai.com/models/144331 | ComfyUI workflow for interior redesign |
| 8 | Civitai Photorealistic Negative | civitai.com/articles/3617 | Weighted negative prompt for realism |
| 9 | iAsk.ai Virtual Staging Guide | iask.ai (synthesis) | 13-source expert analysis |
| 10 | Fenestra.app | fenestra.app/blog/best-ai-prompts-for-interior-design | 5 prompts tested across Flux, Nano Banana |
| 11 | Apatero Architecture Viz | apatero.com/blog/best-prompts-architecture-visualization-renderings-2025 | 45+ architecture prompt keywords |
| 12 | PromptHero Interior Design | prompthero.com/interior-design-prompts | Community-curated interior prompts |
| 13 | ArtSmart.ai Room Designer | artsmart.ai/blog/ai-room-designer-prompt-tips/ | Photorealistic interior tip guide |
| 14 | Decor8.ai Prompt Generator | decor8.ai/ai-interior-design-prompts | Style-parameterized prompt builder |
| 15 | dawid9707 Prompt Master | dawid9707.github.io | Photorealistic prompt patterns |
| 16 | Replicate adirik/interior-design | replicate.com/adirik/interior-design | Official model documentation |
| 17 | getresi.com Staging Guide | getresi.com/blog/apartment-photo-virtual-staging-prompt-guide | GPT-4o virtual staging prompts |
| 18 | bananadesigner.com Tutorial | bananadesigner.com/pages/usecase/realestate/virtual-staging-tutorial | ControlNet MLSD staging guide |
| 19 | ml6team ControlNet Interior | github.com/ml6team/fondant-usecase-controlnet | End-to-end ControlNet fine-tuning pipeline |
| 20 | PromptBase Interior Design | promptbase.com/app/photorealistic-interior-design-generator | Commercial prompt with 5 variables |

---

## APPENDIX A: FULL STYLE PRESET LIBRARY (from AI Interior Designer Colab)

The `tg-bomze/collection-of-notebooks` AI Interior Designer includes 80+ style presets:

African, Antique, Arabic, Art Deco, Art Nouveau, Avant-garde, Bauhaus, Biedermeier, Bionic, Biophilic, Boho, Borocco, Brutalism, Chinese, Classic, Cyberpunk, Classicism, Coastal, Colonial, Conservativism, Constructivism, Contemporary, Cottagecore, Country, Deutschland, Ecological, Egyptian, Empire, English, Ethno, Farmhouse, French, Functionalism, Fusion, Futuristic, Georgian, Gothic, Greek, Grunge, High-Tech, Indian, Industrial, Italian, Japanese, Kitsch, Loft, Lounge, Mannerist, Mediterranean, Militaristic, Minimalism, Modern, Moorish, Moroccan, Neoclassical, Oriental, Ottoman, Parisian, Pop Art, Postmodern, Provence, Renaissance, Retro, Rococo, Roman, Romanesque, Romanticism, Russian folk, Rustic, Scandinavian, Shabby, Steampunk, Techno, Tropical, Vaporwave, Venetian, Versailles, Victorian, Vintage, Zen

---

## APPENDIX B: QUICK COPY-PASTE for prop2ai IMPLEMENTATION

### Recommended Default Prompt (when no style-specific prompt exists):
```
Photorealistic interior photograph, professional real estate photography, soft natural daylight from windows, shot at chest height on 24mm wide-angle lens, straight verticals, rectilinear lines, high-fidelity textures, lived-in details, 8K resolution, Architectural Digest quality
```

### Recommended Default Negative:
```
lowres, worst quality, low quality, blurry, jpeg artifacts, watermark, text, logo, deformed furniture, warped structures, floating objects, distorted walls, crooked lines, bad perspective, cartoon, anime, illustration, 3d render, plastic look, waxy textures, oversaturated, flat lighting, harsh shadows, impossible architecture, altered room layout, moved windows, changed ceiling, warped geometry, people, person, human
```

### Recommended Default Additional Prompt:
```
best quality, extremely detailed, professional interior photography, DSLR, award-winning design, architectural precision
```

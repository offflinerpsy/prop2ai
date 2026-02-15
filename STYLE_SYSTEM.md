# Style & Model Configuration — Ready for Implementation
# Based on Deep Research (June 2025)

## MODELS TO ADD TO DATABASE

### Primary Model (replaces adirik/interior-design as default)
```json
{
  "name": "Interior Remodel (Best Structure)",
  "modelId": "jschoormans/comfyui-interior-remodel",
  "version": null,
  "description": "Purpose-built for virtual staging. Depth ControlNet weighted to ignore furniture while preserving windows, doors, ceilings. Structure preservation: 9/10.",
  "promptTemplate": "A {style} {roomType}, featuring {furniture}, photorealistic, interior design magazine quality, 8k uhd, highly detailed, award-winning interior photography",
  "negativePrompt": "lowres, watermark, banner, logo, text, deformed, blurry, blur, out of focus, out of frame, surreal, extra, ugly, upholstered walls, fabric walls, impossible architecture, broken walls, floating stairs, altered room layout, different room shape, moved windows, changed ceiling, distorted perspective, warped geometry",
  "defaultParams": {
    "num_inference_steps": 50,
    "guidance_scale": 7.5
  },
  "isDefault": true,
  "isActive": true,
  "category": "full-restyle"
}
```

### Secondary Model (for tunable structure control)
```json
{
  "name": "Interior Design SDXL (Dual ControlNet)",
  "modelId": "rocketdigitalai/interior-design-sdxl",
  "version": null,
  "description": "Dual ControlNet: Depth + ProMax Union. Tunable depth_strength and promax_strength. Structure: 8/10.",
  "promptTemplate": "A {style} {roomType}, featuring {furniture}, photorealistic, interior design magazine, 8k uhd",
  "negativePrompt": "lowres, watermark, text, deformed, blurry, out of focus, ugly, impossible architecture, altered layout, distorted perspective",
  "defaultParams": {
    "depth_strength": 0.85,
    "promax_strength": 0.9,
    "guidance_scale": 7.5,
    "num_inference_steps": 50,
    "refiner_strength": 0.4
  },
  "isDefault": false,
  "isActive": true,
  "category": "full-restyle"
}
```

### Declutter Model (for furniture removal)
```json
{
  "name": "Unstaging (Remove Furniture)",
  "modelId": "jschoormans/unstaging",
  "version": null,
  "description": "Removes furniture from rooms, creating empty room photos. Perfect prep step before restaging.",
  "promptTemplate": "empty room, clean floor, bare walls, natural lighting",
  "negativePrompt": "furniture, objects, clutter, decorations, personal items",
  "defaultParams": {},
  "isDefault": false,
  "isActive": true,
  "category": "declutter"
}
```

### Empty Room Staging (competition winner)
```json
{
  "name": "StableDesign (Empty → Furnished)",
  "modelId": "melgor/stabledesign_interiordesign",
  "version": null,
  "description": "2nd place AICrowd competition. Best for truly empty rooms → furnished. Structure: 8/10. 460K runs.",
  "promptTemplate": "A {style} {roomType}, featuring {furniture}, professionally staged, natural lighting",
  "negativePrompt": "lowres, watermark, text, deformed, blurry, ugly, impossible architecture",
  "defaultParams": {},
  "isDefault": false,
  "isActive": true,
  "category": "stage-empty"
}
```

### Inpainting (selective edits)
```json
{
  "name": "SDXL Inpainting (Selective Edit)",
  "modelId": "sepal/sdxl-inpainting",
  "version": null,
  "description": "Mask-based selective editing. Add/remove individual furniture. $0.03/run. 10/10 preservation outside mask.",
  "promptTemplate": "{itemDescription}, photorealistic, matching room lighting and style",
  "negativePrompt": "floating, oversized, wrong perspective, clashing style",
  "defaultParams": {
    "guidance_scale": 7.5,
    "num_inference_steps": 50,
    "strength": 0.8
  },
  "isDefault": false,
  "isActive": true,
  "category": "inpainting"
}
```

### Keep existing adirik model as budget fallback
```json
{
  "name": "Interior Design Classic (Budget)",
  "modelId": "adirik/interior-design",
  "version": null,
  "description": "1.7M runs, proven, cheapest option ($0.055/run). SEG+MLSD ControlNet. Structure: 7/10.",
  "promptTemplate": "A {style} {roomType}, featuring {furniture}, photorealistic, interior design magazine quality",
  "negativePrompt": "lowres, watermark, banner, logo, contactinfo, text, deformed, blurry, blur, out of focus, out of frame, surreal, extra, ugly, upholstered walls, fabric walls, plush walls, mirror, mirrored",
  "defaultParams": {
    "prompt_strength": 0.8,
    "guidance_scale": 15,
    "num_inference_steps": 50
  },
  "isDefault": false,
  "isActive": true,
  "category": "full-restyle"
}
```

---

## 15 DESIGN STYLES (with complete prompts)

### Style 1: Modern
```
Prompt: A modern {roomType} with clean lines, minimalist furniture, neutral color palette, 
sleek surfaces, geometric lighting fixtures, understated elegance, 
photorealistic, interior design magazine quality, natural lighting, 8k uhd

Negative: lowres, watermark, text, deformed, blurry, ugly, cluttered, ornate, 
rustic, vintage, antique, changed walls, altered architecture
```

### Style 2: Contemporary  
```
Prompt: A contemporary {roomType} with current design trends, mixed textures, 
bold accent colors, statement art pieces, smooth surfaces contrasting with 
textured fabrics, photorealistic, Architectural Digest quality, 8k uhd

Negative: lowres, watermark, text, deformed, blurry, ugly, dated, 
old-fashioned, cluttered, changed walls, altered architecture
```

### Style 3: Scandinavian
```
Prompt: A Scandinavian {roomType} with light oak furniture, white and pale gray palette, 
soft wool textiles, minimal decor, large windows with natural light, hygge atmosphere, 
potted plants, photorealistic, interior design magazine quality, 8k uhd

Negative: lowres, watermark, text, deformed, blurry, ugly, dark, heavy, 
ornate, cluttered, busy patterns, changed walls, altered architecture
```

### Style 4: Farmhouse
```
Prompt: A modern farmhouse {roomType} with shiplap accent walls, reclaimed wood elements, 
warm neutral palette, vintage-inspired fixtures, woven baskets, fresh flowers, 
comfortable linen upholstery, photorealistic, natural lighting, 8k uhd

Negative: lowres, watermark, text, deformed, blurry, ugly, ultramodern, 
cold, sterile, industrial, changed walls, altered architecture
```

### Style 5: Industrial
```
Prompt: An industrial {roomType} with exposed brick walls, black metal fixtures, 
Edison bulb pendant lights, reclaimed wood surfaces, leather seating, 
raw concrete elements, loft aesthetic, photorealistic, magazine quality, 8k uhd

Negative: lowres, watermark, text, deformed, blurry, ugly, delicate, frilly, 
pastel, overly decorated, changed walls, altered architecture
```

### Style 6: Traditional
```
Prompt: A traditional {roomType} with classic furniture silhouettes, rich wood finishes, 
elegant upholstery with damask or paisley patterns, crown molding details, 
warm color palette, table lamps with silk shades, photorealistic, 8k uhd

Negative: lowres, watermark, text, deformed, blurry, ugly, minimalist, 
industrial, ultramodern, changed walls, altered architecture
```

### Style 7: Minimalist
```
Prompt: A minimalist {roomType} with sparse but intentional furnishings, monochromatic palette, 
clean surfaces free of clutter, functional design, hidden storage, 
serene atmosphere, photorealistic, architectural photography, 8k uhd

Negative: lowres, watermark, text, deformed, blurry, ugly, cluttered, busy, 
ornate, excessive decoration, patterned, changed walls, altered architecture
```

### Style 8: Coastal
```
Prompt: A coastal {roomType} with blue and white color scheme, natural fiber rugs, 
driftwood accents, light airy curtains, rattan furniture, sea-inspired decor, 
relaxed beachy atmosphere, photorealistic, bright natural lighting, 8k uhd

Negative: lowres, watermark, text, deformed, blurry, ugly, dark, heavy, 
industrial, urban, changed walls, altered architecture
```

### Style 9: Mid-Century Modern
```
Prompt: A mid-century modern {roomType} with teak and walnut furniture, iconic design pieces, 
hairpin legs, geometric patterns, bold accent colors (mustard, teal, burnt orange), 
starburst clock, retro-futuristic aesthetic, photorealistic, 8k uhd

Negative: lowres, watermark, text, deformed, blurry, ugly, ornate, 
Victorian, rustic, changed walls, altered architecture
```

### Style 10: Bohemian
```
Prompt: A bohemian {roomType} with layered textiles and throw pillows, macrame wall hangings, 
mix of global-inspired patterns, abundant indoor plants, warm jewel tones, 
vintage furniture, eclectic collected aesthetic, photorealistic, 8k uhd

Negative: lowres, watermark, text, deformed, blurry, ugly, sterile, 
clinical, uniform, changed walls, altered architecture
```

### Style 11: Japandi
```
Prompt: A Japandi {roomType} blending Japanese and Scandinavian aesthetics, 
low-profile furniture, wabi-sabi elements, muted earth tones, 
natural wood and stone materials, clean lines with organic shapes, 
zen tranquility, photorealistic, interior design magazine quality, 8k uhd

Negative: lowres, watermark, text, deformed, blurry, ugly, cluttered, 
bright colors, shiny, chrome, changed walls, altered architecture
```

### Style 12: Art Deco
```
Prompt: An art deco {roomType} with gold and brass accents, velvet upholstery in emerald or navy, 
geometric patterns (chevron, sunburst), lacquered surfaces, 
mirrored furniture, glamorous chandelier, rich and luxurious atmosphere, 
photorealistic, high-end interior photography, 8k uhd

Negative: lowres, watermark, text, deformed, blurry, ugly, rustic, 
casual, plain, changed walls, altered architecture
```

### Style 13: Transitional
```
Prompt: A transitional {roomType} blending traditional and contemporary elements, 
neutral color palette with subtle warmth, classic furniture with modern fabrics, 
clean lines softened by curves, balanced and timeless design, 
photorealistic, interior design magazine quality, 8k uhd

Negative: lowres, watermark, text, deformed, blurry, ugly, extreme, 
avant-garde, overly ornate, changed walls, altered architecture
```

### Style 14: Mediterranean
```
Prompt: A Mediterranean {roomType} with terracotta tile elements, warm earth tones, 
wrought iron accents, arched doorways, rustic wood beams, 
olive and sage green accents, sun-drenched atmosphere, 
photorealistic, warm natural lighting, 8k uhd

Negative: lowres, watermark, text, deformed, blurry, ugly, cold, 
industrial, ultramodern, changed walls, altered architecture
```

### Style 15: Urban Modern
```
Prompt: An urban modern {roomType} with sleek dark furnishings, statement lighting, 
concrete and glass elements, bold geometric art, dark accent walls, 
sophisticated city living aesthetic, monochromatic with pops of color, 
photorealistic, architectural photography, 8k uhd

Negative: lowres, watermark, text, deformed, blurry, ugly, rustic, 
country, traditional, changed walls, altered architecture
```

---

## 6 TASK MODES (with specific prompts and settings)

### Mode 1: Virtual Staging (Empty Room → Furnished)
```
Model: melgor/stabledesign_interiordesign (for empty rooms)
       jschoormans/comfyui-interior-remodel (for any room)
prompt_strength: 0.7-0.8
Prompt prefix: "A beautifully staged"
Prompt suffix: ", professionally staged, inviting, move-in ready"
```

### Mode 2: Room Restyling (Change Style, Keep Layout)
```
Model: jschoormans/comfyui-interior-remodel
prompt_strength: 0.5-0.6
Prompt prefix: "A completely restyled"
Prompt suffix: ", new furniture and decor, same room layout preserved"
```

### Mode 3: Declutter (Remove Clutter/Junk)
```
Model: jschoormans/unstaging → then restage
OR: inpainting with mask
prompt_strength: 0.6-0.8
Prompt: "a clean, tidy room with all clutter removed, clean surfaces, 
organized, minimalist aesthetic, professionally staged"
Negative: "cluttered, messy, personal belongings, trash, garbage, clothes on floor"
```

### Mode 4: Wall Repaint
```
Model: any img2img or ControlNet Depth at LOW strength
prompt_strength: 0.3-0.4 (CRITICAL — keep low!)
Prompt: "a {roomType} with walls painted a {color}, {finish} finish, 
same furniture and layout, professional interior photography"
Negative: "wallpaper, textured walls, damaged walls, different room layout, moved furniture"
```

### Mode 5: Renovation Preview
```
Model: jschoormans/comfyui-interior-remodel
prompt_strength: 0.8-0.9
Prompt: "a newly renovated {roomType} with {features}, 
modern fixtures, updated finishes, brand new appliances"
Negative: "old, dated, worn, damaged, construction debris"
```

### Mode 6: Day to Dusk (Exterior)
```
Model: any SDXL img2img
prompt_strength: 0.5-0.6
Prompt: "twilight exterior photo of a house at golden hour, 
warm interior lights glowing from windows, dramatic sunset sky, 
professional real estate photography"
Negative: "daytime, harsh shadows, overcast, dark"
```

---

## ROOM TYPES

1. Living Room
2. Bedroom  
3. Dining Room
4. Kitchen
5. Bathroom
6. Home Office
7. Hallway/Entryway
8. Outdoor/Patio
9. Kids Room

---

## PARAMETER CHEAT SHEET

| Task | prompt_strength | guidance_scale | steps | Expected Result |
|------|----------------|---------------|-------|-----------------|
| Wall repaint | 0.3-0.4 | 7-12 | 40-50 | Only colors change |
| Lighting change | 0.4-0.5 | 7-10 | 40-50 | Atmosphere changes |
| Restyle furniture | 0.5-0.6 | 7-12 | 50 | New furniture, same layout |
| Stage empty room | 0.7-0.8 | 12-15 | 50 | Add all furniture |
| Full redesign | 0.8-0.9 | 7-12 | 50-60 | Complete transformation |
| Renovation | 0.8-0.9 | 12-15 | 50-60 | New fixtures/finishes |

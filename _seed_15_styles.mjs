// _seed_15_styles.mjs — Add all 15 researched styles to existing database
// Run: node _seed_15_styles.mjs

import 'dotenv/config';
import { sequelize, Style, ReplicateModel } from './models/index.js';

const NEG_BASE = 'lowres, watermark, banner, logo, text, deformed, blurry, blur, out of focus, out of frame, surreal, ugly, impossible architecture, broken walls, altered room layout, different room shape, moved windows, changed ceiling, distorted perspective, warped geometry';

const ALL_STYLES = [
  {
    name: 'Modern', slug: 'modern', order: 1,
    prompt: 'A modern interior with clean lines, minimalist furniture, neutral color palette, sleek surfaces, geometric lighting fixtures, understated elegance, photorealistic, interior design magazine quality, natural lighting, 8k uhd',
    negativePrompt: NEG_BASE + ', cluttered, ornate, rustic, vintage, antique',
    description: 'Clean lines, neutral tones',
    previewImage: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Contemporary', slug: 'contemporary', order: 2,
    prompt: 'A contemporary interior with current design trends, mixed textures, bold accent colors, statement art pieces, smooth surfaces contrasting with textured fabrics, photorealistic, Architectural Digest quality, 8k uhd',
    negativePrompt: NEG_BASE + ', dated, old-fashioned, cluttered',
    description: 'Bold accents, mixed textures',
    previewImage: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Scandinavian', slug: 'scandinavian', order: 3,
    prompt: 'A Scandinavian interior with light oak furniture, white and pale gray palette, soft wool textiles, minimal decor, large windows with natural light, hygge atmosphere, potted plants, photorealistic, interior design magazine quality, 8k uhd',
    negativePrompt: NEG_BASE + ', dark, heavy, ornate, cluttered, busy patterns',
    description: 'Light, airy, hygge warmth',
    previewImage: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Farmhouse', slug: 'farmhouse', order: 4,
    prompt: 'A modern farmhouse interior with shiplap accent walls, reclaimed wood elements, warm neutral palette, vintage-inspired fixtures, woven baskets, fresh flowers, comfortable linen upholstery, photorealistic, natural lighting, 8k uhd',
    negativePrompt: NEG_BASE + ', ultramodern, cold, sterile, industrial',
    description: 'Rustic charm, warm neutrals',
    previewImage: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Industrial', slug: 'industrial', order: 5,
    prompt: 'An industrial interior with exposed brick walls, black metal fixtures, Edison bulb pendant lights, reclaimed wood surfaces, leather seating, raw concrete elements, loft aesthetic, photorealistic, magazine quality, 8k uhd',
    negativePrompt: NEG_BASE + ', delicate, frilly, pastel, overly decorated',
    description: 'Raw textures, dark accents',
    previewImage: 'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Traditional', slug: 'traditional', order: 6,
    prompt: 'A traditional interior with classic furniture silhouettes, rich wood finishes, elegant upholstery with damask or paisley patterns, crown molding details, warm color palette, table lamps with silk shades, photorealistic, 8k uhd',
    negativePrompt: NEG_BASE + ', minimalist, industrial, ultramodern',
    description: 'Classic elegance, rich woods',
    previewImage: 'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Minimalist', slug: 'minimalist', order: 7,
    prompt: 'A minimalist interior with sparse but intentional furnishings, monochromatic palette, clean surfaces free of clutter, functional design, hidden storage, serene atmosphere, photorealistic, architectural photography, 8k uhd',
    negativePrompt: NEG_BASE + ', cluttered, busy, ornate, excessive decoration, patterned',
    description: 'Sparse, serene, functional',
    previewImage: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Coastal', slug: 'coastal', order: 8,
    prompt: 'A coastal interior with blue and white color scheme, natural fiber rugs, driftwood accents, light airy curtains, rattan furniture, sea-inspired decor, relaxed beachy atmosphere, photorealistic, bright natural lighting, 8k uhd',
    negativePrompt: NEG_BASE + ', dark, heavy, industrial, urban',
    description: 'Breezy, blue & white seaside',
    previewImage: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Mid-Century Modern', slug: 'mid-century-modern', order: 9,
    prompt: 'A mid-century modern interior with teak and walnut furniture, iconic design pieces, hairpin legs, geometric patterns, bold accent colors mustard teal burnt orange, retro-futuristic aesthetic, photorealistic, 8k uhd',
    negativePrompt: NEG_BASE + ', ornate, Victorian, rustic',
    description: 'Retro icons, warm wood tones',
    previewImage: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Bohemian', slug: 'bohemian', order: 10,
    prompt: 'A bohemian interior with layered textiles and throw pillows, macrame wall hangings, mix of global-inspired patterns, abundant indoor plants, warm jewel tones, vintage furniture, eclectic collected aesthetic, photorealistic, 8k uhd',
    negativePrompt: NEG_BASE + ', sterile, clinical, uniform',
    description: 'Eclectic, plants, layered textiles',
    previewImage: 'https://images.unsplash.com/photo-1617103996702-96ff29b1c467?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Japandi', slug: 'japandi', order: 11,
    prompt: 'A Japandi interior blending Japanese and Scandinavian aesthetics, low-profile furniture, wabi-sabi elements, muted earth tones, natural wood and stone materials, clean lines with organic shapes, zen tranquility, photorealistic, interior design magazine quality, 8k uhd',
    negativePrompt: NEG_BASE + ', cluttered, bright colors, shiny, chrome',
    description: 'Zen minimalism, warm earth tones',
    previewImage: 'https://images.unsplash.com/photo-1600210491892-03d54c0aaf87?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Art Deco', slug: 'art-deco', order: 12,
    prompt: 'An art deco interior with gold and brass accents, velvet upholstery in emerald or navy, geometric patterns chevron sunburst, lacquered surfaces, glamorous chandelier, rich and luxurious atmosphere, photorealistic, high-end interior photography, 8k uhd',
    negativePrompt: NEG_BASE + ', rustic, casual, plain',
    description: 'Glamorous, gold & velvet',
    previewImage: 'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Transitional', slug: 'transitional', order: 13,
    prompt: 'A transitional interior blending traditional and contemporary elements, neutral color palette with subtle warmth, classic furniture with modern fabrics, clean lines softened by curves, balanced and timeless design, photorealistic, interior design magazine quality, 8k uhd',
    negativePrompt: NEG_BASE + ', extreme, avant-garde, overly ornate',
    description: 'Classic meets modern, timeless',
    previewImage: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Mediterranean', slug: 'mediterranean', order: 14,
    prompt: 'A Mediterranean interior with terracotta tile elements, warm earth tones, wrought iron accents, rustic wood beams, olive and sage green accents, sun-drenched atmosphere, photorealistic, warm natural lighting, 8k uhd',
    negativePrompt: NEG_BASE + ', cold, industrial, ultramodern',
    description: 'Sun-drenched, terracotta warmth',
    previewImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Urban Modern', slug: 'urban-modern', order: 15,
    prompt: 'An urban modern interior with sleek dark furnishings, statement lighting, concrete and glass elements, bold geometric art, dark accent walls, sophisticated city living aesthetic, monochromatic with pops of color, photorealistic, architectural photography, 8k uhd',
    negativePrompt: NEG_BASE + ', rustic, country, traditional',
    description: 'Sleek city style, dark & bold',
    previewImage: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=80',
  },
];

async function migrate() {
  await sequelize.sync();

  // Find the default model to link styles to
  let defaultModel = await ReplicateModel.findOne({ where: { isActive: true }, order: [['order', 'ASC']] });
  if (!defaultModel) {
    defaultModel = await ReplicateModel.findByPk(1);
  }
  const modelId = defaultModel?.id || null;

  let created = 0;
  let updated = 0;

  for (const style of ALL_STYLES) {
    const [record, wasCreated] = await Style.findOrCreate({
      where: { slug: style.slug },
      defaults: { ...style, isActive: true, modelId },
    });

    if (!wasCreated) {
      // Update existing style with improved prompts
      await record.update({
        prompt: style.prompt,
        negativePrompt: style.negativePrompt,
        description: style.description,
        previewImage: style.previewImage,
        order: style.order,
        modelId: record.getDataValue('modelId') || modelId,
      });
      updated++;
    } else {
      created++;
    }
  }

  console.log(`\n✅ Done! Created: ${created}, Updated: ${updated}, Total: ${ALL_STYLES.length}`);
  
  // Show all styles
  const all = await Style.findAll({ order: [['order', 'ASC']] });
  console.log('\nAll styles in DB:');
  all.forEach(s => {
    console.log(`  ${s.order}. ${s.name} (${s.slug}) — ${s.isActive ? '✅ active' : '❌ inactive'}`);
  });

  process.exit(0);
}

migrate().catch(err => { console.error(err); process.exit(1); });

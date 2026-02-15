/**
 * _upgrade_prompts_v2.mjs — Research-backed prompt & parameter upgrade
 * 
 * Based on findings from 4 research agents:
 * - Competitor Intelligence (REimagineHome, Collov, RoomGPT, etc.)
 * - Prompt Engineering (GitHub, Reddit, Civitai, expert blogs)
 * - Pipeline Optimization (depth-based, parameter tuning)
 * - Real-World Testing (user reviews, open-source projects)
 *
 * KEY CHANGES:
 * 1. guidance_scale: 15 → 7.5 (eliminates "deep-fried" artifacts)
 * 2. steps: 50 → 30 (same quality, 40% faster, lower cost)
 * 3. All prompts upgraded with proven tokens (camera, material, lighting)
 * 4. Negative prompts expanded with anti-CGI tokens
 * 5. prompt_strength tuned per-style based on transformation intensity
 *
 * Run: node _upgrade_prompts_v2.mjs
 */

import 'dotenv/config';
import { sequelize, ReplicateModel, Style } from './models/index.js';

await sequelize.sync();

// ═══════════════════════════════════════════════════════════════════════
// 1. UPDATE MODEL DEFAULTS
// ═══════════════════════════════════════════════════════════════════════

const NEG_MASTER = [
  // Anti-artifact
  'lowres, watermark, banner, logo, contactinfo, text, deformed, blurry, blur, out of focus, out of frame',
  // Anti-CGI (proven by community)
  'cartoon, anime, 3d render, CGI, plastic look, waxy textures, illustration, painting, sketch, drawing',
  // Anti-distortion
  'floating objects, deformed furniture, impossible architecture, surreal, ugly',
  // Anti-bad quality
  'cropped, worst quality, low quality, jpeg artifacts, oversaturated, overexposed',
].join(', ');

const ADD_MASTER = [
  'best quality, extremely detailed interior',
  'photorealistic, DSLR photography, f/2.8',
  'professional real estate listing photo',
  'soft natural daylight, accurate shadows',
  'straight verticals, rectilinear perspective',
].join(', ');

// Update the main img2img model
const imgModel = await ReplicateModel.findOne({ where: { category: 'img2img' } });
if (imgModel) {
  await imgModel.update({
    defaultGuidanceScale: 7.5,  // was 15 — biggest quality fix
    defaultSteps: 30,            // was 50 — same quality, 40% faster
    defaultNegativePrompt: NEG_MASTER,
    defaultAdditionalPrompt: ADD_MASTER,
    defaultPrompt: 'A beautifully designed interior room with elegant modern furniture, natural materials, warm ambient lighting from large windows, clean walls, photorealistic professional real estate photography, 8K UHD',
    extraDefaults: JSON.stringify({ prompt_strength: 0.6 }),
  });
  console.log(`✅ Updated model "${imgModel.getDataValue('name')}": guidance_scale=7.5, steps=30`);
}

// ═══════════════════════════════════════════════════════════════════════
// 2. UPGRADE ALL STYLE PROMPTS
// ═══════════════════════════════════════════════════════════════════════

// Proven prompt patterns from research:
// - Material precision: "oiled oak", "honed travertine" not just "wood"
// - Camera anchoring: "chest-height camera, 24mm wide-angle"
// - Lighting direction: always specify WHERE light comes from
// - Lived-in details: "book stack, wool throw" prevents sterile CGI look
// - Photography tokens: "DSLR, f/2.8, natural lighting"

const CAMERA = 'chest-height camera angle, 24mm wide-angle lens, straight verticals, rectilinear lines';
const PHOTO = 'professional real estate listing photography, DSLR, 8K UHD, photorealistic';
const LIGHT = 'soft natural daylight from windows, warm ambient lighting, accurate shadows and reflections';

// Architecture-preservation negative (for structure-sensitive styles)
const NEG_ARCH = 'impossible architecture, broken walls, altered room layout, different room shape, moved windows, moved doors, changed ceiling height, distorted perspective, warped geometry, bent lines';
const NEG_CGI = 'cartoon, anime, 3d render, CGI, plastic look, waxy textures, illustration, painting, sketch, drawing, oversaturated';
const NEG_BASE = 'lowres, watermark, banner, logo, text, deformed, blurry, out of focus, surreal, ugly, cropped, worst quality, low quality, jpeg artifacts';

const styleUpdates = [
  {
    slug: 'quick-clean',
    prompt: `The same room photographed after professional cleaning — all clutter trash junk and personal items removed, clean hardwood floors with natural grain visible, stain-free smooth walls in the same existing paint color, freshly cleaned surfaces, same furniture arrangement preserved exactly, ${LIGHT}, ${CAMERA}, ${PHOTO}`,
    negativePrompt: `${NEG_BASE}, ${NEG_ARCH}, ${NEG_CGI}, new furniture, different paint color, renovation, remodel, changed layout, added decor`,
    extraParams: JSON.stringify({ prompt_strength: 0.45 }),
    guidanceScale: 7.5,
    steps: 30,
  },
  {
    slug: 'fresh-walls',
    prompt: `The same room with freshly painted smooth clean walls in the same existing color, repaired nail holes and scuff marks, clean white baseboards, same furniture and layout preserved exactly, polished surfaces, ${LIGHT}, ${CAMERA}, ${PHOTO}`,
    negativePrompt: `${NEG_BASE}, ${NEG_ARCH}, ${NEG_CGI}, different wall color, new furniture, renovation, wallpaper, accent wall, different layout`,
    extraParams: JSON.stringify({ prompt_strength: 0.35 }),
    guidanceScale: 7.5,
    steps: 30,
  },
  {
    slug: 'repaint-light',
    prompt: `The same room with walls freshly painted in a warm modern greige tone (Benjamin Moore Revere Pewter), new brushed-nickel modern flush-mount ceiling light fixtures, clean warm 3000K ambient lighting throughout, same furniture arrangement, oiled oak flooring visible, ${CAMERA}, ${PHOTO}`,
    negativePrompt: `${NEG_BASE}, ${NEG_ARCH}, ${NEG_CGI}, completely different room, different furniture, major renovation, construction`,
    extraParams: JSON.stringify({ prompt_strength: 0.50 }),
    guidanceScale: 7.5,
    steps: 30,
  },
  {
    slug: 'empty-renovated',
    prompt: `A clean empty renovated room with absolutely no furniture, freshly painted crisp white walls (Benjamin Moore Simply White), refinished white oak hardwood floors with visible grain, modern clean white baseboards, updated brushed-nickel light fixtures, bright and airy atmosphere with sunlight streaming through clean windows, move-in ready condition, ${CAMERA}, ${PHOTO}`,
    negativePrompt: `${NEG_BASE}, ${NEG_ARCH}, ${NEG_CGI}, furniture, clutter, personal items, old surfaces, stains, dark, gloomy`,
    extraParams: JSON.stringify({ prompt_strength: 0.65 }),
    guidanceScale: 7.5,
    steps: 30,
  },
  {
    slug: 'basic-staging',
    prompt: `A professionally staged living room: a linen-upholstered modern sofa in warm greige, a walnut coffee table with tapered legs, a soft wool area rug in cream, two ceramic table lamps, a small stack of coffee table books, one potted fiddle-leaf fig plant, clean white walls, ${LIGHT}, ${CAMERA}, ${PHOTO}`,
    negativePrompt: `${NEG_BASE}, ${NEG_ARCH}, ${NEG_CGI}, cluttered, overcrowded, personal items, excessive decoration, cheap furniture, dark, floating objects`,
    extraParams: JSON.stringify({ prompt_strength: 0.75 }),
    guidanceScale: 7.5,
    steps: 30,
  },
  {
    slug: 'full-staging',
    prompt: `A magazine-quality professionally staged luxury interior: a bouclé fabric sectional sofa in ivory, honed travertine coffee table, woven jute area rug, statement abstract art on walls, cashmere throw draped over armchair, ceramic vase with fresh eucalyptus, brass accent lighting, indoor monstera plant, coordinated linen curtains, ${LIGHT}, ${CAMERA}, ${PHOTO}`,
    negativePrompt: `${NEG_BASE}, ${NEG_ARCH}, ${NEG_CGI}, cluttered, cheap, messy, personal items, dated, plastic furniture, fake plants`,
    extraParams: JSON.stringify({ prompt_strength: 0.80 }),
    guidanceScale: 7.5,
    steps: 35,
  },
  {
    slug: 'renovation-preview',
    prompt: `A completely renovated modern interior: new wide-plank white oak hardwood floors, fresh Benjamin Moore White Dove paint on walls, quartz waterfall countertops, matte black modern cabinet hardware, new undermount farmhouse sink, modern brass pendant lighting, floor-to-ceiling tiled backsplash in subway pattern, designer furniture staging, ${LIGHT}, ${CAMERA}, ${PHOTO}`,
    negativePrompt: `${NEG_BASE}, ${NEG_ARCH}, ${NEG_CGI}, old, dated, worn, damaged, construction debris, tools, unfinished, demolition`,
    extraParams: JSON.stringify({ prompt_strength: 0.85 }),
    guidanceScale: 7.5,
    steps: 35,
  },
  {
    slug: 'curb-appeal',
    prompt: `A house exterior with excellent curb appeal: freshly painted trim in crisp white, well-maintained professional landscaping with emerald green lawn, trimmed boxwood hedges, clean pressure-washed concrete driveway, welcoming covered front porch with potted ferns, modern matte black house numbers, warm path lighting along walkway, colorful flower beds with seasonal blooms, blue sky with soft clouds, golden hour warm sunlight, ${PHOTO}`,
    negativePrompt: `${NEG_BASE}, ${NEG_CGI}, dead grass, weeds, peeling paint, broken fence, trash, damaged roof, dark, night, snow, abandoned, haunted`,
    extraParams: JSON.stringify({ prompt_strength: 0.60 }),
    guidanceScale: 7.5,
    steps: 30,
  },
];

let updatedCount = 0;
for (const upd of styleUpdates) {
  const style = await Style.findOne({ where: { slug: upd.slug } });
  if (style) {
    await style.update({
      prompt: upd.prompt,
      negativePrompt: upd.negativePrompt,
      extraParams: upd.extraParams,
      guidanceScale: upd.guidanceScale,
      steps: upd.steps,
    });
    updatedCount++;
    console.log(`  ✅ "${upd.slug}" — prompt upgraded, guidance=7.5, steps=${upd.steps}`);
  } else {
    console.log(`  ⚠️  Style "${upd.slug}" not found — skipping`);
  }
}

console.log(`\n✅ Upgrade complete: ${updatedCount} styles updated`);
console.log('\n📊 KEY CHANGES:');
console.log('  • guidance_scale: 15 → 7.5 (eliminates over-saturation)');
console.log('  • steps: 50 → 30 (40% faster, same quality)');
console.log('  • All prompts: added material precision, camera anchoring, lighting');
console.log('  • All negatives: added anti-CGI, anti-artifact tokens');
console.log('  • prompt_strength: per-style tuned (0.35 → 0.85)');

process.exit(0);

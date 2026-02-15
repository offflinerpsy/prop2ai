// _seed_task_styles.mjs — Replace aesthetic styles with TASK-BASED styles for realtors
// The pain: ugly listing photos → need to fix them for sale
// Run: node _seed_task_styles.mjs

import 'dotenv/config';
import { sequelize, Style, ReplicateModel } from './models/index.js';

const NEG_ARCH = 'impossible architecture, broken walls, altered room layout, different room shape, moved windows, changed ceiling, distorted perspective, warped geometry';
const NEG_QUALITY = 'lowres, watermark, banner, logo, text, deformed, blurry, blur, out of focus, out of frame, surreal, ugly';

const TASK_STYLES = [
  // ── LEVEL 1: Minimal fix (just clean up) ──
  {
    name: 'Quick Clean',
    slug: 'quick-clean',
    order: 1,
    prompt: 'The same room but clean and tidy, all clutter trash and junk removed, clean floors, stain-free walls, freshly cleaned surfaces, same paint colors and furniture preserved, natural lighting, photorealistic real estate photography',
    negativePrompt: `${NEG_QUALITY}, ${NEG_ARCH}, new furniture, different paint, renovation, remodel, changed layout`,
    description: 'Remove clutter, trash & stains — keep everything else',
    previewImage: '/images/styles/quick-clean.svg',
    extraParams: JSON.stringify({ prompt_strength: 0.45 }),
  },

  // ── LEVEL 2: Refresh walls ──
  {
    name: 'Fresh Walls',
    slug: 'fresh-walls',
    order: 2,
    prompt: 'The same room with freshly painted clean walls in the same color, smooth wall surfaces, repaired nail holes, clean baseboards, same furniture and layout, professional real estate photography, natural lighting',
    negativePrompt: `${NEG_QUALITY}, ${NEG_ARCH}, different wall color, new furniture, renovation, wallpaper, accent wall`,
    description: 'Clean & repaint walls same color — hide damage & marks',
    previewImage: '/images/styles/fresh-walls.svg',
    extraParams: JSON.stringify({ prompt_strength: 0.35 }),
  },

  // ── LEVEL 3: Repaint + lighting ──
  {
    name: 'Repaint & Light',
    slug: 'repaint-light',
    order: 3,
    prompt: 'The same room with walls repainted in a fresh modern neutral warm white color, new modern ceiling light fixtures, clean warm ambient lighting throughout, same furniture layout, professional real estate photography, inviting atmosphere',
    negativePrompt: `${NEG_QUALITY}, ${NEG_ARCH}, different furniture, renovation, completely different room`,
    description: 'Fresh neutral wall color + modern lighting fixtures',
    previewImage: '/images/styles/repaint-light.svg',
    extraParams: JSON.stringify({ prompt_strength: 0.5 }),
  },

  // ── LEVEL 4: Empty but renovated ──
  {
    name: 'Empty & Renovated',
    slug: 'empty-renovated',
    order: 4,
    prompt: 'A clean empty renovated room with no furniture, freshly painted white walls, refinished hardwood floors or new clean flooring, modern baseboards, updated light fixtures, bright and airy, professional real estate photography, move-in ready condition',
    negativePrompt: `${NEG_QUALITY}, ${NEG_ARCH}, furniture, clutter, personal items, old damaged surfaces, stains`,
    description: 'Show empty room after renovation — clean & move-in ready',
    previewImage: '/images/styles/empty-renovated.svg',
    extraParams: JSON.stringify({ prompt_strength: 0.65 }),
  },

  // ── LEVEL 5: Basic staging ──
  {
    name: 'Basic Staging',
    slug: 'basic-staging',
    order: 5,
    prompt: 'A professionally staged room with essential furniture: a modern neutral sofa, a coffee table, a simple area rug, minimal tasteful decor, clean walls, warm inviting atmosphere, natural lighting, professional real estate listing photography, 8k uhd',
    negativePrompt: `${NEG_QUALITY}, ${NEG_ARCH}, cluttered, overcrowded, personal items, excessive decoration, dark`,
    description: 'Add essential furniture to empty room — clean & inviting',
    previewImage: '/images/styles/basic-staging.svg',
    extraParams: JSON.stringify({ prompt_strength: 0.75 }),
  },

  // ── LEVEL 6: Full staging with design ──
  {
    name: 'Full Staging',
    slug: 'full-staging',
    order: 6,
    prompt: 'A beautifully staged luxury interior with designer furniture, coordinated decor, statement art pieces, elegant area rug, accent pillows, indoor plants, modern lighting, warm inviting atmosphere, professional real estate photography, magazine quality, 8k uhd',
    negativePrompt: `${NEG_QUALITY}, ${NEG_ARCH}, cluttered, cheap, messy, personal items, dated`,
    description: 'Full professional staging — furniture, decor, art, plants',
    previewImage: '/images/styles/full-staging.svg',
    extraParams: JSON.stringify({ prompt_strength: 0.8 }),
  },

  // ── LEVEL 7: Renovation preview ──
  {
    name: 'Renovation Preview',
    slug: 'renovation-preview',
    order: 7,
    prompt: 'A completely renovated modern interior with new flooring, fresh paint, updated cabinetry, modern fixtures, new countertops, contemporary finishes, designer furniture, professional staging, real estate photography, luxury renovation, 8k uhd',
    negativePrompt: `${NEG_QUALITY}, ${NEG_ARCH}, old, dated, worn, damaged, construction debris, tools`,
    description: 'Show what room looks like after full renovation',
    previewImage: '/images/styles/renovation.svg',
    extraParams: JSON.stringify({ prompt_strength: 0.85 }),
  },

  // ── LEVEL 8: Curb appeal / exterior ──
  {
    name: 'Curb Appeal',
    slug: 'curb-appeal',
    order: 8,
    prompt: 'A house exterior with excellent curb appeal, freshly painted, well-maintained landscaping, green lawn, trimmed hedges, clean driveway, welcoming front porch, modern house numbers, outdoor lighting, flower beds, professional real estate photography, golden hour lighting',
    negativePrompt: `${NEG_QUALITY}, dead grass, weeds, peeling paint, broken fence, trash, damaged roof, snow, dark, night`,
    description: 'Improve exterior — landscaping, paint, curb appeal',
    previewImage: '/images/styles/curb-appeal.svg',
    extraParams: JSON.stringify({ prompt_strength: 0.6 }),
  },
];

async function migrate() {
  await sequelize.sync();

  // Find the default model
  let defaultModel = await ReplicateModel.findOne({ where: { isActive: true }, order: [['order', 'ASC']] });
  if (!defaultModel) defaultModel = await ReplicateModel.findByPk(1);
  const modelId = defaultModel?.id || null;

  // Delete ALL old aesthetic styles
  const deleted = await Style.destroy({ where: {} });
  console.log(`🗑️  Deleted ${deleted} old aesthetic styles`);

  // Create task-based styles
  await Style.bulkCreate(
    TASK_STYLES.map(s => ({ ...s, isActive: true, modelId }))
  );

  console.log(`\n✅ Created ${TASK_STYLES.length} task-based styles:\n`);

  const all = await Style.findAll({ order: [['order', 'ASC']] });
  all.forEach(s => {
    const extra = s.getDataValue('extraParams');
    const ps = extra ? JSON.parse(extra).prompt_strength : '?';
    console.log(`  ${s.order}. ${s.name} (${s.slug}) — strength: ${ps} — ${s.description}`);
  });

  process.exit(0);
}

migrate().catch(err => { console.error(err); process.exit(1); });

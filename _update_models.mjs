// Update DB models: prompt_strength→0.5 for img2img, activate ControlNet Hough with MLSD params
import dotenv from 'dotenv';
dotenv.config();

const { sequelize, ReplicateModel } = await import('./models/index.js');
await sequelize.sync();

// 1. Update img2img model: prompt_strength → 0.5
const imgModel = await ReplicateModel.findByPk(1);
if (imgModel) {
  await imgModel.update({
    extraDefaults: JSON.stringify({ prompt_strength: 0.5 }),
  });
  console.log('✅ Model 1 (img2img): prompt_strength updated to 0.5');
}

// 2. Update ControlNet Hough: activate it, add MLSD params
const houghModel = await ReplicateModel.findOne({ where: { slug: 'controlnet-hough' } });
if (houghModel) {
  await houghModel.update({
    isActive: true,
    description: 'ControlNet with M-LSD line detection — strictly preserves walls, windows, doors, and architectural lines. Best for structure-safe staging.',
    defaultPrompt: 'Modern interior design, elegant furniture, natural lighting, high quality, 4k, photorealistic',
    defaultAdditionalPrompt: 'best quality, extremely detailed, professional interior photography',
    extraDefaults: JSON.stringify({ value_threshold: 0.1, distance_threshold: 0.1 }),
    costPerRun: '~$0.008',
    inputNotes: 'ControlNet MLSD. Params: image, prompt, a_prompt, n_prompt, num_samples, image_resolution, ddim_steps, scale, eta, detect_resolution, value_threshold, distance_threshold.',
  });
  console.log('✅ ControlNet Hough: activated + MLSD params set');
} else {
  console.log('⚠️ ControlNet Hough not found in DB — will be seeded on server start');
}

// 3. Verify
const models = await ReplicateModel.findAll({ order: [['order', 'ASC']] });
console.log('\n── All Models ──');
for (const m of models) {
  console.log(`  [${m.id}] ${m.name} | ${m.replicateId} | active=${m.isActive} | category=${m.category} | extras=${m.extraDefaults}`);
}

process.exit(0);

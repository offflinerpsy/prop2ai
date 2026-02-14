import { Sequelize, DataTypes } from 'sequelize';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: join(__dirname, '..', 'data.db'),
  logging: false,
});

// ─── Admin & Client Users ────────────────────────────────────────────
const User = sequelize.define('User', {
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: { isEmail: true },
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  role: {
    type: DataTypes.ENUM('admin', 'client'),
    defaultValue: 'client',
  },
  name: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  avatar: {
    type: DataTypes.STRING,
    allowNull: true,
  },
});

// ─── Replicate AI Models ──────────────────────────────────────────────
const ReplicateModel = sequelize.define('ReplicateModel', {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Display name, e.g. "ControlNet Hough"',
  },
  slug: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  replicateId: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Replicate model identifier, e.g. "jagilley/controlnet-hough"',
  },
  version: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Pin to specific version hash (leave blank for latest)',
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  category: {
    type: DataTypes.STRING,
    defaultValue: 'controlnet',
    comment: 'controlnet | img2img | inpaint | upscale',
  },
  // Default generation params (can be overridden per-style)
  defaultPrompt: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Default prompt if style does not specify one',
  },
  defaultNegativePrompt: {
    type: DataTypes.TEXT,
    defaultValue: 'longbody, lowres, bad anatomy, bad hands, missing fingers, extra digit, fewer digits, cropped, worst quality, low quality',
  },
  defaultAdditionalPrompt: {
    type: DataTypes.TEXT,
    defaultValue: 'best quality, extremely detailed',
    comment: 'a_prompt — quality booster appended to user prompt',
  },
  defaultSteps: {
    type: DataTypes.INTEGER,
    defaultValue: 20,
    comment: 'ddim_steps — number of denoising steps',
  },
  defaultGuidanceScale: {
    type: DataTypes.FLOAT,
    defaultValue: 9,
    comment: 'scale — how closely to follow the prompt (0.1-30)',
  },
  defaultImageResolution: {
    type: DataTypes.INTEGER,
    defaultValue: 768,
    comment: 'Output image resolution',
  },
  defaultNumSamples: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
  },
  defaultEta: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
    comment: 'DDIM eta parameter',
  },
  defaultDetectResolution: {
    type: DataTypes.INTEGER,
    defaultValue: 512,
    comment: 'Resolution for edge/depth detection',
  },
  // Model-specific params (MLSD thresholds etc.)
  extraDefaults: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'JSON — model-specific extra params, e.g. {"value_threshold":0.1}',
  },
  costPerRun: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Approx cost, e.g. "$0.008"',
  },
  inputNotes: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Notes about accepted inputs (for admin reference)',
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
});

// ─── Interior Styles (with AI prompts, linked to a model) ─────────────
const Style = sequelize.define('Style', {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  slug: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  prompt: {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: 'Modern interior design, high quality, 4k',
  },
  negativePrompt: {
    type: DataTypes.TEXT,
    defaultValue: 'low quality, blur, watermark',
  },
  additionalPrompt: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'a_prompt — appended quality prompt; null = use model default',
  },
  // Per-style overrides (null = use model defaults)
  steps: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Override ddim_steps; null = model default',
  },
  guidanceScale: {
    type: DataTypes.FLOAT,
    allowNull: true,
    comment: 'Override guidance scale; null = model default',
  },
  imageResolution: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Override output resolution; null = model default',
  },
  numSamples: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Override num_samples; null = model default',
  },
  seed: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Fixed seed for reproducibility; null = random',
  },
  extraParams: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'JSON — extra model-specific params override',
  },
  description: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  previewImage: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
});

// ─── Site Content Blocks ──────────────────────────────────────────────
const SiteBlock = sequelize.define('SiteBlock', {
  section: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'hero | features | trust | cta | footer | custom',
  },
  title: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  subtitle: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'HTML or plain text content',
  },
  image: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  icon: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'SVG icon markup or icon class name',
  },
  buttonText: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  buttonUrl: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  isVisible: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  config: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'JSON for extra block config',
  },
});

// ─── Global Settings ─────────────────────────────────────────────────
const Setting = sequelize.define('Setting', {
  key: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  value: {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: '',
  },
  description: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  group: {
    type: DataTypes.STRING,
    defaultValue: 'general',
    comment: 'general | api | branding | seo',
  },
  isSecret: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
});

// ─── Generation Log ──────────────────────────────────────────────────
const Generation = sequelize.define('Generation', {
  inputImage: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  outputUrl: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  styleName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  modelName: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Replicate model identifier used',
  },
  prompt: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  negativePrompt: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  fullInput: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Full JSON input sent to Replicate (for debugging)',
  },
  status: {
    type: DataTypes.ENUM('pending', 'processing', 'completed', 'failed'),
    defaultValue: 'pending',
  },
  errorMessage: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  processingTime: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Processing time in milliseconds',
  },
});

// ─── Navigation Menu Links ───────────────────────────────────────────
const MenuLink = sequelize.define('MenuLink', {
  label: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  url: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  target: {
    type: DataTypes.ENUM('_self', '_blank'),
    defaultValue: '_self',
  },
  order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  isVisible: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
});

// ─── Relations ───────────────────────────────────────────────────────
User.hasMany(Generation, { foreignKey: 'userId' });
Generation.belongsTo(User, { foreignKey: 'userId' });

Style.hasMany(Generation, { foreignKey: 'styleId' });
Generation.belongsTo(Style, { foreignKey: 'styleId' });

ReplicateModel.hasMany(Style, { foreignKey: 'modelId' });
Style.belongsTo(ReplicateModel, { foreignKey: 'modelId' });

ReplicateModel.hasMany(Generation, { foreignKey: 'modelId' });
Generation.belongsTo(ReplicateModel, { foreignKey: 'modelId' });

export { sequelize, User, Style, SiteBlock, Setting, Generation, MenuLink, ReplicateModel };

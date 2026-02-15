import AdminJS from 'adminjs';
import * as AdminJSSequelize from '@adminjs/sequelize';
import { sequelize, User, Style, SiteBlock, Setting, Generation, MenuLink, ReplicateModel } from '../models/index.js';

AdminJS.registerAdapter({
  Resource: AdminJSSequelize.Resource,
  Database: AdminJSSequelize.Database,
});

export function buildAdmin() {
  const admin = new AdminJS({
    rootPath: '/admin',

    branding: {
      companyName: 'AI Room Renovator',
      softwareBrothers: false,
      logo: false,
      favicon: false,
    },

    locale: {
      language: 'en',
      translations: {
        en: {
          labels: {
            Users: 'Users',
            Styles: 'AI Styles',
            ReplicateModels: 'AI Models',
            SiteBlocks: 'Content Blocks',
            Settings: 'Settings',
            Generations: 'Generations',
            MenuLinks: 'Navigation',
          },
          messages: {
            loginWelcome: 'AI Room Renovator — Admin Panel',
          },
        },
      },
    },

    resources: [
      // ──── Users ────────────────────────────────────────────
      {
        resource: User,
        options: {
          navigation: { name: 'Users & Access', icon: 'User' },
          listProperties: ['id', 'email', 'name', 'role', 'createdAt'],
          editProperties: ['email', 'name', 'role', 'password'],
          filterProperties: ['email', 'role', 'createdAt'],
          showProperties: ['id', 'email', 'name', 'role', 'createdAt', 'updatedAt'],
          properties: {
            password: {
              type: 'password',
              isVisible: { list: false, filter: false, show: false, edit: true },
            },
            role: {
              availableValues: [
                { value: 'admin', label: 'Admin' },
                { value: 'client', label: 'Client' },
              ],
            },
          },
          actions: {
            new: {
              before: async (request) => {
                if (request.payload?.password) {
                  const bcrypt = await import('bcryptjs');
                  request.payload.password = bcrypt.default.hashSync(request.payload.password, 10);
                }
                return request;
              },
            },
            edit: {
              before: async (request) => {
                if (request.payload?.password) {
                  const bcrypt = await import('bcryptjs');
                  request.payload.password = bcrypt.default.hashSync(request.payload.password, 10);
                }
                return request;
              },
            },
          },
        },
      },

      // ──── AI Styles ────────────────────────────────────────
      {
        resource: Style,
        options: {
          navigation: { name: 'AI Engine', icon: 'Image' },
          listProperties: ['id', 'name', 'slug', 'modelId', 'isActive', 'order'],
          editProperties: [
            'name', 'slug', 'description', 'previewImage', 'isActive', 'order',
            'modelId',
            'prompt', 'negativePrompt', 'additionalPrompt',
            'steps', 'guidanceScale', 'imageResolution', 'numSamples', 'seed',
            'extraParams',
          ],
          showProperties: [
            'id', 'name', 'slug', 'description', 'previewImage', 'isActive', 'order',
            'modelId',
            'prompt', 'negativePrompt', 'additionalPrompt',
            'steps', 'guidanceScale', 'imageResolution', 'numSamples', 'seed',
            'extraParams',
            'createdAt',
          ],
          properties: {
            prompt: {
              type: 'textarea',
              props: { rows: 4 },
              description: 'Main prompt sent to the AI model. Describes the desired style.',
            },
            negativePrompt: {
              type: 'textarea',
              props: { rows: 2 },
              description: 'What to avoid in the generated image.',
            },
            additionalPrompt: {
              type: 'textarea',
              props: { rows: 2, placeholder: 'Leave empty to use model default' },
              description: 'Quality booster prompt (a_prompt). Empty = uses model default.',
            },
            description: {
              props: { placeholder: 'Short description for the style card' },
            },
            previewImage: {
              props: { placeholder: 'https://images.unsplash.com/...' },
            },
            modelId: {
              description: 'Which Replicate AI model to use. Leave empty for default model.',
            },
            steps: {
              description: 'Number of denoising steps (empty = model default). Higher = more detail but slower.',
            },
            guidanceScale: {
              description: 'How closely to follow the prompt (empty = model default). Range: 0.1-30.',
            },
            imageResolution: {
              description: 'Output image resolution in pixels (empty = model default).',
            },
            numSamples: {
              description: 'Number of images to generate (empty = model default).',
            },
            seed: {
              description: 'Fixed seed for reproducibility. Leave empty for random.',
            },
            extraParams: {
              type: 'textarea',
              props: { rows: 3, placeholder: '{"depth_strength": 0.6}' },
              description: 'Extra model-specific parameters as JSON. Overrides model defaults.',
            },
          },
          sort: { sortBy: 'order', direction: 'asc' },
        },
      },

      // ──── Replicate AI Models ─────────────────────────────
      {
        resource: ReplicateModel,
        options: {
          navigation: { name: 'AI Engine', icon: 'Image' },
          listProperties: ['id', 'name', 'replicateId', 'category', 'isActive', 'order'],
          editProperties: [
            'name', 'slug', 'replicateId', 'version', 'description', 'category',
            'isActive', 'order',
            'defaultPrompt', 'defaultNegativePrompt', 'defaultAdditionalPrompt',
            'defaultSteps', 'defaultGuidanceScale', 'defaultImageResolution',
            'defaultNumSamples', 'defaultEta', 'defaultDetectResolution',
            'extraDefaults', 'costPerRun', 'inputNotes',
          ],
          showProperties: [
            'id', 'name', 'slug', 'replicateId', 'version', 'description', 'category',
            'isActive', 'order',
            'defaultPrompt', 'defaultNegativePrompt', 'defaultAdditionalPrompt',
            'defaultSteps', 'defaultGuidanceScale', 'defaultImageResolution',
            'defaultNumSamples', 'defaultEta', 'defaultDetectResolution',
            'extraDefaults', 'costPerRun', 'inputNotes',
            'createdAt', 'updatedAt',
          ],
          properties: {
            name: {
              description: 'Display name in admin, e.g. "Interior Design SDXL Lightning"',
            },
            slug: {
              description: 'URL-friendly identifier, e.g. "sdxl-lightning"',
            },
            replicateId: {
              description: 'Replicate model identifier, e.g. "rocketdigitalai/interior-design-sdxl-lightning"',
            },
            version: {
              props: { placeholder: 'Leave empty for latest version' },
              description: 'Pin to a specific version hash. Empty = latest.',
            },
            category: {
              availableValues: [
                { value: 'controlnet', label: 'ControlNet (edge/depth)' },
                { value: 'img2img', label: 'Image-to-Image' },
                { value: 'inpaint', label: 'Inpainting' },
                { value: 'upscale', label: 'Upscale' },
              ],
              description: 'Type of model — affects which input parameters are sent.',
            },
            defaultPrompt: {
              type: 'textarea',
              props: { rows: 3 },
              description: 'Default prompt used when style has no prompt.',
            },
            defaultNegativePrompt: {
              type: 'textarea',
              props: { rows: 2 },
              description: 'Default negative prompt — what to avoid.',
            },
            defaultAdditionalPrompt: {
              type: 'textarea',
              props: { rows: 2 },
              description: 'Quality booster (a_prompt) appended to every generation.',
            },
            defaultSteps: {
              description: 'Default denoising steps. ControlNet: ~20, SDXL: ~4-8.',
            },
            defaultGuidanceScale: {
              description: 'How closely to follow the prompt. Range: 0.1-30.',
            },
            defaultImageResolution: {
              description: 'Output image resolution in pixels.',
            },
            defaultNumSamples: {
              description: 'How many images to generate per request.',
            },
            defaultEta: {
              description: 'DDIM eta parameter (0 = deterministic).',
            },
            defaultDetectResolution: {
              description: 'Resolution for edge/depth detection preprocessing.',
            },
            extraDefaults: {
              type: 'textarea',
              props: { rows: 4, placeholder: '{"depth_strength": 0.6, "controlnet_conditioning_scale": 0.8}' },
              description: 'JSON — extra model-specific defaults. Merged into input.',
            },
            costPerRun: {
              props: { placeholder: '$0.008' },
              description: 'Approximate cost per generation for reference.',
            },
            inputNotes: {
              type: 'textarea',
              props: { rows: 3 },
              description: 'Notes about this model (accepted inputs, tips, gotchas).',
            },
          },
          sort: { sortBy: 'order', direction: 'asc' },
        },
      },

      // ──── Content Blocks ───────────────────────────────────
      {
        resource: SiteBlock,
        options: {
          navigation: { name: 'Content', icon: 'Edit' },
          listProperties: ['id', 'section', 'title', 'order', 'isVisible'],
          editProperties: ['section', 'title', 'subtitle', 'content', 'image', 'icon', 'buttonText', 'buttonUrl', 'order', 'isVisible', 'config'],
          properties: {
            section: {
              availableValues: [
                { value: 'hero', label: 'Hero Section' },
                { value: 'features', label: 'Features' },
                { value: 'trust', label: 'Trust Cards' },
                { value: 'cta', label: 'Call to Action' },
                { value: 'footer', label: 'Footer' },
                { value: 'custom', label: 'Custom Block' },
              ],
            },
            content: {
              type: 'textarea',
              props: { rows: 6 },
            },
            icon: {
              type: 'textarea',
              props: { rows: 3, placeholder: '<svg>...</svg> or icon class name' },
            },
            config: {
              type: 'textarea',
              props: { rows: 4, placeholder: '{"key": "value"} — extra JSON config' },
            },
          },
          sort: { sortBy: 'order', direction: 'asc' },
        },
      },

      // ──── Settings ─────────────────────────────────────────
      {
        resource: Setting,
        options: {
          navigation: { name: 'System', icon: 'Settings' },
          listProperties: ['id', 'key', 'group', 'isSecret'],
          editProperties: ['key', 'value', 'description', 'group', 'isSecret'],
          showProperties: ['id', 'key', 'value', 'description', 'group', 'isSecret', 'updatedAt'],
          properties: {
            value: {
              type: 'textarea',
              props: { rows: 3 },
            },
            group: {
              availableValues: [
                { value: 'general', label: 'General' },
                { value: 'api', label: 'API Keys' },
                { value: 'branding', label: 'Branding' },
                { value: 'seo', label: 'SEO' },
              ],
            },
          },
        },
      },

      // ──── Generations Log ──────────────────────────────────
      {
        resource: Generation,
        options: {
          navigation: { name: 'Analytics', icon: 'Activity' },
          listProperties: ['id', 'styleName', 'modelName', 'status', 'processingTime', 'createdAt'],
          showProperties: [
            'id', 'styleName', 'modelName', 'prompt', 'negativePrompt',
            'status', 'errorMessage', 'processingTime',
            'fullInput', 'inputImage', 'outputUrl',
            'createdAt', 'userId', 'styleId', 'modelId',
          ],
          filterProperties: ['status', 'styleName', 'modelName', 'createdAt'],
          properties: {
            fullInput: {
              type: 'textarea',
              props: { rows: 8 },
              description: 'Full JSON input sent to Replicate (for debugging).',
            },
          },
          actions: {
            new: { isAccessible: false },
            edit: { isAccessible: false },
            delete: { isAccessible: true },
          },
          sort: { sortBy: 'createdAt', direction: 'desc' },
        },
      },

      // ──── Navigation Menu ──────────────────────────────────
      {
        resource: MenuLink,
        options: {
          navigation: { name: 'Content', icon: 'Edit' },
          listProperties: ['id', 'label', 'url', 'order', 'isVisible'],
          editProperties: ['label', 'url', 'target', 'order', 'isVisible'],
          sort: { sortBy: 'order', direction: 'asc' },
        },
      },
    ],
  });

  return admin;
}

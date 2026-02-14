import AdminJS from 'adminjs';
import * as AdminJSSequelize from '@adminjs/sequelize';
import { sequelize, User, Style, SiteBlock, Setting, Generation, MenuLink } from '../models/index.js';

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
          navigation: { name: 'Content', icon: 'Image' },
          listProperties: ['id', 'name', 'slug', 'isActive', 'order'],
          editProperties: ['name', 'slug', 'prompt', 'negativePrompt', 'description', 'previewImage', 'isActive', 'order'],
          showProperties: ['id', 'name', 'slug', 'prompt', 'negativePrompt', 'description', 'previewImage', 'isActive', 'order', 'createdAt'],
          properties: {
            prompt: {
              type: 'textarea',
              props: { rows: 4 },
            },
            negativePrompt: {
              type: 'textarea',
              props: { rows: 2 },
            },
            description: {
              props: { placeholder: 'Short description for the style card' },
            },
            previewImage: {
              props: { placeholder: 'https://images.unsplash.com/...' },
            },
          },
          sort: { sortBy: 'order', direction: 'asc' },
        },
      },

      // ──── Content Blocks ───────────────────────────────────
      {
        resource: SiteBlock,
        options: {
          navigation: { name: 'Content', icon: 'Image' },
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
          listProperties: ['id', 'styleName', 'status', 'processingTime', 'createdAt'],
          showProperties: ['id', 'styleName', 'prompt', 'status', 'errorMessage', 'processingTime', 'inputImage', 'outputUrl', 'createdAt', 'userId', 'styleId'],
          filterProperties: ['status', 'styleName', 'createdAt'],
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
          navigation: { name: 'Content', icon: 'Image' },
          listProperties: ['id', 'label', 'url', 'order', 'isVisible'],
          editProperties: ['label', 'url', 'target', 'order', 'isVisible'],
          sort: { sortBy: 'order', direction: 'asc' },
        },
      },
    ],
  });

  return admin;
}

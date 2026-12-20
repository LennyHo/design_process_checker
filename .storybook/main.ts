import type { StorybookConfig } from '@storybook/vue3-vite';
import ui from '@nuxt/ui/vite';
import { designSystem } from '../src/design-system';
import remarkGfm from 'remark-gfm';

export default {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.ts'],
  // remark-gfm makes the tables work in the guide page. addon-mcp lets Claude look up components, at localhost:6007/mcp.
  addons: [{ name: '@storybook/addon-docs', options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } } }, '@storybook/addon-mcp', '@storybook/addon-vitest'],
  framework: '@storybook/vue3-vite',
  // Guide pages first, then the components on the live site.
  storySorts: [{ method: 'alphabetical', order: ['Start here', 'Spec check overview', 'Sync status', 'For the Tech Lead', 'Component template', 'GlsCard', 'LaunchCard', 'LoginButton'] }],
  core: { disableTelemetry: true },
  viteFinal: (config) => {
    config.plugins?.push(ui({
      colorMode: false,
      // No "secondary": the design system has no colour for it.
      theme: { colors: ['primary', 'success', 'info', 'warning', 'error'] },
      ui: designSystem,
    }));
    return config;
  },
} satisfies StorybookConfig;

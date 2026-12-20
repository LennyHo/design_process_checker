/// <reference types="vite/client" />
import { setup, type Preview } from '@storybook/vue3-vite';
import ui from '@nuxt/ui/vue-plugin';
import { createMemoryHistory, createRouter } from 'vue-router';
import '../src/main.css';
import '../src/icons';

// The pages without a story need the theme too.
Object.assign(document.documentElement.dataset, { theme: 'rea', device: 'phone' });

setup((app) => {
  app.use(createRouter({ history: createMemoryHistory(), routes: [{ path: '/:path(.*)*', component: { template: '<div />' } }] }));
  app.use(ui);
});

// The component files in src, exactly as written, for the Code tab.
const files = import.meta.glob<string>('../src/*.vue', { query: '?raw', import: 'default', eager: true });

// Says where each part of a component comes from. Read from its import lines, so it is always right.
const partsOf = (name: string): string[] =>
  [...(files[`../src/${name}.vue`] ?? '').matchAll(/^import (\w+) from '(.+\.vue)';/gm)].map(([, part, from]) => {
    if (from.startsWith('@nuxt/ui/')) return `${part}: from Nuxt UI`;
    const inside = partsOf(part);
    return `${part}: our own file, src/${part}.vue${inside.length ? ` (inside it, ${inside.join(', ')})` : ''}`;
  });

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    docs: {
      source: {
        // Three steps: how to use the component, where its parts come from, then its whole file.
        transform: (code: string, { component }: { component?: { __name?: string } }) => {
          const name = component?.__name ?? '';
          const file = files[`../src/${name}.vue`];
          if (!file) return code;
          const parts = partsOf(name);
          return [
            '<!-- STEP 1: How to use it -->',
            code,
            '',
            '<!-- STEP 2: What it is built from',
            ...(parts.length ? parts : ['No Nuxt UI component. Only plain HTML and our own styles.']).map((p) => `     ${p}`),
            '-->',
            '',
            `<!-- STEP 3: The whole file, src/${name}.vue -->`,
            file,
          ].join('\n');
        },
      },
    },
  },
  // The same Theme and Device menus as the React Storybook.
  globalTypes: {
    theme: { toolbar: { title: 'Theme', icon: 'paintbrush', dynamicTitle: true, items: [{ value: 'rea', title: 'REA' }] } },
    device: { toolbar: { title: 'Device', icon: 'mobile', dynamicTitle: true, items: [{ value: 'phone', title: 'Mobile' }, { value: 'desktop', title: 'Desktop' }] } },
  },
  initialGlobals: { theme: 'rea', device: 'phone' },
  decorators: [
    (_story, { globals }) => {
      document.documentElement.setAttribute('data-theme', globals.theme);
      document.documentElement.setAttribute('data-device', globals.device);
      return { template: '<story />' };
    },
  ],
};

export default preview;

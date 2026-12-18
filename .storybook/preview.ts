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

const preview: Preview = {
  tags: ['autodocs'],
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

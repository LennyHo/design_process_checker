import vue from '@vitejs/plugin-vue';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// Story tests: every story must open without errors. Uses the Chrome on this computer, so no other browser is downloaded.
export default defineConfig({
  test: {
    projects: [{
      plugins: [vue(), storybookTest({ configDir: '.storybook', storybookScript: 'npm run storybook' })],
      test: {
        name: 'storybook',
        browser: {
          enabled: true,
          headless: true,
          provider: playwright({ launchOptions: { channel: 'chrome' } }),
          instances: [{ browser: 'chromium' }],
        },
      },
    }],
  },
});

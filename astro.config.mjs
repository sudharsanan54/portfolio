import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://portfolio.sudharsanan.workers.dev',
  // The content policy blocks inline code, so everything ships as files.
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
});

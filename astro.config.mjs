// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://torrez.com.br',
  // Menu/Dialogs CSS (~16 KB) used to be a render-blocking request on every page: now it goes inside the HTML.
  build: { inlineStylesheets: 'always' },
  vite: {
    plugins: [tailwindcss()]
  }
});
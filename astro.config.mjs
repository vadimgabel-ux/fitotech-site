import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import node from '@astrojs/node';

export default defineConfig({
  // Hybrid output: pages stay prerendered (static HTML), only API routes run on Node
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  integrations: [tailwind()],
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'de', 'fr', 'nl'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
});

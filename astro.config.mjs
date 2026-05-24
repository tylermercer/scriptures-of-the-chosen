import cloudflare from "@astrojs/cloudflare";
import sitemap from "@astrojs/sitemap";
import icon from 'astro-icon';
import metaTags from "astro-meta-tags";
import { defineConfig } from 'astro/config';
import remarkEmdash from './src/plugins/remark/emdash.js';
import rawFonts from './src/plugins/vite/rawFonts.js';

// https://astro.build/config
export default defineConfig({
  output: "static",
  adapter: cloudflare({
    imageService: 'compile',
  }),
  site: "https://scripturesofthechosen.tylermercer.net",
  integrations: [sitemap(), icon(), metaTags()],
  markdown: {
    remarkPlugins: [remarkEmdash],
  },
  scopedStyleStrategy: 'class',
  vite: {
    server: {
      hostname: 'sotc.localhost'
    },
    plugins: [rawFonts(['.woff'])],
  }
});
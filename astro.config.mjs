import cloudflare from "@astrojs/cloudflare";
import sitemap from "@astrojs/sitemap";
import icon from 'astro-icon';
import metaTags from "astro-meta-tags";
import { defineConfig } from 'astro/config';
import rawFonts from './src/plugins/vite/rawFonts.js';

// https://astro.build/config
export default defineConfig({
  output: "static",
  adapter: cloudflare({
    imageService: 'compile',
  }),
  site: "https://scripturesofthechosen.tylermercer.net",
  integrations: [sitemap(), icon(), metaTags()],
  scopedStyleStrategy: 'class',
  vite: {
    server: {
      hostname: 'sotc.localhost'
    },
    plugins: [rawFonts(['.woff'])],
  }
});
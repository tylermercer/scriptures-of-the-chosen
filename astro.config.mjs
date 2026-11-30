import cloudflare from "@astrojs/cloudflare";
import sitemap from "@astrojs/sitemap";
import icon from 'astro-icon';
import metaTags from "astro-meta-tags";
import { defineConfig } from 'astro/config';
import { execSync } from 'node:child_process';
import rawFonts from './src/plugins/vite/rawFonts.js';

const getCommitHash = () => {
  if (process.env.COMMIT_HASH) return process.env.COMMIT_HASH;
  try {
    return execSync('git rev-parse HEAD').toString().trim();
  } catch {
    return 'unknown';
  }
};

const commitShortHash = getCommitHash().slice(0, 7);

// https://astro.build/config
export default defineConfig({
  output: "static",
  adapter: cloudflare({
    imageService: 'compile',
  }),
  site: "https://scripturesofthechosen.tylermercer.net",
  integrations: [
    sitemap({
      // Translation fragments are fetched by pages, not visited directly
      filter: (page) => !new URL(page).pathname.startsWith('/fragments/'),
    }),
    icon(),
    metaTags(),
  ],
  scopedStyleStrategy: 'class',
  vite: {
    server: {
      hostname: 'sotc.localhost'
    },
    plugins: [rawFonts(['.woff'])],
    define: {
      'import.meta.env.COMMIT_SHORT_HASH': JSON.stringify(commitShortHash),
    },
  }
});
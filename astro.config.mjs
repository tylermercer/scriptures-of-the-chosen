import cloudflare from "@astrojs/cloudflare";
import sitemap from "@astrojs/sitemap";
import icon from 'astro-icon';
import metaTags from "astro-meta-tags";
import { defineConfig, envField } from 'astro/config';
import { FontaineTransform } from 'fontaine';
import { satteri } from '@astrojs/markdown-satteri';
import { markdownOptions } from './src/markdownOptions.ts';
import { execSync } from 'node:child_process';
import devHostname from './src/integrations/devHostname.ts';
import serviceWorker from './src/integrations/serviceWorker.ts';
import antiLinkrot from './src/integrations/antiLinkrot.ts';
import { isStrictLinkCheckBuild } from './src/utils/buildEnv.ts';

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
    // Prerender static pages in Node rather than workerd, so build-time code can use Node: the
    // Open Graph images (src/pages/og-images/) render with sharp and read their fonts from disk.
    // Server-rendered routes still run in workerd.
    prerenderEnvironment: 'node',
  }),
  site: "https://scripturesofthechosen.tylermercer.net",
  env: {
    schema: {
      // Set by CI when building a pull request's preview deploy (see src/utils/env.ts).
      IS_PR_DEPLOY: envField.boolean({ context: "client", access: "public", default: false }),
      // Set when a coding agent builds the site to check its work.
      CLAUDE_ENV: envField.boolean({ context: "client", access: "public", default: false }),
    },
  },
  integrations: [
    sitemap({
      // Translation fragments are fetched by pages, not visited directly, and the 404 and offline
      // pages are noindex.
      filter: (page) => !['/fragments/', '/404', '/offline'].some((path) => new URL(page).pathname.startsWith(path)),
    }),
    // Fails the build if a page in production's sitemap (fetched from `site`) is now neither in the
    // sitemap nor redirected, so links to it don't break. Must come after sitemap(). CI builds are
    // strict: they fail if production's sitemap can't be read, where local builds only warn.
    antiLinkrot({ strict: isStrictLinkCheckBuild() }),
    icon(),
    metaTags(),
    // Prints the dev server's address as sotc.localhost, so this site's cookies and storage
    // don't mix with other projects'.
    devHostname('sotc'),
    // Builds the service worker (src/service-worker.ts), which keeps pages for offline reading.
    serviceWorker({ src: './src/service-worker.ts' }),
  ],
  scopedStyleStrategy: 'class',
  markdown: {
    // Sätteri, a fast Markdown processor written in Rust. Its options (and any plugins) are in
    // src/markdownOptions.ts.
    processor: satteri(markdownOptions),
  },
  // The site doesn't use Astro sessions. Without this, the Cloudflare adapter adds a SESSION KV
  // binding, which Workers Previews (`wrangler preview`) can't deploy because previews don't
  // inherit production bindings. Remove it if you start using sessions, and give previews their
  // own KV namespace under `previews` in wrangler.jsonc.
  session: false,
  vite: {
    plugins: [
      // Adds size-adjusted local fallbacks ("Inter Variable fallback" etc.) for
      // the Fontsource fonts, so text doesn't shift when the web fonts load.
      // The font stacks in theme.css name these fallbacks explicitly, since
      // Fontaine can't rewrite font stacks held in custom properties.
      FontaineTransform.vite({
        fallbacks: {
          // Fontaine can't tell this is a serif, so it would pick sans fallbacks.
          'EB Garamond Variable': ['Times New Roman', 'Georgia', 'Noto Serif', 'Liberation Serif'],
        },
      }),
    ],
    ssr: {
      // Node modules the build-time Open Graph image rendering uses, left for Node to load.
      external: [
        'astro/container',
        'crypto',
        'fs',
        'path',
        'sharp',
        'esbuild',
      ].flatMap(id => [id, `node:${id}`]),
    },
    define: {
      'import.meta.env.COMMIT_SHORT_HASH': JSON.stringify(commitShortHash),
      // Set by the PR deploy workflow to the preview's own address, so link
      // previews of a PR deploy load images that exist there (production may
      // not have them yet). Empty for production and local builds.
      'import.meta.env.PREVIEW_ORIGIN': JSON.stringify(process.env.PREVIEW_ORIGIN ?? ''),
    },
  }
});
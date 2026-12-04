import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { getFileSystemBufferCache } from '../../../../lib/cache/BufferCache';
import OgImageRenderer from '../../../../lib/og-image/OgImageRenderer';
import { OG_IMAGE_DIMENSIONS } from '@utils/ogImagePath';
import { SITE_NAME } from '../../../site';
import OgImage from './OgImage.astro';
// The template's source goes into each image's cache key, so editing it renders the images again.
import templateSource from './OgImage.astro?raw';

// Satori reads .woff, .ttf and .otf, but not the .woff2 the site loads, so the images use
// Fontsource's static files, read from node_modules when the images are rendered at build time.
const require = createRequire(import.meta.url);
const font = (pkg: string, file: string) => readFileSync(require.resolve(`@fontsource/${pkg}/files/${file}`));

/**
 * The site's dark theme colors (src/styles/theme.css), by the custom properties they stand for.
 * Images can't follow the reader's theme, so they use the site's original, dark one.
 */
export const OG_IMAGE_COLORS = {
  gray950: '#1a1a1a',
  gray800: '#383838',
  gray300: '#a3a3a3',
  gray100: '#e3e3e3',
  primary400: '#21ded4',
};

/**
 * Renders the Open Graph images with OgImage.astro, caching each in assets-cache/og-images (which CI
 * keeps between builds and prunes) until its text, the template, the site's name or its colors
 * change.
 */
const renderer = new OgImageRenderer(getFileSystemBufferCache('og-images', './assets-cache/'), {
  component: OgImage,
  keySlug: 'og',
  dimensions: OG_IMAGE_DIMENSIONS,
  fonts: [
    { name: 'EB Garamond', data: font('eb-garamond', 'eb-garamond-latin-400-normal.woff'), weight: 400, style: 'normal' },
    { name: 'Inter', data: font('inter', 'inter-latin-400-normal.woff'), weight: 400, style: 'normal' },
    { name: 'Inter', data: font('inter', 'inter-latin-400-italic.woff'), weight: 400, style: 'italic' },
  ],
  images: {},
});

/** The PNG response for one page's image. */
export function renderOgImage({ title, description }: { title: string; description: string }) {
  return renderer.renderOgImage({
    options: {
      props: { title, description, siteName: SITE_NAME, colors: OG_IMAGE_COLORS, templateSource },
    },
  });
}

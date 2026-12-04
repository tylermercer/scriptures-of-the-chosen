import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
  },
  resolve: {
    alias: {
      '@utils': new URL('./src/utils', import.meta.url).pathname,
      // Astro's virtual modules don't exist outside Astro; these stand in for them.
      'astro:env/client': new URL('./tests/mocks/astro-env-client.ts', import.meta.url).pathname,
    },
  },
});

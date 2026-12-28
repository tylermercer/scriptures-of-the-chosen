import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
  },
  resolve: {
    alias: {
      '@utils': new URL('./src/utils', import.meta.url).pathname,
      // Varlock's `ENV` is filled in by its Astro integration, which tests don't run; this stands
      // in for it, so tests don't depend on anyone's .env files.
      'varlock/env': new URL('./tests/mocks/varlock-env.ts', import.meta.url).pathname,
    },
  },
});

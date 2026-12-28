// Stands in for Varlock's `varlock/env` module in Vitest (see vitest.config.ts), with the defaults
// from .env.schema. Tests that need other values can mock it with
// `vi.mock('varlock/env', () => ({ ENV: { ... } }))`.
export const ENV = {
  IS_PR_DEPLOY: false,
  CLAUDE_ENV: false,
} as const;

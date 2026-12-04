/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

interface ImportMetaEnv {
    /** Short hash of the commit the site was built from. */
    readonly COMMIT_SHORT_HASH: string;
}

// `Env` is generated from wrangler.jsonc and example.dev.vars by `pnpm types`
// (worker-configuration.d.ts). It's generated without the Workers runtime types,
// whose globals clash with the DOM's, so this declares the one runtime module the
// site imports.
declare module "cloudflare:workers" {
    export const env: Env;
}

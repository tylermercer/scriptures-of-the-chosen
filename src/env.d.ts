/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

interface ImportMetaEnv {
    /** Short hash of the commit the site was built from. */
    readonly COMMIT_SHORT_HASH: string;
}

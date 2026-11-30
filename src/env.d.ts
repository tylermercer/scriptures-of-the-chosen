/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

interface ImportMetaEnv {
    /** Short hash of the commit the site was built from. */
    readonly COMMIT_SHORT_HASH: string;
}

interface Env {
    SENDGRID_API_KEY: string;
    SENDGRID_LIST_ID: string;
    SENDGRID_WELCOME_TEMPLATE_ID: string;
    SENDGRID_UNSUBSCRIBE_GROUP_ID: `${number}`;
    TURNSTILE_SECRET_KEY: string;
}

declare module "cloudflare:workers" {
    export const env: Env;
}

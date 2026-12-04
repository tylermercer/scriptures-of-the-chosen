# Agent Instructions

## Secrets

- **Don't read env files**: `.env*` and `.dev.vars` hold secrets, and `.claude/settings.json` denies reading them. To find out which variables exist, read the code that uses them, not the files.

## Codebase Overview & Directories

- **`lib/`**: **git submodule** of utilities shared with other sites (file system caches, Vite and Sass plugins, small helpers). It follows `main`; update it with `git submodule update --remote lib`.

## Known Gotchas

- **Astro sessions are off** (`session: false` in `astro.config.mjs`), because the Cloudflare adapter's `SESSION` KV binding stops Workers Previews from deploying. To use sessions, turn them back on and give previews their own KV namespace under `previews` in `wrangler.jsonc`.

## Verifying Work

Before finishing a change, run:

1. `pnpm check`: generates the Worker types (`pnpm types`) and type checks the project with `astro check`.
2. `pnpm test`: the unit tests.
3. `pnpm build`: then look at the built HTML in `dist/` for pages the change affects.

Secrets the Worker reads are listed, with placeholder values, in `example.dev.vars`; add new ones there, since `pnpm types` generates the `Env` type from it.

## Astroflare

This site was made from the [Astroflare](https://github.com/tylermercer/astro-cloudflare-starter) template. `astroflare.json` records which of the template's upgrade recipes the site has.

- **To bring in features added to Astroflare since:** follow `upgrades/README.md` in the template repo.
- **To remove a feature that came from Astroflare:** follow "Removing a feature" in that same file, and mark the feature's recipe `declined` in `astroflare.json` so a later upgrade doesn't add it back.

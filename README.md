# Scriptures of The Chosen

An unofficial companion resource for the mega-hit show _The Chosen_, allowing you to easily view the scripture passages referenced in the show.

## Development

`pnpm dev` prints an address like `http://sotc.localhost:4321/` as well as `localhost`. Browsers send any `*.localhost` name to your machine, and keep each name's cookies and storage separate, so this site's don't mix with those of other projects you run on the same port.

## Offline reading

A service worker (`src/service-worker.ts`) keeps every page a reader opens, so it still opens without a connection, and shows an offline page listing those pages when a page isn't saved. It's off in `pnpm dev`.

/**
 * Takes the screenshots listed in public/manifest.json, which Chrome and Edge show in their
 * install dialog, from a running copy of the site, as it looks installed (dark theme).
 *
 *   pnpm build && pnpm astro preview --port 4324   # in one terminal
 *   pnpm screenshots                               # in another
 *
 * BASE_URL picks another server (default http://localhost:4324). CHROMIUM_PATH points at a
 * Chromium other than Playwright's own. If you change the pages or sizes, update the manifest.
 */
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:4324';
const OUT_DIR = 'public/screenshots';

const shots = [
	// Narrow: phones. 390×844 CSS pixels at 2×, as on a recent iPhone or a mid-size Android.
	{ file: 'home.png', path: '/', viewport: { width: 390, height: 844 }, scale: 2 },
	{ file: 'episode.png', path: '/s1/e1', viewport: { width: 390, height: 844 }, scale: 2 },
	// Wide: desktop.
	{ file: 'episode-wide.png', path: '/s1/e1', viewport: { width: 1280, height: 800 }, scale: 1 },
];

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
await mkdir(OUT_DIR, { recursive: true });

for (const shot of shots) {
	const page = await browser.newPage({
		viewport: shot.viewport,
		deviceScaleFactor: shot.scale,
		colorScheme: 'dark',
	});
	// Look like the installed app: Base.astro treats navigator.standalone (as iOS sets it) like
	// an installed display mode, which Playwright can't emulate.
	await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }));
	await page.goto(BASE_URL + shot.path, { waitUntil: 'networkidle' });
	await page.evaluate(() => document.fonts.ready);
	await page.screenshot({ path: `${OUT_DIR}/${shot.file}` });
	console.log(`${OUT_DIR}/${shot.file}`);
	await page.close();
}

await browser.close();

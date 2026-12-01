import { test, expect, devices, type Page } from '@playwright/test';

// The browser's install prompt can't be summoned in a test, so fire a stand-in for the
// beforeinstallprompt event that Chrome would send, and count calls to its prompt().
async function offerInstallPrompt(page: Page, outcome: 'accepted' | 'dismissed' = 'dismissed') {
  await page.evaluate((outcome) => {
    const event = new Event('beforeinstallprompt', { cancelable: true }) as Event & Record<string, unknown>;
    (window as any).__promptCalls = 0;
    event.prompt = () => { (window as any).__promptCalls++; return Promise.resolve(); };
    event.userChoice = Promise.resolve({ outcome });
    window.dispatchEvent(event);
  }, outcome);
}

// A new visit is a new browser session: sessionStorage goes, localStorage stays.
async function newVisit(page: Page, path = '/about') {
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(path);
}

const banner = (page: Page) => page.locator('#install-banner');
const footerInstall = (page: Page) => page.locator('#footer-install');

test.describe('Install banner', () => {
  test('waits for a second visit, then offers the browser prompt', async ({ page }) => {
    await page.goto('/about');
    await offerInstallPrompt(page);
    await expect(banner(page)).toBeHidden();
    // The footer link offers installing from the first visit.
    await expect(footerInstall(page)).toBeVisible();

    // Another page in the same visit still isn't a second visit.
    await page.goto('/');
    await offerInstallPrompt(page);
    await expect(banner(page)).toBeHidden();

    await newVisit(page);
    await expect(banner(page)).toBeHidden(); // nothing to offer until the browser says so
    await offerInstallPrompt(page);
    await expect(banner(page)).toBeVisible();
    await expect(banner(page).getByRole('button', { name: 'Install' })).toBeVisible();
    await expect(banner(page).getByText('Add to Home Screen')).toBeHidden();

    await banner(page).getByRole('button', { name: 'Install' }).click();
    await expect.poll(() => page.evaluate(() => (window as any).__promptCalls)).toBe(1);
    await expect(banner(page)).toBeHidden();

    // Dismissed the browser's prompt: not back for the rest of this visit…
    await page.goto('/');
    await offerInstallPrompt(page);
    await expect(banner(page)).toBeHidden();

    // …but back on the next one.
    await newVisit(page);
    await offerInstallPrompt(page);
    await expect(banner(page)).toBeVisible();
  });

  test('× hides it for the visit, "Don\'t show again" for good', async ({ page }) => {
    await page.goto('/about');
    await newVisit(page);
    await offerInstallPrompt(page);
    await banner(page).getByRole('button', { name: 'Close for now' }).click();
    await expect(banner(page)).toBeHidden();

    await page.goto('/');
    await offerInstallPrompt(page);
    await expect(banner(page)).toBeHidden();

    await newVisit(page);
    await offerInstallPrompt(page);
    await expect(banner(page)).toBeVisible();
    await banner(page).getByRole('button', { name: "Don't show again" }).click();
    await expect(banner(page)).toBeHidden();

    await newVisit(page);
    await offerInstallPrompt(page);
    await expect(banner(page)).toBeHidden();

    // The footer link is still there, and opens the prompt.
    await footerInstall(page).getByRole('button', { name: 'Install the app' }).click();
    await expect.poll(() => page.evaluate(() => (window as any).__promptCalls)).toBe(1);
  });

  test('is gone once the app is installed', async ({ page }) => {
    await page.goto('/about');
    await newVisit(page);
    await offerInstallPrompt(page);
    await expect(banner(page)).toBeVisible();
    await page.evaluate(() => window.dispatchEvent(new Event('appinstalled')));
    await expect(banner(page)).toBeHidden();
    await expect(footerInstall(page)).toBeHidden();
  });
});

test.describe('Install banner on iPhone', () => {
  // The iPhone's user agent, size and touch, in the project's Chromium.
  const { defaultBrowserType: _, ...iPhone } = devices['iPhone 13'];
  test.use(iPhone);

  test('shows the Add to Home Screen steps instead of an Install button', async ({ page }) => {
    await page.goto('/about');
    await expect(banner(page)).toBeHidden();

    await newVisit(page);
    await expect(banner(page)).toBeVisible();
    await expect(banner(page)).toContainText('Add to Home Screen');
    await expect(banner(page).getByRole('button', { name: 'Install', exact: true })).toBeHidden();

    const footerButton = footerInstall(page).getByRole('button', { name: 'Install the app' });
    await expect(footerButton).toHaveAttribute('aria-expanded', 'false');
    await footerButton.click();
    await expect(footerButton).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#footer-install-ios')).toBeVisible();
  });
});

test.describe('Installed app', () => {
  test.beforeEach(async ({ page }) => {
    // How iOS marks the installed app; Base.astro checks it alongside display-mode.
    await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }));
  });

  test('never offers installing', async ({ page }) => {
    await page.goto('/about');
    await newVisit(page);
    await offerInstallPrompt(page);
    await expect(banner(page)).toBeHidden();
    await expect(footerInstall(page)).toBeHidden();
  });

  test('opens the homepage straight onto the seasons', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/installed-app/);
    // Still there for screen readers, but not on screen.
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Scriptures of The Chosen');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('position', 'absolute');
    await expect(page.getByRole('link', { name: 'Explore by Episode' })).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Seasons' })).toBeVisible();
  });

  test('keeps the homepage intro in a browser tab', async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveClass(/installed-app/);
    await expect(page.getByRole('link', { name: 'Explore by Episode' })).toBeVisible();
    await page.close();
  });
});

import { test, expect } from '@playwright/test';

test.describe('Changelog Page', () => {
  test('should display the changelog page and content', async ({ page }) => {
    await page.goto('/changelog');

    const heading = page.locator('h1');
    await expect(heading).toHaveText('Changelog');

    await expect(page).toHaveTitle(/Changelog \| Scriptures of The Chosen/);

    const mainContent = page.locator('main');
    await expect(mainContent).toContainText('Framework Upgrade');
  });

  test('should navigate to changelog from footer link', async ({ page }) => {
    await page.goto('/');

    const footerLink = page.locator('footer a[href="/changelog"]');
    await expect(footerLink).toBeVisible();
    await footerLink.click();

    await expect(page).toHaveURL(/\/changelog\/?$/);
    await expect(page.locator('h1')).toHaveText('Changelog');
  });
});

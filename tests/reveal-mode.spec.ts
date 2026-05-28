import { test, expect } from '@playwright/test';

test.describe('Reveal-at-time mode', () => {
  test.beforeEach(async ({ page }) => {
    // We'll use Season 1 Episode 1 for testing
    await page.goto('/s1/e1');
  });

  test('should enter and exit reveal mode', async ({ page }) => {
    const startBtn = page.locator('#start-reveal-mode');
    await expect(startBtn).toContainText('Reveal at time');

    // Enter Reveal Mode
    await startBtn.click();

    const dialog = page.locator('#instructions-dialog');
    await expect(dialog).toBeVisible();

    // Check if references are blurred
    const firstReference = page.locator('.reference-item').first();
    await expect(firstReference).toHaveClass(/is-blurred/);

    // Close instructions - using the "Begin Reveal Mode" button instead of the X to be sure
    await page.locator('#play-reveal').click();
    await expect(dialog).not.toBeVisible();

    // Reset/Exit Reveal Mode - it should now show "Reset"
    await expect(startBtn).toContainText('Reset');
    await startBtn.click();

    await expect(firstReference).not.toHaveClass(/is-blurred/);
    await expect(page.locator('#controls-bar')).toBeHidden();
  });
});

test.describe('Reveal-at-time mode with Clock', () => {
  test.beforeEach(async ({ page }) => {
    // Install clock before navigation to ensure it's active from the start
    await page.clock.install();
  });

  test('should reveal references as time passes', async ({ page }) => {
    await page.goto('/s1/e1');

    await page.locator('#start-reveal-mode').click();
    await page.locator('#play-reveal').click();

    const controlsBar = page.locator('#controls-bar');
    await expect(controlsBar).toBeVisible();

    const timerDisplay = page.locator('#timer-display');
    await expect(timerDisplay).toHaveText('00:00');

    // Isaiah 43:1 is at 01:46 (106 seconds)
    const isaiahRef = page.locator('.reference-item', { hasText: 'Isaiah 43:1' }).first();
    await expect(isaiahRef).toHaveClass(/is-blurred/);

    // Advance to 105 seconds (just before reveal)
    await page.clock.runFor(105000);
    await expect(timerDisplay).toHaveText('01:45');
    await expect(isaiahRef).toHaveClass(/is-blurred/);

    // Check countdown overlay
    const overlay = isaiahRef.locator('.reveal-overlay');
    await expect(overlay).toBeVisible();
    await expect(overlay).toContainText('Coming up in 00:01');

    // Advance to 106 seconds
    await page.clock.runFor(1000);
    await expect(timerDisplay).toHaveText('01:46');
    await expect(isaiahRef).not.toHaveClass(/is-blurred/);
    await expect(isaiahRef).toHaveClass(/is-depicted/);
    await expect(overlay).toBeHidden();

    // Isaiah 43:1 ends at 02:08 (128 seconds)
    await page.clock.runFor(22000); // to 128s
    await expect(timerDisplay).toHaveText('02:08');
    await expect(isaiahRef).toHaveClass(/is-depicted/);

    await page.clock.runFor(1000); // to 129s
    await expect(isaiahRef).not.toHaveClass(/is-depicted/);
    await expect(isaiahRef).not.toHaveClass(/is-blurred/);
  });

  test('should pause and resume timer', async ({ page }) => {
    await page.goto('/s1/e1');

    await page.locator('#start-reveal-mode').click();
    await page.locator('#play-reveal').click();

    await page.clock.runFor(5000);
    await expect(page.locator('#timer-display')).toHaveText('00:05');

    const pauseBtn = page.locator('#pause-resume');
    await pauseBtn.click();
    await expect(pauseBtn).toContainText('Resume');

    await page.clock.runFor(5000);
    await expect(page.locator('#timer-display')).toHaveText('00:05'); // Should not have changed

    await pauseBtn.click();
    await expect(pauseBtn).toContainText('Pause');
    await page.clock.runFor(1000);
    await expect(page.locator('#timer-display')).toHaveText('00:06');
  });

  test('should persist state across reload', async ({ page }) => {
    await page.goto('/s1/e1');

    await page.locator('#start-reveal-mode').click();
    await page.locator('#play-reveal').click();
    await page.clock.runFor(10000); // 10 seconds

    await expect(page.locator('#timer-display')).toHaveText('00:10');

    // Reload page
    await page.reload();
    // Re-install clock after reload as it's a new page context
    await page.clock.install();

    await expect(page.locator('#controls-bar')).toBeVisible();
    await expect(page.locator('#timer-display')).toHaveText('00:10');

    // Resume timer after reload
    await page.clock.runFor(1000);
    await expect(page.locator('#timer-display')).toHaveText('00:11');
  });

  test('should respect settings', async ({ page }) => {
    await page.goto('/s1/e1');

    await page.locator('#start-reveal-mode').click();
    await page.locator('#play-reveal').click();

    // Open options
    await page.locator('#open-options').click();
    const optionsDialog = page.locator('#options-dialog');
    await expect(optionsDialog).toBeVisible();

    // Toggle countdown off
    const countdownToggle = page.locator('#show-countdown-toggle');
    await countdownToggle.uncheck();
    await page.locator('#close-options').click();

    // Advance to just before reveal of Isaiah 43:1 (01:46)
    await page.clock.runFor(105000);
    const isaiahRef = page.locator('.reference-item', { hasText: 'Isaiah 43:1' }).first();
    const overlay = isaiahRef.locator('.reveal-overlay');
    await expect(overlay).toBeHidden(); // Should be hidden because toggle is off
  });

  test('should vibrate on reveal when enabled', async ({ page }) => {
    // Mock navigator.vibrate BEFORE goto
    await page.addInitScript(() => {
      (window as any).vibrateCalls = [];
      (navigator as any).vibrate = (pattern: number) => {
        (window as any).vibrateCalls.push(pattern);
        return true;
      };
    });

    await page.goto('/s1/e1');

    await page.locator('#start-reveal-mode').click();
    await page.locator('#play-reveal').click();

    // Check vibration enabled by default
    await page.locator('#open-options').click();
    await expect(page.locator('#vibrate-toggle')).toBeChecked();
    await page.locator('#close-options').click();

    // Advance to reveal of Isaiah 43:1 (01:46)
    await page.clock.runFor(106000);

    const vibrateCalls = await page.evaluate(() => (window as any).vibrateCalls);
    expect(vibrateCalls).toContain(200);
  });

  test('should not vibrate when disabled', async ({ page }) => {
    // Mock navigator.vibrate BEFORE goto
    await page.addInitScript(() => {
      (window as any).vibrateCalls = [];
      (navigator as any).vibrate = (pattern: number) => {
        (window as any).vibrateCalls.push(pattern);
        return true;
      };
    });

    await page.goto('/s1/e1');

    await page.locator('#start-reveal-mode').click();
    await page.locator('#play-reveal').click();

    // Disable vibration
    await page.locator('#open-options').click();
    await page.locator('#vibrate-toggle').uncheck();
    await page.locator('#close-options').click();

    // Advance to reveal of Isaiah 43:1 (01:46)
    await page.clock.runFor(106000);

    const vibrateCalls = await page.evaluate(() => (window as any).vibrateCalls);
    expect(vibrateCalls).not.toContain(200);
  });
});

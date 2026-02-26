import { test, expect } from '@playwright/test';

test('Lean performance test page measurement', async ({ page }) => {
  // Navigate directly to the performance test route
  await page.goto('/performancetest');

  const button = page.locator('button.start-button');
  await button.click();
  await expect(button).toHaveText(/Testing\.\.\./);

  // wait for result heading rather than fixed timeout
  await page.waitForSelector('text=✓ Test Complete', { timeout: 10000 });

  const duration = await page.evaluate(() => {
    const m = performance.getEntriesByName('test-duration')[0] as PerformanceMeasure;
    return m?.duration;
  });

  expect(duration).toBeGreaterThan(4900);
  expect(duration).toBeLessThan(6000);

  // verify start button is visible again
  await expect(page.getByRole('button', { name: 'Start Performance Test' })).toBeEnabled();
});

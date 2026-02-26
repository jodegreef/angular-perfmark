import { test, expect } from '@playwright/test';

test('Performance test page should measure API call duration', async ({ page }) => {
  // Navigate to the performance test page
  await page.goto('/performancetest');

  // Get the button element by class (text changes so role+name locator becomes unreliable)
  const button = page.locator('button.start-button');
  await expect(button).toBeVisible();

  // Click the Start Performance Test button
  await button.click();

  // After clicking the same element may change text; ensure it shows testing state
  await expect(button).toHaveText(/Testing\.\.\./);

  // Wait for the test to complete (5 seconds + some buffer)
  await page.waitForTimeout(6000);

  // Re-query the "Start Performance Test" button, since another "Run Another Test" button appears
  const startButtonAfter = page.getByRole('button', { name: 'Start Performance Test' });
  await expect(startButtonAfter).toBeVisible();
  await expect(startButtonAfter).toBeEnabled();

  // Get the performance data from the page
  const performanceData = await page.evaluate(() => {
    const measurements = performance.getEntriesByName('test-duration');
    if (measurements.length > 0) {
      const measurement = measurements[0];
      return {
        duration: measurement.duration,
        startTime: measurement.startTime,
      };
    }
    return null;
  });

  // Verify we got performance data
  expect(performanceData).not.toBeNull();
  expect(performanceData?.duration).toBeGreaterThan(4900); // Should be around 5000ms
  expect(performanceData?.duration).toBeLessThan(6000);

  // Verify the results are displayed
  const testCompleteHeading = page.getByRole('heading', { name: '✓ Test Complete' });
  await expect(testCompleteHeading).toBeVisible();

  // Verify the original start button is re-enabled and shows the text again
  await expect(startButtonAfter).toContainText('Start Performance Test');
  await expect(startButtonAfter).toBeEnabled();

  // Verify duration is displayed (approximately 5 seconds)
  const performanceResults = await page.evaluate(() => {
    const durationElement = document.querySelector('.results');
    return durationElement?.textContent;
  });

  expect(performanceResults).toContain('Duration:');
  expect(performanceResults).toContain('ms');
});

import { expect, test } from '@playwright/test';

test.describe('Starter – Navigation', () => {
  test('homepage loads with correct title', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Astro v7 Starter/);
    await expect(page.locator('h1')).toContainText('Astro v7 Starter');
  });

  test('navbar links work', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Main navigation').getByRole('link', { name: 'Contact' }).click();
    await expect(page).toHaveURL(/\/contact/);
    await expect(page.locator('h1')).toContainText('Contact');
  });

  test('navbar fits a 320px screen without squashing the theme icon', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    for (const path of ['/', '/de/']) {
      await page.goto(path);
      const icon = await page.locator('.theme-toggle svg').boundingBox();
      expect(icon?.width, path).toBe(20);
      const toggle = await page.locator('.theme-toggle').boundingBox();
      expect((toggle?.x ?? 0) + (toggle?.width ?? 0), path).toBeLessThanOrEqual(320 - 24);
    }
  });
});

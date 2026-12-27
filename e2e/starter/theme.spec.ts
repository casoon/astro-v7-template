import { expect, test } from '@playwright/test';
import { themeToggle } from '../shared/theme';

test.describe('Starter – Theme Toggle', () => {
  test('theme toggle button is visible', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('button', { name: /switch to/i })).toBeVisible();
  });

  test('clicking toggle switches dark class', async ({ page }) => {
    await page.goto('/');
    const html = page.locator('html');
    const toggle = await themeToggle(page);

    const hadDark = await html.evaluate((el) => el.classList.contains('dark'));
    await toggle.click();

    if (hadDark) await expect(html).not.toHaveClass(/\bdark\b/);
    else await expect(html).toHaveClass(/\bdark\b/);
  });

  test('native controls follow the toggle, not the system setting', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).toHaveCSS('color-scheme', 'light');
    await (await themeToggle(page)).click();
    await expect(html).toHaveCSS('color-scheme', 'dark');
  });
});

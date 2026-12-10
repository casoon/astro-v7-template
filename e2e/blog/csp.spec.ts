import { expect, test } from '@playwright/test';
import { cspTests, trackViolations, violations } from '../shared/csp';
import { themeToggle } from '../shared/theme';

test.describe('Blog – Content Security Policy', () => {
  cspTests([
    '/',
    '/de/',
    '/blog/welcome/',
    '/blog/tailwind-v4/',
    '/de/blog/welcome/',
    '/does-not-exist/',
  ]);

  test('theme toggle runs without CSP violations', async ({ page }) => {
    await trackViolations(page);
    await page.goto('/blog/welcome/');
    await (await themeToggle(page)).click();
    await page.waitForTimeout(300);
    expect(await violations(page)).toEqual([]);
  });
});

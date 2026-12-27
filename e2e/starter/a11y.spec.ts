import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Starter – Accessibility (WCAG 2.2 AA)', () => {
  test('homepage has no a11y violations', async ({ page }) => {
    await page.goto('/');
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });

  test('contact page has no a11y violations', async ({ page }) => {
    await page.goto('/contact/');
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });

  test('German homepage has no a11y violations', async ({ page }) => {
    await page.goto('/de/');
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });

  test('German contact page has no a11y violations', async ({ page }) => {
    await page.goto('/de/contact/');
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`form messages are readable in ${colorScheme} mode`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto('/contact/');
      for (const [email, role] of [
        ['ada@example', 'alert'],
        ['ada@example.com', 'status'],
      ] as const) {
        await page.getByLabel('Name').fill('Ada');
        await page.getByLabel('Email').fill(email);
        await page.getByLabel('Subject').fill('Hello');
        await page.getByLabel('Message').fill('Test');
        await page.getByRole('button', { name: 'Send' }).click();
        await expect(page.getByRole(role)).toBeVisible();
        const results = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
        expect(results.violations, role).toEqual([]);
      }
    });
  }

  test('404 page button is readable in dark mode', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/does-not-exist/');
    const results = await new AxeBuilder({ page })
      .include('main a')
      .withRules(['color-contrast'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});

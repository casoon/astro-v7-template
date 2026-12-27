import { expect, test } from '@playwright/test';

test.describe('Blog – Navigation', () => {
  test('homepage loads with correct title', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Astro v7 Blog/);
    await expect(page.locator('h1')).toContainText('Astro v7 Blog');
  });

  test('blog post links are visible', async ({ page }) => {
    await page.goto('/');
    const postLinks = page.locator('a[href*="/blog/"]');
    expect(await postLinks.count()).toBeGreaterThan(0);
  });

  test('clicking a post navigates to the post page', async ({ page }) => {
    await page.goto('/');
    const firstPost = page.locator('a[href*="/blog/"]').first();
    const href = await firstPost.getAttribute('href');
    await firstPost.click();
    await expect(page).toHaveURL(new RegExp(href ?? ''));
    await expect(page.locator('article')).toBeVisible();
  });

  test('blog post has back link', async ({ page }) => {
    await page.goto('/blog/welcome/');
    await expect(page.getByRole('link', { name: /back|overview/i })).toBeVisible();
  });

  test('reading progress bar is visible while scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 500 });
    await page.goto('/blog/welcome/');
    const bar = page.getByRole('progressbar');
    await expect(page.locator('astro-island').filter({ has: bar })).not.toHaveAttribute('ssr');
    await page.evaluate(() => window.scrollTo({ top: 99999, behavior: 'instant' }));
    await expect(bar).toHaveAttribute('aria-valuenow', '100');
    await expect(bar).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  });

  test('home pages link the RSS feed of their language', async ({ page }) => {
    for (const [path, feed] of [
      ['/', '/rss.xml'],
      ['/de/', '/de/rss.xml'],
    ]) {
      await page.goto(path);
      await expect(page.locator('footer a')).toHaveAttribute('href', feed);
    }
  });
});

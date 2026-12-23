import { expect, test } from '@playwright/test';

test.describe('Starter - built output smoke', () => {
  for (const path of ['/', '/de/', '/contact/', '/robots.txt', '/sitemap.xml']) {
    test(`${path} returns 200`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
    });
  }

  test('each response carries exactly one cache policy', async ({ page, request }) => {
    await page.goto('/');
    const stylesheet = await page.locator('link[rel="stylesheet"]').first().getAttribute('href');
    for (const [path, expected] of [
      ['/', 'no-cache, s-maxage=3600'],
      [stylesheet ?? '', 'public, max-age=31536000, immutable'],
      ['/og/home.png', 'public, max-age=86400'],
      ['/favicon.svg', 'public, max-age=86400'],
      ['/sitemap.xml', 'public, max-age=3600, s-maxage=7200'],
    ]) {
      const response = await request.get(path);
      expect(response.headers()['cache-control'], path).toBe(expected);
    }
  });
});

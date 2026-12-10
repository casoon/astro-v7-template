import { expect, type Page } from '@playwright/test';

/**
 * The theme toggle is a `client:load` island: its button is server-rendered and visible
 * before Svelte attaches the click handler, and the component loads after the `load`
 * event. Astro removes the island's `ssr` attribute once it has hydrated, so wait for that
 * before clicking — a click on the bare SSR button does nothing.
 */
export async function themeToggle(page: Page) {
  const island = page.locator('astro-island').filter({ has: page.locator('.theme-toggle') });
  await expect(island).not.toHaveAttribute('ssr');
  return island.getByRole('button', { name: /switch to/i });
}

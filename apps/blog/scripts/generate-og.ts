/**
 * Generate OG images for the home pages and every published post.
 * Run with: pnpm generate:og
 */

import { writeOgImages } from '@astro-v7/shared/utils/og';
import { getPublishedPosts } from '../src/utils/blog-rss.js';

await writeOgImages(new URL('..', import.meta.url), 'Astro v7 Blog', [
  {
    file: 'home.png',
    title: 'Astro v7 Blog',
    description: 'A lean blog template with MDX, Content Collections and RSS feed.',
  },
  {
    file: 'de/home.png',
    title: 'Astro v7 Blog',
    description: 'Ein schlankes Blog-Template mit MDX, Content Collections und RSS-Feed.',
  },
  // /blog/<slug>/ → blog/<slug>.png, /de/blog/<slug>/ → de/blog/<slug>.png
  ...getPublishedPosts().map(({ data, url }) => ({
    file: `${url.slice(1, -1)}.png`,
    title: data.title,
    description: data.description,
  })),
]);

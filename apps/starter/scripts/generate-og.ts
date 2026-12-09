/**
 * Generate OG images for all static pages.
 * Run with: pnpm generate:og
 */

import { writeOgImages } from '@astro-v7/shared/utils/og';

await writeOgImages(new URL('..', import.meta.url), 'Astro v7 Starter', [
  {
    file: 'home.png',
    title: 'Astro v7 Starter',
    description: 'A minimal, production-ready template with Astro v7, Tailwind v4 and Svelte 5.',
  },
  {
    file: 'contact.png',
    title: 'Contact',
    description: 'Contact form with Astro Actions and Zod validation.',
  },
  {
    file: 'de/home.png',
    title: 'Astro v7 Starter',
    description:
      'Ein minimales, produktionsreifes Template mit Astro v7, Tailwind v4 und Svelte 5.',
  },
  {
    file: 'de/contact.png',
    title: 'Kontakt',
    description: 'Beispiel-Kontaktformular mit Astro Actions und serverseitiger Zod-Validierung.',
  },
]);

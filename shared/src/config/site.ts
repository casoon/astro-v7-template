/**
 * Organization profile used for JSON-LD (Organization, WebPage, BlogPosting publisher).
 *
 * DEMO DATA — replace every value before going live. The placeholders are chosen so they
 * can't be mistaken for real contact data: example.com is reserved for documentation
 * (RFC 2606) and 555-01xx numbers are reserved for fictional use.
 */
export const siteProfile = {
  email: 'hello@example.com',
  telephone: '+1-555-0100',
  address: {
    streetAddress: '123 Example Street',
    addressLocality: 'Example City',
    postalCode: '00000',
    addressCountry: 'US',
  },
  sameAs: ['https://github.com/casoon/astro-v7-template'],
  /** Served from each app's `public/` folder. */
  logoPath: '/logo.svg',
  /** First publication of the site — used as WebPage `datePublished`. */
  launchDate: '2026-02-23',
  /** IANA zone of the publisher; JSON-LD date-only values become midnight here. */
  timeZone: 'UTC',
};

/**
 * Open Graph image design (`writeOgImages()`). Satori takes CSS colours and gradients but
 * not the oklch tokens of theme.css, so the brand colours are repeated here in hex —
 * change them together with `--color-accent`. Text needs ≥ 4.5:1 against the background.
 */
export interface OgDesign {
  /** CSS background: a colour or a linear-gradient(). */
  background: string;
  text: string;
  /** Description and tagline. */
  muted: string;
  /** Line above the footer. */
  border: string;
  /** Shown bottom right; empty for none. */
  tagline?: string;
}

export const ogDesign: OgDesign = {
  background: 'linear-gradient(135deg, #062f42 0%, #0b6e99 100%)',
  text: '#ffffff',
  muted: '#d3e7f1',
  border: 'rgba(255, 255, 255, 0.2)',
  tagline: 'Built with Astro v7',
};

/** Fictional credits demonstrate humans.txt without publishing personal contact data. */
export const siteCredits = {
  team: [{ name: 'Example Template Team (demo)', role: 'Design and development' }],
  thanks: ['Astro, Svelte and the open-source community'],
  technology: ['Astro', 'TypeScript', 'Svelte', 'Tailwind CSS', 'Cloudflare Workers'],
  note: 'Demo credits — replace these with your own team before publishing.',
};

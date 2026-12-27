# Changelog

## [Unreleased]

### Changed

- **Build audit:** `@casoon/astro-post-audit` 0.14.2 (from 0.14.0) — invalid JSON-LD dates and dates without time or time zone now fail the build; both apps pass unchanged.
- **Caching:** Images from `public/` (OG images, logo, favicon) are cached for a day instead of a year, because their file names stay the same when they change.
- **Dependencies:** Astro 7.5, Svelte 5.63, `@astrojs/mdx` 8.2, Wrangler 4.177, Playwright 1.66, `satori` 0.67, `@lucide/svelte` 1.95, pnpm 11.29 and patch releases of the other tools; `@astrojs/cloudflare` stays on 14, TypeScript on 6 and Node types on 24.
- **Requirements:** Node.js 22.23.4 or later, as Astro 7.5 requires.
- **Structured data:** `@casoon/astro-structured-data` 2.14.1 (from 2.11.0).
- **Contributors:** `pnpm audit:pages:dev` uses the starter's own port 5014 instead of 4321, where it could pick up another project's dev server.
- **Contributors:** CI declares read-only permissions and uses the current major versions of its actions; an E2E test checks that each response carries exactly one cache policy.

### Removed

- **Environment:** `PUBLIC_ENABLE_DARK_MODE`, which was validated but never had any effect.

### Fixed

- **Accessibility:** Skip link, main navigation, theme toggle, reading progress and table of contents are labelled in German on German pages.
- **Accessibility:** Form messages in light mode and the 404 button in dark mode have enough contrast.
- **Blog:** The reading progress bar is visible; it used a colour token that does not exist.
- **Blog:** Post dates no longer shift by a day when the site is built west of UTC.
- **Blog:** Breadcrumb data matches the visible breadcrumb and no longer links the missing `/de/blog/`.
- **Blog:** The German home page links the German RSS feed. The English feed uses the publication date like the German one, escapes special characters and names authors in `dc:creator` instead of the email-only fields.
- **Caching:** Hashed assets were delivered with `no-cache` and `immutable` at once, because Cloudflare joins the headers of all matching `_headers` rules; every response now has one cache policy.
- **Coding agents:** The MCP configuration is in `.mcp.json`, where Claude Code reads it, instead of `.claude/mcp.json`. The Cloudflare entry is the documentation server, which needs no account; the previous one could not start without an account ID.
- **Dark mode:** Scrollbars and native form controls follow the theme toggle instead of the system setting.
- **Environment:** Each app has its own `.env.example`; the one in the repo root suggested a `.env` that was never read.
- **Images:** The Cloudflare adapter no longer binds Cloudflare Images or exposes a transforming `/_image/` endpoint; originals are served, as the `noop` image service intended.
- **Navigation:** The theme icon keeps its size on narrow screens.
- **Starter:** The contact form keeps the input after a validation error and rejects fields that contain only spaces.
- **Starter:** Validation errors of the contact form appear in the page language, and a failed submission shows an error message instead of nothing.
- **Windows:** `pnpm dev` and `pnpm clean` no longer need `rm` ([#11](https://github.com/casoon/astro-v7-template/issues/11)), and blog post URLs are built correctly from Windows paths.

### Security

- **Starter:** Pages and API routes rendered on request, such as the contact pages, send the same security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) as static pages; `_headers` only covers static files.
- **Dependencies:** Overrides lift `css-select` and `css-what` below `svgo`, and with them `domutils`, to patched versions; `pnpm audit` reports no known vulnerabilities.

## [1.5.0] - 2026-12-10

### Added

- **Accessibility:** With reduced motion requested, all animations, transitions and View Transitions finish instantly and smooth scrolling is off, not only the prop-for-that demos.
- **Favicon:** Both apps ship `favicon.svg`, `favicon.ico` and `apple-touch-icon.png`, and `BaseLayout` links them; browsers no longer request a missing `/favicon.ico`.
- **OG images:** Colours, gradient and tagline come from `ogDesign` in `shared/src/config/site.ts` (or a design passed to `writeOgImages()`), and the footer shows the app's favicon mark next to the site name; the default design uses the template's brand blue.

### Changed

- **AI framework:** `.ai/` has one file per phase under `.ai/phases/` (the separate craft prompts in `.ai/prompts/` are merged into them), shared roles in `.ai/roles.md`, a short orchestrator, one quality-gate system with K.O. criteria, and `knowledge/` plus the example YAMLs match the template's actual tokens, i18n, CSP, image service and project schema.
- **Build audit:** `@casoon/astro-post-audit` 0.13.2 with its production audits (i18n, crawl budget, render blocking, privacy, structured-data graph) switched on; both apps build without a single finding, and only the synchronous `theme-init.js` is exempted.
- **Dependencies:** Updated workspace packages (Astro 7.4.14, Svelte 5.60, Wrangler 4.171, Biome 2.6.10 with migrated config, Playwright 1.65); TypeScript stays on 6 and Node types on 24.
- **Dependencies:** `@casoon/astro-site-files` 0.9.1, `@casoon/astro-structured-data` 2.11.0, `@casoon/astro-webvitals` 0.6.0 and `@casoon/nosecrets` 0.5.2.
- **Dependencies:** `@playwright/test` and `@casoon/nosecrets` versions live in the pnpm catalog like all others.
- **Design:** Surfaces (`--color-surface`) are opaque and the header has no backdrop blur, so text contrast no longer depends on what scrolls underneath; the header lays out logo, links and actions in a grid instead of an absolutely positioned link list.
- **Docs:** README explains the monorepo, how to keep the template up to date and its setup for coding agents; overlapping sections are merged and stale version and sitemap details are corrected; the retired product website link is gone.
- **Shared code:** OG image generation, the `t(locale)` helper, the prop-for-that integration (now `@astro-v7/shared/integrations/props-for-that`) and the dev server, sitemap and structured-data options come from `@astro-v7/shared` instead of a copy per app; the blog's OG images skip drafts.
- **Sitemap:** Both apps write sitemaps without `<priority>` and `<changefreq>` (`includeDeprecatedTags: false`), which Google ignores; `lastmod` comes from each page's own modified date.
- **Starter:** `wrangler.toml` names the Worker entry (`main`) explicitly, as Astro's Cloudflare guide does.
- **Structured data:** Date-time fields carry time and time zone; date-only values such as `launchDate` become midnight in `siteProfile.timeZone` (`UTC` in the template).
- **Contributors:** E2E tests wait for the theme toggle island to hydrate before clicking it; a click on the server-rendered button was occasionally lost.

### Fixed

- **404 pages:** No second skip link and no `<main>` nested in the layout's; the text says why a link may be dead.
- **Accessibility:** Blog posts show a breadcrumb, the logo marks the home page with `aria-current`, focusable code blocks are named regions, and the starter's external links open in the same tab.
- **OG images:** The footer with site name and tagline was rendered below the visible area and missing from every image.
- **SEO:** Pages announce an `x-default` alternate next to their language versions.
- **Starter:** Links to the contact page carry the trailing slash, so they no longer go through a redirect.
- **Starter:** The scroll-reveal demo is hidden only once JavaScript runs; without it the card stays visible.
- **Starter:** English demo copy uses fewer em-dashes.

### Security

- **Dependencies:** Scoped override lifts `ws` to 8.23 (memory exhaustion via automatic pong responses, GHSA-37g9-w4hg-h9qr); it only runs in the Cloudflare dev server.

## [1.4.0] - 2026-11-11

### Added

- **Metadata demo:** Localized homepage examples link to generated site files and emit matching FAQPage data; demo team credits and a German RSS feed demonstrate additional site-files outputs.
- **Site files:** Blog `llms.txt` sections are generated from published article frontmatter in both languages.
- **Contributors:** `e2e/starter/csp.spec.ts` and `e2e/blog/csp.spec.ts` (helpers in `e2e/shared/csp.ts`) fail on any CSP violation and on an executable inline script before the CSP meta.

### Changed

- **Accessibility:** Expanded automated axe checks to WCAG 2.2 AA.
- **Build audit:** `@casoon/astro-post-audit` 0.10.0 — `html_validation` runs much faster, AAA-only findings are reported once per element pattern, and the WebSite search-action hint is no longer reported; errors and warnings on both apps are unchanged.
- **Dependencies:** Updated workspace packages and Biome configuration; TypeScript stays on 6 because Astro check does not yet support 7, and Node types stay on 24 to match the runtime.
- **Dependencies:** `@casoon/astro-structured-data` 2.4.1, `@casoon/astro-site-files` 0.7.2, `@casoon/astro-speed-measure` 0.4.1, `@casoon/astro-webvitals` 0.4.11 and `@casoon/nosecrets` 0.3.9 — all published with npm provenance via Trusted Publishing; structured-data streams on-demand pages and fixes `mainEntityOfPage` and rewrite handling.

### Fixed

- **CSP:** No page shipped a Content Security Policy, because `csp` sat at the top level of the shared Astro config, which Astro 7 silently ignores. It now lives under `security.csp` with explicit directives; projects created from the template should move their `csp` block the same way.
- **CSP:** The theme script ran inline before the CSP `<meta>` (outside the policy); it moved to `public/theme-init.js` in each app.
- **Blog:** Sitemap entries retain the full path of nested post slugs.
- **Navigation:** The logo returns to the homepage in the current language.
- **SEO:** Page languages now drive Open Graph locale and hreflang tags; articles include linked publisher IDs, keywords, image dimensions and reading statistics.
- **Site files:** Removed nonexistent archive links from `llms.txt` and duplicate blog sitemap sources; duplicate URLs now fail the build.

### Security

- **Dependencies:** Updated vulnerable dependencies (including `fast-xml-parser` under `@astrojs/rss`) and added scoped overrides for Undici 7 and the typography selector parser. `pnpm audit` still lists one low-severity advisory for `deepmerge` in the Svelte Vite plugin (build-time only), for which no fixed version is published yet.

## [1.3.5] - 2026-09-26

### Changed

- CI: `timeout-minutes: 15` on the job and a `concurrency` group — a new push to a PR cancels its outdated run, runs on `main`/`master` always finish.
- `scripts-info` descriptions in `package.json` are in English.

### Added

- README tip on [opi](https://github.com/casoon/opi) under "Available Scripts".

## [1.3.4] - 2026-09-26

### Changed

- Volta pins Node.js 24.21.0 (latest Node 24 LTS, was 24.14.1); minimum stays `>=22.12.0` like Astro's own engines.
- CI uses `actions/checkout@v6` and `actions/upload-artifact@v6` — the Node 24 runtimes — instead of the deprecated Node 20 `@v4` versions.

### Fixed

- OG image generation could fail with "Unsupported OpenType signature": the scripts passed `fontData.buffer`, the whole backing ArrayBuffer of a Node Buffer, ignoring its offset. `generateOgImage()` now takes the Buffer itself.

## [1.3.3] - 2026-09-26

### Added

- Unit tests for the shared utilities (`pnpm test:unit`, Node's built-in test runner), also run in CI.

### Fixed

- `shared` was never type-checked (no `type-check` script), so missing Node types in `shared/src/config/astro.ts` went unnoticed. `shared` now runs `tsc --noEmit` as part of `pnpm type-check`, with `@types/node` as a dev dependency.

### Changed

- Translation keys are typed: `de.ts` must match the keys of `en.ts`, and `t(locale)` only accepts known keys — missing or misspelled keys fail `astro check` instead of rendering the key name.
- The blog build fails when a published post is missing in a locale (the sitemap would otherwise advertise hreflang alternates that 404).
- Sessions are disabled (`session: false`); the unused `SESSION` KV binding and `SessionData` type are removed.
- JSON-LD now fills the recommended fields (Organization logo/contact/address/sameAs, WebPage dates/author/image, BlogPosting publisher logo) from a demo profile in `shared/src/config/site.ts` (example.com, 555-01xx) plus a `logo.svg` per app — no more structured-data warnings in the build.
- Starter hero subtitle uses `text-balance` (no orphaned last word).
- README deploy checklist: add rate limiting or Turnstile once the contact form actually sends mail.

## [1.3.2] - 2026-09-26

### Added

- Web Vitals RUM showcase with a typed, batch-reporting endpoint and Playwright coverage for payload validation and browser transport.
- Sitemap RUM test mode that opens every sitemap URL and verifies that it reports browser metrics.
- Local Web Vitals dashboard route backed by browser storage.
- Documentation explaining the complementary static Post-Audit and field Web Vitals checks.
- German blog posts (`src/content/blog/de/`) with their own OG images and sitemap `lastmod`.
- Contact form honeypot and a `deliverContactMessage()` hook; without a provider the page shows a demo notice instead of claiming the message was sent.
- `PUBLIC_SECURITY_CONTACT` env var for `security.txt` (with rolling `Expires`).
- Shared Astro base config in `shared/src/config/astro.ts`.

### Fixed

- Contact form submission returned 405 in production: the contact pages were prerendered, and `not_found_handling = "404-page"` answered browser navigations to on-demand routes with the 404 page. Contact pages are now rendered on request and the starter no longer sets `not_found_handling`.
- Blog posts still referred to Astro v6.
- German blog pages rendered English post bodies.
- Starter "Astro v7" feature card described v6 features; blog footer lost the space before "RSS Feed" (`compressHTML: 'jsx'`).
- `PUBLIC_*` values from an app's `.env` were ignored in `astro.config.mjs` (Vite loads the config with the `VITE_` prefix), so `site`, canonical URLs and the sitemap always used the defaults. The config now reads `.env` via `configEnv()`.

### Changed

- Blog posts moved to one folder per locale; `titleDe`/`descriptionDe` frontmatter removed.
- Starter `wrangler.toml` no longer pins a KV namespace id or custom domain.
- Starter E2E tests run against `wrangler dev` instead of a static file server.
- Default `PUBLIC_SITE_URL`: starter `https://astro-v7-template.casoon.dev` (the live demo), blog `https://astro-v7-blog.casoon.dev` (both live demos; `astrov7.casoon.dev` / `astrov7blog.casoon.dev` no longer resolve).
- Dependencies: astro 7.3.5, @astrojs/cloudflare 14.3.3, @casoon/astro-post-audit 0.7.0, zod 4.6.5, wrangler 4.140, Biome 2.5.14.

- The Web Vitals endpoint is platform-independent; Cloudflare Analytics Engine is no longer required.
- Starter pages share a dedicated layout that applies Web Vitals consistently.
- The starter now uses `@casoon/astro-webvitals` 0.4.8 with browser-local page checks alongside the sitemap QA pass.
- `pnpm audit:pages` and `pnpm audit:pages:dev` print the sitemap page-check results in the terminal.

## [1.0.0] - 2026-06-23

Initial release based on [astro-v6-template](https://github.com/casoon/astro-v6-template) v1.4.4.

### Changed

- `astro` → v7.0.0 (Vite 8, Rolldown bundler, Rust compiler, Sätteri markdown)
- `@astrojs/cloudflare` → v14.0.0
- `@astrojs/mdx` → v7.0.0
- `@astrojs/svelte` → v9.0.0
- `wrangler.toml` compatibility_date → 2026-06-01
- `compressHTML: 'jsx'` set explicitly in both app configs (new Astro v7 default)
- Blog `astro.config.mjs`: removed `remarkPlugins` and `rehypePlugins` from `mdx()`
- All `@astro-v6/*` package namespaces renamed to `@astro-v7/*`
- Worker names updated: `astro-v7-starter`, `astro-v7-blog`
- `PUBLIC_SITE_URL` defaults updated to `astrov7.casoon.dev` / `astrov7blog.casoon.dev`

### Removed

- Removed `remark-gfm` — Sätteri provides GitHub Flavored Markdown natively
- Removed `rehype-slug` — Sätteri generates heading anchor IDs natively

# Project Guidelines

Astro v7 monorepo template: `apps/starter` (landing page + contact form + i18n) and `apps/blog` (MDX + Content Collections + RSS), shared code in `shared/` (`@astro-v7/shared`).

## Dependency Rules
- Apps only import from `@astro-v7/shared` — no cross-imports between `apps/`
- Code both apps need goes into `shared/` once: Astro option helpers (`shared/src/config/astro.ts`), integrations (`shared/src/integrations/`), OG generation (`writeOgImages()`), `createTranslator()` — apps keep only their own values
- Versions live in the pnpm catalog (`pnpm-workspace.yaml`); apps inherit from there
- Icons: `@lucide/svelte` (not the deprecated `lucide-svelte`)
- Sitemap, robots and other site meta-files via `@casoon/astro-site-files` (replaces the older `@casoon/astro-sitemap` and `@casoon/astro-crawler-policy`)

## Astro v7 Pitfalls
- `compressHTML: 'jsx'` is the default — whitespace between inline elements may be stripped, add `{" "}` when needed
- Sätteri is the default markdown processor; GFM and heading IDs are built in — do NOT add `remark-gfm` or `rehype-slug`
- `src/fetch.ts` is a reserved filename (advanced routing) — rename any existing file with that name
- The Rust compiler is strict about unclosed HTML tags — close all non-void elements

## Blog Content
- One folder per locale: `src/content/blog/en/<slug>.mdx`, `src/content/blog/de/<slug>.mdx` — `entry.id` is `<locale>/<slug>`
- Use `getBlogPosts(locale)` / `getPostSlug(post)` from `src/utils/blog-posts.ts`; every post needs both locales (sitemap hreflang pairs them by slug) — the build fails otherwise

## Translations
- `src/i18n/en.ts` defines the keys; `de.ts` uses `satisfies Record<keyof typeof en, string>`, and `t(locale)` only accepts those keys — missing or misspelled keys fail `astro check`

## Contact Form (Astro Actions)
- Delivery is a stub (`deliverContactMessage()` returns `false` → page shows a demo notice)
- Contact pages are `prerender = false` (the form POST needs the action result). Starter `wrangler.toml` must NOT set `not_found_handling = "404-page"` — Cloudflare would answer browser navigations to on-demand routes with the 404 page without invoking the Worker
- Starter E2E therefore runs against `wrangler dev`, the blog against a static server

## CI
- Main CI workflow (`.github/workflows/ci.yml`) is read-only; README badge refresh runs separately in `update-badges.yml`
- Do not assume the main CI job pushes commits

## Security
- CSP lives under **`security.csp`** in `shared/src/config/astro.ts` — a top-level `csp` key is silently ignored by Astro (non-strict config schema), so earlier template versions shipped every page without a policy
- Policy: scripts by SHA-256 hash or `'self'`, `<style>` by hash or `'self'`, inline style *attributes* allowed (`style-src-attr`), `img-src` adds `data:`, `object-src 'none'`, everything else `'self'`. New external resources need a directive (extend in the app's `astro.config.mjs`)
- No executable inline scripts in `<head>`: Astro inserts the CSP `<meta>` after them, so they run unprotected — use a file in `public/` (`theme-init.js`, one copy per app). `is:inline` / `define:vars` scripts are not hashed either and get blocked in `<body>`
- `e2e/*/csp.spec.ts` (helpers in `e2e/shared/csp.ts`) fail on any violation and on inline scripts before the CSP meta
- Sessions are off (`session: false` in `shared/src/config/astro.ts`); removing it makes the Cloudflare adapter bind a `SESSION` KV namespace
- Zod validation for all inputs (env, forms); no `set:html` without sanitization

## Cloudflare Dev Server (vite.ssr.optimizeDeps)

Both apps pin their SSR deps in `vite.ssr.optimizeDeps` (`noDiscovery: true` + `include`), via `viteSsrConfig()` in `shared/src/config/astro.ts`. Background → `astro-architecture` skill.

**Every `include` entry must resolve from the app itself.** Deps of `@astro-v7/shared`
(`@lucide/svelte`, `clsx`, `tailwind-merge`, `zod`) only exist in `shared/node_modules` under
pnpm, so a bare name resolves to nothing from `apps/*` and Vite drops the entry silently.

| Entry belongs to | Write it as |
|------------------|-------------|
| the app's own `package.json` | `'astro/logger/console'` |
| `@astro-v7/shared` | `'@astro-v7/shared > zod'` |

Getting this wrong returns 500 on the first request of every page with a Svelte island
(`Cannot read properties of null (reading 'function')`). To verify: after a cold start,
`deps_ssr/_metadata.json` must hold as many entries as the include list.

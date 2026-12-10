/**
 * Astro config shared by all apps. Integrations and the adapter stay in each app's
 * astro.config.mjs because their packages are app dependencies; this module only
 * holds plain option objects.
 */

import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { siteProfile } from './site';

/**
 * Environment for astro.config.mjs. Astro evaluates the config with Vite's default `VITE_`
 * env prefix, so `PUBLIC_*` values from `.env` never reach `import.meta.env` there and
 * `site`, canonical URLs and the sitemap would silently fall back to the defaults.
 * Reads the app's `.env` explicitly; variables set in the shell take precedence.
 */
export function configEnv(envFile: URL): Record<string, string | undefined> {
  const fileEnv = existsSync(envFile) ? parseEnv(readFileSync(envFile, 'utf-8')) : {};
  return { ...fileEnv, ...process.env };
}

export const baseAstroConfig = {
  trailingSlash: 'always',
  devToolbar: { enabled: false },

  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'de'],
    routing: {
      prefixDefaultLocale: false,
    },
  },

  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'viewport',
  },

  security: {
    checkOrigin: true,
    // Content-Security-Policy, emitted as a <meta> tag on every page. It must live under
    // `security` — a top-level `csp` option is silently ignored by Astro (the config schema
    // is not strict), which is how earlier template versions shipped without any CSP.
    // Scripts and <style> elements are allowed by SHA-256 hash (Astro computes them) or from
    // the own origin; inline style *attributes* are allowed (style-src-attr). Everything else
    // is same-origin only. Projects that load external resources (fonts, analytics, embeds)
    // extend `directives` / `scriptDirective.resources` / `styleDirective.resources` in their
    // own astro.config.mjs. Head scripts must not be inline: Astro inserts the CSP <meta>
    // after them, so they would run unprotected — use a file in public/ instead.
    csp: {
      algorithm: 'SHA-256',
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
      scriptDirective: { resources: ["'self'"] },
      styleDirective: { resources: ["'self'", { resource: "'unsafe-inline'", kind: 'attribute' }] },
    },
  },

  // No app uses Astro.session. Without this, @astrojs/cloudflare enables sessions and binds
  // a KV namespace (SESSION) on every deploy. Remove the line to opt in.
  session: false,

  // Cloudflare Workers does not support Sharp — use noop image service.
  image: {
    service: { entrypoint: 'astro/assets/services/noop' },
  },

  // Astro v7: compressHTML default changed to 'jsx' (strips whitespace with JSX rules).
  // Set explicitly to avoid surprise whitespace changes around inline elements.
  compressHTML: 'jsx',

  build: {
    inlineStylesheets: 'auto',
  },
} as const;

/**
 * Dev server on a fixed, unique port so projects scaffolded from this template don't all
 * default to 4321 — sharing a port across projects means the browser serves stale cached
 * assets/cookies from whichever project last ran on it. Pick a free port per app when
 * starting a new project (check other repos for ports already in use).
 */
export function devServer(port: number) {
  return { host: true, port };
}

/** Sitemap hreflang mapping for `@casoon/astro-site-files`. */
export const sitemapI18n = {
  defaultLocale: 'en',
  locales: { en: 'en', de: 'de-DE' },
};

/** `sitemap` options for `@casoon/astro-site-files`; app-specific options are merged in. */
export function sitemapOptions<T extends object>(options: T) {
  return {
    i18n: sitemapI18n,
    // Google ignores <priority> and <changefreq>; keep the sitemap to loc, lastmod, hreflang.
    includeDeprecatedTags: false,
    audit: {
      warnOnEmpty: true,
      errorOnDuplicates: true,
    },
    ...options,
  };
}

/** Options for `@casoon/astro-structured-data`; app-specific options are merged in. */
export function structuredDataOptions<T extends object>(siteName: string, options?: T) {
  return {
    generateMeta: true,
    siteName,
    // Recommended-field warnings ask for business data (address, phone, sameAs, …) that a
    // template can't provide. JSON-LD validity is still checked by post-audit (check_json_ld).
    warnOnMissingRecommended: false,
    // Date-only values (e.g. `launchDate`) become midnight in this zone.
    timeZone: siteProfile.timeZone,
    ...options,
  };
}

/**
 * `/.well-known/security.txt` options for `@casoon/astro-site-files`, or `undefined` when no
 * contact is configured. Expires is rolled forward on every build (RFC 9116 recommends < 1 year).
 */
export function securityTxt(contact: string | undefined, siteUrl: string) {
  if (!contact) return undefined;
  const expires = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000);
  return {
    contact,
    expires: expires.toISOString(),
    preferredLanguages: ['en', 'de'],
    canonical: new URL('/.well-known/security.txt', siteUrl).href,
  };
}

/**
 * `vite.ssr` options for the Cloudflare/workerd dev server.
 *
 * Cold node_modules/.vite/deps_ssr means Vite discovers SSR deps during the first
 * render and fires a "program reload" that kills the workerd runner mid-chunk (exits 1).
 * @astrojs/svelte registers its SSR entry in optimizeDeps.include itself, so noDiscovery
 * alone doesn't stop it from being optimized lazily on first render — it must be listed
 * here to pull it into the initial (pre-request) optimization pass instead. (Astro
 * doesn't read environments.ssr.optimizeDeps — this must be vite.ssr.optimizeDeps.)
 *
 * Every entry must be resolvable *from the app*. tailwind-merge, zod, @lucide/svelte and
 * clsx are dependencies of the shared workspace package, so under pnpm they only exist
 * in shared/node_modules — a bare name resolves to nothing and the entry is silently
 * dropped. They are then discovered during the first render, which triggers "optimized
 * dependencies changed. reloading". That reload bumps Vite's `?v=` hash, and the
 * half-loaded module graph ends up with two instances of svelte/internal/server: the
 * Renderer writes `ssr_context` into one, `push_element` reads it from the other and
 * finds null — "Cannot read properties of null (reading 'function')" on the first render
 * of any page with a Svelte island. Vite's `parent > child` syntax resolves them via the
 * linked package.
 *
 * @param appIncludes additional entries from the app's own dependencies
 */
export function viteSsrConfig(appIncludes: string[] = []) {
  return {
    external: ['sharp'],
    noExternal: ['@fontsource/*'],
    optimizeDeps: {
      noDiscovery: true,
      include: [
        '@astrojs/svelte/server.js',
        '@astro-v7/shared > @lucide/svelte',
        '@astro-v7/shared > clsx',
        '@astro-v7/shared > tailwind-merge',
        '@astro-v7/shared > zod',
        '@casoon/astro-structured-data/components',
        'astro/logger/console',
        ...appIncludes,
      ],
    },
  };
}

/**
 * Options for `@casoon/astro-post-audit`.
 * @param exclude built HTML files to skip (relative to dist)
 * @param knownRoutes on-demand routes (`prerender = false`) that have no file in dist
 * @param severity extra per-app rule overrides
 */
export function postAuditOptions(
  exclude: string[],
  knownRoutes: string[] = [],
  severity: Record<string, 'error' | 'warning' | 'info' | 'off'> = {}
) {
  return {
    preset: 'standard',
    failOn: 'errors',
    progress: 'verbose',
    hints: { sourceFiles: true },
    contentStyle: true,
    rules: {
      filters: { exclude },
      canonical: { self_reference: true },
      opengraph: { require_og_image: true },
      a11y: { require_skip_link: true },
      structured_data: { check_json_ld: true },
      html_validation: { enabled: true },
      css_architecture: { enabled: true },
      // Dist-only production audits from the post-audit rollout guide.
      i18n_audit: { enabled: true },
      crawl_budget: { enabled: true },
      render_blocking: { enabled: true },
      privacy_security: { enabled: true },
      structured_data_graph: { enabled: true },
      severity: {
        'html/assertion.roles.unnecessary-list': 'off',
        // public/theme-init.js must run before first paint (no theme flash), so it stays sync.
        'render-blocking/sync-head-scripts': 'off',
        // Heuristic production audits (rollout guide): report, don't gate.
        'privacy-security/third-party-domains': 'info',
        'crawl-budget/noindex-with-internal-demand': 'info',
        ...severity,
      },
      content_quality: {
        detect_duplicate_titles: true,
        detect_duplicate_descriptions: true,
      },
      links: { check_fragments: true, known_routes: knownRoutes },
    },
  } as const;
}

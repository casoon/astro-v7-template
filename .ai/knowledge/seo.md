# SEO — Standards & Patterns

## Meta-Tags (jede Seite)

Keine eigene `PageSEO`-Komponente: `shared/src/layouts/BaseLayout.astro` erzeugt `<title>`, `robots` und über `@casoon/astro-structured-data` (`generateMeta`, Optionen aus `structuredDataOptions()` in `shared/src/config/astro.ts`) Description, Canonical, hreflang, Open Graph und Twitter Card aus den Layout-Props:

```astro
<BaseLayout
  title="…"            // 50–60 Zeichen
  description="…"      // 120–160 Zeichen
  lang={locale}        // 'en' | 'de'
  siteName={env.PUBLIC_SITE_NAME}
  ogImage={ogImage}    // absolute URL, 1200×630 (fehlt → /og/home.png)
  robots="noindex, nofollow"  // optional, entfernt zugleich die hreflang-Alternates
/>
```

OG-Bilder (1200×630 PNG unter `public/og/`) erzeugt jede App vor dem Build mit `pnpm generate:og` (`scripts/generate-og.ts` → `writeOgImages()` aus `@astro-v7/shared/utils/og`); `build` ruft das automatisch auf.

## JSON-LD Schemas

`BaseLayout` liefert bereits Organization (Daten aus `siteProfile` in `shared/src/config/site.ts`), WebSite, WebPage und — bei `articleDate` + `ogImage` — Article. Nicht doppelt anlegen.

Weitere Schemas über die Komponenten aus `@casoon/astro-structured-data/components` statt handgeschriebenem `<script set:html={JSON.stringify(…)}>` (`set:html` nur mit Sanitizing, siehe `CLAUDE.md`). Verfügbar u.a. `LocalBusinessSchema`, `BreadcrumbSchema`, `FAQSchema`, `ProductSchema`, `EventSchema`.

### LocalBusiness (Kontaktseite)

```astro
---
import { LocalBusinessSchema } from '@casoon/astro-structured-data/components';
---
<LocalBusinessSchema
  slot="head"
  name="Unternehmensname"
  url={Astro.site?.href}
  telephone="+49 40 ..."
  email="info@example.com"
  address={{
    streetAddress: 'Musterstraße 1',
    addressLocality: 'Hamburg',
    postalCode: '20095',
    addressCountry: 'DE',
  }}
/>
```

Öffnungszeiten, `geo`, `areaServed`: Props des Pakets bzw. Skill `local-business-seo`.

### BreadcrumbList (alle Unterseiten)

Explizit, passend zur sichtbaren Navigation (so in `apps/blog/src/components/PostPage.astro`). `AutoBreadcrumbSchema` leitet die Liste aus der URL ab und nimmt dabei auch Segmente ohne eigene Seite auf (`/de/blog/`):

```astro
---
import { BreadcrumbSchema } from '@casoon/astro-structured-data/components';
---
<BreadcrumbSchema
  slot="head"
  items={[
    { name: 'Start', url: new URL('/', Astro.site).href },
    { name: 'Aktuelle Seite', url: Astro.url.href },
  ]}
/>
```

## Title-Formel

```
Primäres Keyword — Sekundarres Keyword | Markenname

Startseite:
  "Webdesign Hamburg — Moderne Websites | Beispiel GmbH"
  
Unterseite:
  "Kontakt aufnehmen | Beispiel GmbH Hamburg"
  
Blog-Post:
  "Wie Astro v7 die Performance verdoppelt | Beispiel Blog"

Länge: 50-60 Zeichen (gemessen)
```

## Description-Formel

```
[Nutzenversprechen]. [Handlungsaufforderung].

"Professionelle Websites für Hamburger Unternehmen. Schnell geladen, 
barrierefrei und auf Conversion optimiert. Jetzt kostenlos beraten lassen."

Länge: 120-160 Zeichen
```

## i18n SEO

hreflang erzeugt `BaseLayout` automatisch (`en`, `de`, `x-default` → `en`, gepaart über den Pfad mit `switchLocalePath()`):

```html
<link rel="alternate" hreflang="en" href="https://example.com/contact/" />
<link rel="alternate" hreflang="de" href="https://example.com/de/contact/" />
<link rel="alternate" hreflang="x-default" href="https://example.com/contact/" />
```

Voraussetzung: gleicher Slug in allen Locales. Fehlt eine Übersetzung eines Blog-Posts, bricht der Build ab (`apps/blog/src/utils/blog-posts.ts`).

## Sitemap

Automatisch via `@casoon/astro-site-files`, Optionen über `sitemapOptions()` aus `shared/src/config/astro.ts` (hreflang-Paare `en`/`de-DE`, `includeDeprecatedTags: false` — kein `changefreq`/`priority`, Google ignoriert beides):

```javascript
// apps/*/astro.config.mjs
import { sitemapOptions } from '@astro-v7/shared/config/astro';
import siteFiles from '@casoon/astro-site-files';

// On-Demand-Routen (prerender = false) haben keine Datei in dist
const onDemandRoutes = ['/contact/', '/de/contact/'];

export default defineConfig({
  integrations: [
    siteFiles({
      sitemap: sitemapOptions({
        exclude: ['/web-vitals/'],
        sources: [() => onDemandRoutes.map((loc) => ({ loc }))],
      }),
      robots: { preset: 'seoOnly', disallow: ['/api/', '/web-vitals/'] },
    }),
  ],
});
```

## Robots.txt

```
User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin/

Sitemap: https://example.com/sitemap.xml
```

Wird von `@casoon/astro-site-files` (`robots`-Option) erzeugt, nicht von Hand in `public/` ablegen.

## URL-Struktur

```
Regeln:
  - Lowercase: /meine-seite (nicht /MeineSeite)
  - Bindestriche: /web-design (nicht /web_design)
  - Keine ID-Parameter: /blog/astro-v7 (nicht /blog?id=123)
  - Trailing Slash konsistent (`trailingSlash: 'always'` → mit Slash)
  - Sprechend: /leistungen/webdesign (nicht /p/123)

i18n:
  en: /                     (default, kein prefix)
  de: /de/
  en: /blog/my-post/
  de: /de/blog/my-post/     (gleicher Slug in allen Locales — sonst Build-Fehler)
```

## Core Web Vitals & SEO

Google nutzt Core Web Vitals als Ranking-Signal:

```
LCP < 2.5s → grün
CLS < 0.1 → grün
INP < 200ms → grün
```

LCP-Optimierung für SEO:
```astro
<!-- Hero-Bild preloaden -->
<link rel="preload" as="image" href="/hero.webp" />

<!-- LCP-Element: loading="eager" -->
<Image src={hero} alt="..." loading="eager" fetchpriority="high" />
```

## Content-Qualität

```
Checkliste für jeden Text:
[ ] Beantwortet die Suchanfrage der Zielgruppe vollständig
[ ] Primäres Keyword in H1, ersten 100 Wörtern, URL
[ ] Sekundäre Keywords natürlich eingebaut
[ ] Keine Keyword-Stuffing
[ ] Interne Links zu verwandten Seiten
[ ] Externe Links zu Quellen (wenn relevant)
[ ] Unique Content (kein Duplicate Content)
[ ] Mindestlänge je nach Typ:
    Landing Page: 800-1500 Wörter
    Blog-Post:    1200-2500 Wörter
    FAQ-Seite:    500-1000 Wörter
```

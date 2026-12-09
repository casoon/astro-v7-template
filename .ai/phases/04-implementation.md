# Phase 4 — Implementierung

**Rollen:** Senior Astro Architect, Senior Frontend Engineer, Accessibility & Performance Engineer (siehe `../roles.md`)
**Input:** Architektur, Seiten- und Komponentenplan aus Phase 3, Design Tokens aus Phase 2, Texte aus der Copy-Phase
**Output:** gebaute, geprüfte Seiten in `apps/<app>/` — bereit für Assets (Phase 5)
**Wissen:** [`astro.md`](../knowledge/astro.md) · [`tailwind.md`](../knowledge/tailwind.md) · [`accessibility.md`](../knowledge/accessibility.md) · [`performance.md`](../knowledge/performance.md) · [`seo.md`](../knowledge/seo.md)

Projektregeln aus `CLAUDE.md` gelten vorrangig. Widerspricht ein Beispiel hier dem Repo, gilt das Repo.

---

## Ziel

Den Plan aus Phase 3 als typsicheren, barrierefreien, schnellen Code umsetzen — auf dem Bestand des Templates (`shared/`, `apps/starter`, `apps/blog`), nicht daneben.

---

## Prinzipien

Bevor du eine Zeile schreibst:

1. **Kein Code ohne Zweck.** Jede Zeile löst ein konkretes Problem.
2. **Explizit vor implizit.** Lesbarkeit schlägt Kürze.
3. **Kein `any`.** TypeScript strict ist nicht verhandelbar.
4. **Keine Optimierungstricks.** Sauberer Code wird vom Compiler optimiert.
5. **Mobile-first.** Jede Komponente beginnt mit der mobilen Ansicht.
6. **Accessibility-first.** Semantik kommt vor Styling.
7. **Erweitern statt duplizieren.** Erst `shared/src/components/` prüfen, dann bauen.
8. **Abhängigkeiten:** Apps importieren nur aus `@astro-v7/shared` — keine Cross-Imports zwischen `apps/`. Versionen stehen im pnpm-Catalog (`pnpm-workspace.yaml`).
9. **Kein hartcodierter Text.** Texte kommen als Prop oder über `t(locale)`.
10. **Astro sendet 0 KB JS by default** — diesen Vorteil nicht verschwenden.

---

## Patterns

### Projektstruktur (Ist-Zustand)

```
shared/src/
├── components/     Alert, Button, Card, MetadataDemo, Navbar, Tag, TextField, Textarea (.astro)
│                   ThemeToggle, TableOfContents, ReadingProgress (.svelte)
├── layouts/BaseLayout.astro   <head>, SEO-Meta, JSON-LD, Skip-Link, <main id="main">
├── config/astro.ts            baseAstroConfig (CSP, i18n, Prefetch, Image-Service) + Option-Helfer
├── config/site.ts             siteProfile (Logo, Kontakt, Adresse, sameAs)
├── styles/                    variables.css · theme.css · global.css
└── utils/                     cn.ts · i18n.ts · og.ts · env.ts

apps/starter/
├── src/actions/               contact.ts (defineAction) · index.ts (export const server = { … })
├── src/components/            HomePage.astro, ContactPage.astro — Seiteninhalt mit Prop `locale`
├── src/i18n/                  en.ts (Keys) · de.ts · index.ts (t)
├── src/layouts/               StarterLayout.astro (BaseLayout + WebVitals)
├── src/pages/                 index.astro · contact.astro · de/… · 404.astro — dünne Routen
├── src/styles/app.css         Tailwind + Shared-Styles + Fonts
├── public/                    theme-init.js · og/ · _headers
└── scripts/generate-og.ts

apps/blog/   wie oben, plus content.config.ts · content/blog/<locale>/<slug>.mdx
             · utils/blog-posts.ts · pages/blog/[...slug].astro · rss.xml.ts
```

Neue Abschnitte (Hero, Features, Testimonials, FAQ, CTA …) existieren noch nicht. Sie entstehen in `apps/<app>/src/components/`; nur was beide Apps brauchen, gehört nach `shared/src/components/`.

**Seiten sind dünne Routen**, der Inhalt liegt in einer Komponente mit `locale`-Prop:

```astro
---
// apps/starter/src/pages/de/contact.astro
export const prerender = false; // nur für Seiten mit Formular-POST
import ContactPage from '@/components/ContactPage.astro';
---

<ContactPage locale="de" />
```

**URLs:** `en` ohne Präfix (`/contact/`), `de` unter `/de/` mit demselben Slug (`/de/contact/`) — `switchLocalePath()` und die hreflang-Paare mappen über den Pfad, lokalisierte Slugs (`/de/kontakt/`) brechen beides. `trailingSlash: 'always'`. Weitere URL-Regeln: [`seo.md`](../knowledge/seo.md#url-struktur).

### Astro v7 — Pitfalls

Vollständige Tabelle: [`astro.md`](../knowledge/astro.md#breaking-changes-v7). Beim Schreiben immer präsent:

- `render(entry)` statt `entry.render()`, `entry.id` statt `entry.slug`, `getEntry()` statt `getEntryBySlug()`
- `import { z } from 'astro/zod'`; Collections in `src/content.config.ts`
- `import.meta.glob()` statt `Astro.glob()`; `<ClientRouter />` statt `<ViewTransitions />`
- `compressHTML: 'jsx'` entfernt Whitespace zwischen Inline-Elementen → `{" "}` einfügen
- Sätteri liefert GFM und Heading-IDs — **kein** `remark-gfm`, **kein** `rehype-slug`
- `src/fetch.ts` ist reserviert — Datei umbenennen
- Der Rust-Compiler bricht bei ungeschlossenen Tags ab — alle non-void Elemente schließen

### Komponentenstandard

```astro
---
// 1. Imports
import { cn } from '@astro-v7/shared/utils/cn'; // in shared/: '../utils/cn'

// 2. Props-Interface, exportiert; Pflicht-Props zuerst, optionale mit Default
export interface Props {
  id: string;
  title: string;
  variant?: 'default' | 'muted';
  class?: string;
}

// 3. Destrukturieren mit Defaults
const { id, title, variant = 'default', class: className } = Astro.props;

// 4. Abgeleitete Werte
const headingId = `${id}-title`;
---

<!-- 5. Semantisches HTML, keine unnötigen divs; Varianten über cn() -->
<section
  id={id}
  aria-labelledby={headingId}
  class={cn('mx-auto max-w-6xl px-6 py-16 md:py-24', variant === 'muted' && 'bg-bg-secondary', className)}
>
  <h2 id={headingId} class="mb-6 text-3xl font-bold tracking-tight">{title}</h2>
  <slot />
</section>
```

**Checkliste — jede neue Komponente:**

```
Struktur
[ ] Props-Interface exportiert, alle Props typisiert, optionale mit sinnvollem Default
[ ] `class` wird über cn() durchgereicht; Slot für flexiblen Inhalt (wenn nötig)
[ ] Semantisches Element (kein div, wo nav, button, section, article, h1 passt)
[ ] Kein hartcodierter Text (Prop oder i18n)

Accessibility
[ ] aria-label / aria-labelledby wo nötig; aria-label auf Icon-only-Buttons und -Links
[ ] aria-hidden="true" auf dekorativen Elementen und SVG-Icons
[ ] Fokus sichtbar (globaler :focus-visible-Stil in global.css — nie outline: none)
[ ] Kontrast ≥ 4.5:1 (Text), ≥ 3:1 (große Schrift ≥ 18pt/14pt bold, UI-Elemente, Icons)
[ ] Tastatur: Tab, Enter, Space, Escape (schließt Overlays)
[ ] aria-expanded / aria-controls bei Toggles; role="alert" für dynamische Fehler
[ ] img: beschreibender Alt-Text bei Inhaltsbildern, alt="" bei dekorativen

Darstellung & Performance
[ ] Mobile-first Styles, Dark Mode in beiden Themes geprüft
[ ] Bilder mit width + height + alt + loading
[ ] Keine Fonts in Komponenten (zentral in app.css)
[ ] client:-Direktive nötig? Wenn ja, welche?
[ ] Animationen respektieren prefers-reduced-motion
```

### Vorhandene Shared-Komponenten

| Komponente | Props / Verhalten |
|---|---|
| `Button.astro` | `variant: 'primary' \| 'secondary'`, `href` (→ `<a>`, sonst `<button>`), `type`, `target`, `rel`, `class` |
| `Card.astro` | `href` (→ `<a>`, sonst `<article>`), `class` |
| `Tag.astro` | Pill-`<span>`, `class` |
| `Alert.astro` | `variant: 'success' \| 'error'`, `role: 'status' \| 'alert'` (Default `status`) |
| `TextField.astro` / `Textarea.astro` | `id`, `name`, `label`, `required`, `error` (string \| string[]) → `aria-invalid`, `aria-describedby`, Fehler mit `role="alert"`; TextField zusätzlich `type`, `autocomplete`; Textarea `rows` |
| `Navbar.astro` | `siteName`, `links: NavLink[]`, `aria-current="page"`; Default-Slot rechts für Sprachwechsel + ThemeToggle |
| `ThemeToggle.svelte` | `.dark` auf `<html>`, speichert in Cookie + localStorage |
| `TableOfContents.svelte` | `headings` aus `render(entry)` (Blog) |
| `ReadingProgress.svelte` | Lesefortschritt (Blog) |
| `MetadataDemo.astro` | Demo-Seite für Site-Files und JSON-LD |

Fehlt eine Variante, die Shared-Komponente erweitern — nicht kopieren. Muster für Erweiterungen am `Button`:

- weitere Varianten `ghost` / `link` und Größen `sm` / `md` / `lg` als `cn()`-Zweige
- `external` → `target="_blank" rel="noopener noreferrer"` plus `<span class="sr-only">(öffnet in neuem Tab)</span>`
- `disabled` am `<button>` als Attribut, am Link als `aria-disabled="true"` + `pointer-events-none opacity-50`

### Layout, SEO und Theme

Seiten rendern über das App-Layout (`StarterLayout` bzw. `BaseLayout`). `BaseLayout` erledigt bereits:

- `<title>`, Description, Canonical, hreflang `en`/`de`/`x-default`, Open Graph, Twitter Card — generiert von `@casoon/astro-structured-data` (`generateMeta`) aus den Layout-Props. **Keine eigene PageSEO-Komponente bauen.**
- JSON-LD: `WebPage` immer; `WebSite` + `Organization` wenn `siteName` gesetzt; `Article` wenn `articleDate` + `ogImage` gesetzt.
- `<html lang>` aus Prop `lang`; `robots` (z. B. `"noindex, nofollow"`) entfernt zugleich die hreflang-Alternates.
- Skip-Link als erstes Element im `<body>` (`<a href="#main" class="skip-link">`) und `<main id="main">` — keinen zweiten anlegen. Der Linktext ist derzeit fest englisch; für deutschsprachige Projekte über Prop/i18n lösen.
- Theme vor dem ersten Paint per `public/theme-init.js` (eine Kopie pro App).

Pflicht-Props pro Seite: `title` (50–60 Zeichen), `description` (120–160 Zeichen), `lang`, `siteName`, `ogImage` (absolute URL, 1200×630). Formeln: [`seo.md`](../knowledge/seo.md#title-formel).

**JSON-LD-Pflichtschemas:**

| Seite | Schema | Umsetzung |
|---|---|---|
| Startseite | Organization + WebSite | automatisch (`siteName`); Daten in `shared/src/config/site.ts` |
| Kontakt | LocalBusiness (wenn lokal) oder ContactPage | `LocalBusinessSchema` im `head`-Slot |
| Blog-Post | Article + BreadcrumbList | Article automatisch, `BreadcrumbSchema` im `head`-Slot |
| Alle anderen | BreadcrumbList | `BreadcrumbSchema` im `head`-Slot |

Zusätzliche Schemas kommen aus `@casoon/astro-structured-data/components` (`BreadcrumbSchema`, `LocalBusinessSchema`, `FAQSchema` …) über `<Fragment slot="head">` — kein handgeschriebenes `<script type="application/ld+json" set:html>`.

### Scripts und CSP

Die CSP steht unter **`security.csp`** in `shared/src/config/astro.ts` (ein Top-Level-`csp` ignoriert Astro stillschweigend). Daraus folgt:

- **Keine ausführbaren Inline-Scripts im `<head>`** — Astro setzt das CSP-`<meta>` dahinter, sie liefen ungeschützt. Stattdessen Datei in `public/`.
- `is:inline`- und `define:vars`-Scripts werden nicht gehasht und im `<body>` blockiert. Normale `<script>`-Blöcke (von Astro gebündelt) oder Svelte-Islands verwenden.
- Externe Ressourcen (Fonts, Analytics, Embeds) brauchen eine Direktive — in der `astro.config.mjs` der App erweitern.
- `set:html` nur mit sanitisiertem Inhalt.
- `e2e/*/csp.spec.ts` schlägt bei jeder Violation und bei Inline-Scripts vor dem CSP-Meta fehl.

Der `ClientRouter` ist im Template nicht aktiv. Wer ihn einführt: `astro:page-load` und `data-astro-rerun` nicht kombinieren (doppelte Ausführung); `theme-init.js` hört bereits auf `astro:after-swap`.

### i18n

```typescript
// apps/<app>/src/i18n/index.ts
import { createTranslator } from '@astro-v7/shared/utils/i18n';
export const t = createTranslator<keyof typeof en>({ en, de });

// Komponente
const tr = t(locale);
tr('contact.title');
```

- `en.ts` definiert die Keys; `de.ts` nutzt `satisfies Record<keyof typeof en, string>`. Fehlende oder vertippte Keys lassen `astro check` scheitern.
- Pfade: `localePath(path, locale)`, `switchLocalePath(pathname, locale)`, `getLocaleFromPath(pathname)` aus `@astro-v7/shared/utils/i18n`.
- Default-Locale ist `en` (ohne Präfix), `de` unter `/de/`.

### TypeScript und Zod v4

Apps erben `astro/tsconfigs/strict` (plus `noUnusedLocals`, `noUnusedParameters`).

```typescript
// ✅
interface Item { id: string; label: string; href: string }
function labels(items: Item[]): string[] {
  return items.map((item) => item.label);
}

// ❌
const labels = (items: any[]) => items.map((item: any) => item.label);
```

```typescript
import { z } from 'astro/zod';

z.email('Invalid email format')                 // nicht z.string().email()
z.url()                                         // nicht z.string().url()
z.uuid()                                        // nicht z.string().uuid()
z.string().min(1, { error: 'Name is required' }) // v4: `error` statt `message`
```

Zod validiert **alle** Eingaben: Formulare (Actions) und Env (`src/env.ts` mit `createEnvSchema` / `validateEnv` aus `@astro-v7/shared/utils/env`). Weitere v4-Typen: [`astro.md`](../knowledge/astro.md#zod-v4-in-diesem-projekt).

### Astro Actions (Kontaktformular)

```typescript
// apps/starter/src/actions/contact.ts (gekürzt)
export const submitContactForm = defineAction({
  accept: 'form',
  input: contactMessageSchema.extend({
    website: z.string().max(200).optional(), // Honeypot, nur Bots füllen es aus
  }),
  handler: async ({ website, ...message }) => {
    if (website) return { delivered: true }; // Bots bekommen kein Signal
    return { delivered: await deliverContactMessage(message) };
  },
});

// apps/starter/src/actions/index.ts
export const server = { submitContactForm };
```

```astro
---
import { actions, isInputError } from 'astro:actions';
const result = Astro.getActionResult(actions.submitContactForm);
const success = result && !result.error;
const inputError = result?.error && isInputError(result.error) ? result.error.fields : undefined;
---
{success && <Alert><p>{result.data.delivered ? tr('contact.success') : tr('contact.demoNotice')}</p></Alert>}
<form method="POST" action={actions.submitContactForm}>
  <TextField id="email" name="email" type="email" label={tr('contact.email')}
    required autocomplete="email" error={inputError?.email} />
  …
</form>
```

- Versand ist ein Stub: `deliverContactMessage()` gibt `false` zurück → die Seite zeigt den Demo-Hinweis. Für echte Projekte den Provider-Aufruf einsetzen (Cloudflare Email Service, Resend, Queue) und erst nach Übergabe `true` liefern.
- Kontaktseiten sind `prerender = false`. Die `wrangler.toml` der Starter-App darf **nicht** `not_found_handling = "404-page"` setzen — Cloudflare beantwortet sonst Navigationen zu On-Demand-Routen mit der 404-Seite, ohne den Worker aufzurufen.
- Formularregeln: sichtbares `<label>` (Placeholder ist kein Label), passendes `autocomplete`, Fehler auf Feldebene mit `role="alert"` + `aria-describedby`, Erfolgsmeldung als `Alert`. Pflichtfeld-Markierung, falls gewünscht: `<span aria-hidden="true"> *</span><span class="sr-only">(Pflichtfeld)</span>` — `TextField` hat sie noch nicht.
- Browser-Validierung bleibt aktiv (kein `novalidate`); maßgeblich ist die serverseitige Zod-Prüfung.
- Submit-Button mit CTA-Text, darunter Mikro-Kopie zur Risikominimierung — beides aus der Copy-Phase.

### Content Collections (nur Blog)

```typescript
// apps/blog/src/content.config.ts (gekürzt)
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { defineCollection } from 'astro:content';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string().min(1).max(100),
    description: z.string().min(10).max(160),
    date: z.coerce.date(),
    lastmod: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    // … author, readTime, articleType, series, seriesOrder
  }),
});
export const collections = { blog };
```

- Ein Ordner pro Locale: `src/content/blog/<locale>/<slug>.mdx`, `entry.id` ist `<locale>/<slug>`.
- Abfragen nur über `getBlogPosts(locale)` / `getPostSlug(post)` aus `src/utils/blog-posts.ts` (filtert Drafts, sortiert nach Datum).
- Jeder Post braucht beide Locales — sonst bricht der Build ab (hreflang paart über den Slug).
- Rendern: `const { Content, headings } = await render(entry);`

### Tailwind v4

CSS-first, keine `tailwind.config.js`, Einbindung über `@tailwindcss/vite`. Grundlagen, OKLCH, Breakpoints, Patterns: [`tailwind.md`](../knowledge/tailwind.md).

Token-Ebenen im Repo:

| Datei | Inhalt |
|---|---|
| `shared/src/styles/variables.css` | `:root`-Primitive (`--color-neutral-*`, `--color-primary-*`) + semantische Tokens, `.dark`-Overrides (unlayered), Spacing, `--transition-fast` |
| `shared/src/styles/theme.css` | `@theme` registriert Tokens als Utilities (`bg-accent`, `text-text-secondary`, `border-border`, `rounded-md`); `@custom-variant dark` an `.dark` gebunden |
| `shared/src/styles/global.css` | Base-Styles, `:focus-visible`, `.skip-link`, `prefers-reduced-motion` |
| `apps/<app>/src/styles/app.css` | `@import "tailwindcss"`, Shared-Styles, Fontsource, `@source "../../../../shared/src"`, `@plugin "tailwindcss-animate"` |

Regeln:

- Neue Tokens aus Phase 2 in `variables.css` (inkl. `.dark`) **und** in `theme.css` (`@theme`) eintragen, damit Utilities entstehen. Neue Werte in OKLCH; bestehende nicht ohne Grund umformatieren.
- Semantische Utilities statt Rohfarben (`bg-accent`, nicht `bg-[oklch(…)]`). CSS-Variablen ohne Utility: `bg-(--color-x)` oder `bg-[var(--color-x)]` — die v3-Kurzform `bg-[--color-x]` funktioniert in v4 nicht.
- Mobile-first: ohne Präfix beginnen, dann `sm:` / `md:` / `lg:`.
- Kein Utility-Spam: wiederkehrende Kombinationen gehören in eine Komponente mit `cn()`-Varianten (wie `Button`), nicht kopiert in jede Seite. `@layer components` nur für Klassen, die keine Komponente sein können (z. B. Prose-Styles).
- Fluid Type (`clamp()`) nur für Display- und Heading-Größen, nie für Body-Text.

### Svelte 5 Islands

Nur für echte Interaktion (erlaubt ohne Diskussion: Theme Toggle, Mobile-Navigation, Accordion/FAQ, Formular-Feedback; Weiteres siehe [`performance.md`](../knowledge/performance.md#javascript-minimierung)). Muster für eine neue Island:

```svelte
<script lang="ts">
import { ChevronDown } from '@lucide/svelte';
import type { Snippet } from 'svelte';

let { label, id, children }: { label: string; id: string; children: Snippet } = $props();
let open = $state(false);
let panelId = $derived(`${id}-panel`);

function onkeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') open = false;
}
</script>

<svelte:window {onkeydown} />

<button type="button" aria-expanded={open} aria-controls={panelId} onclick={() => (open = !open)}>
  {label}
  <ChevronDown size={16} aria-hidden="true" />
</button>
<div id={panelId} hidden={!open}>{@render children()}</div>
```

- Runes: `$state`, `$derived`, `$effect`, `$props()`; Events als `onclick` (nicht `on:click`). Kein `export let`, kein `$:`, keine Stores — geteilter State in `.svelte.ts`.
- Icons nur aus `@lucide/svelte` (nicht `lucide-svelte`).
- Hydration: `client:idle` > `client:visible` >> `client:load`; `client:media` für viewport-abhängige Islands. Ausnahme im Bestand: `ThemeToggle` in der Navbar läuft mit `client:load`, weil sie sofort bedienbar sein muss.
- **Neue SSR-Abhängigkeit einer Island** → in `viteSsrConfig()` aufnehmen. Pakete der App: als Argument `viteSsrConfig(['paket'])`; Pakete von `@astro-v7/shared`: im Shared-Include als `'@astro-v7/shared > paket'`. Ein nicht auflösbarer Eintrag wird still verworfen und liefert 500 beim ersten Request (`Cannot read properties of null (reading 'function')`).

### Performance

Budget (Lighthouse, Core Web Vitals, Bundle- und Bildgrößen): [`performance.md`](../knowledge/performance.md#performance-budget) — Pflicht, nicht Ziel.

1. **Hero-/LCP-Bild:** `loading="eager"` + `fetchpriority="high"`, nie `lazy`. Alles unter dem Fold: `loading="lazy"`.
2. **Jedes Bild mit `width` + `height`** (verhindert CLS).
3. **Image-Service ist `noop`** (Cloudflare Workers hat kein Sharp): `<Image>` / `<Picture>` aus `astro:assets` konvertieren und skalieren nicht — `format`, `quality`, `widths` wirken nicht. Bilder kommen fertig optimiert (WebP, Zielgrößen) aus Phase 5.
4. **Fonts self-hosted** über `@fontsource/*` in `app.css` (nur benötigte Gewichte und Subsets, `font-display: swap` liefert Fontsource mit). Die CSP erlaubt nur `font-src 'self'`; ein externes Font-CDN braucht CSP-Erweiterung, Datenschutzklärung und `preconnect`.
5. **Prefetch** ist global aktiv (`prefetchAll`, Strategie `viewport`) — keine manuellen Prefetch-Links nötig.
6. **Cache-Header** in `public/_headers`.

### OG-Bilder

Jede App erzeugt ihre OG-Bilder vor dem Build (`build` = `pnpm generate:og && astro build`) mit `writeOgImages()` aus `@astro-v7/shared/utils/og` (Satori + resvg, nur Node, Inter 700 aus `@fontsource/inter`):

```typescript
// apps/starter/scripts/generate-og.ts
await writeOgImages(new URL('..', import.meta.url), 'Site-Name', [
  { file: 'home.png', title: '…', description: '…' },
  { file: 'de/home.png', title: '…', description: '…' },
]);
```

- Ausgabe: `public/og/<file>` (1200×630 PNG). Die Seite übergibt die absolute URL: `new URL('/og/de/contact.png', Astro.site).href`. Ohne `ogImage` fällt `BaseLayout` auf `/og/home.png` zurück.
- Neue Seite → Eintrag pro Locale in `scripts/generate-og.ts`. Blog-Posts werden automatisch aus dem Frontmatter erzeugt.

### Site-Files

Sitemap, robots.txt, security.txt, humans.txt und llms.txt über `@casoon/astro-site-files` mit `sitemapOptions()` / `securityTxt()` aus `shared/src/config/astro.ts`. On-Demand-Routen (`prerender = false`) haben keine Datei in `dist` — in `onDemandRoutes` der `astro.config.mjs` eintragen (Sitemap-Quelle und `knownRoutes` für post-audit). Details: [`seo.md`](../knowledge/seo.md#sitemap).

### Biome

Kein ESLint, kein Prettier. `pnpm check` (Lint + Format), `pnpm check:fix` (Autofix), einzelne Datei: `pnpm exec biome check apps/starter/src/components/HomePage.astro`. lint-staged lässt Biome bei jedem Commit laufen.

---

## Reihenfolge

Immer in dieser Reihenfolge. Kein Überspringen, kein paralleles Entwickeln.

```
 1. Bestand prüfen: Shared-Komponenten, Layouts, Tokens, i18n-Keys — gegen den Plan aus Phase 3
 2. Tokens aus Phase 2 in variables.css + theme.css (nur bei Bedarf, inkl. .dark)
 3. Layout nur erweitern (Props, head-Slot) — Skip-Link, SEO, Theme sind schon da
 4. Navbar (shared) + Footer (footer-Slot)
 5. Shared-Primitives erweitern statt duplizieren (Button, Card, Tag, TextField …)
 6. i18n-Keys in en.ts + de.ts anlegen
 7. Startseite — Abschnitt für Abschnitt, von oben
 8. Alle weiteren Seiten (Komponente + dünne Route pro Locale)
 9. Svelte-Islands, nur wo nötig
10. Formulare + Actions
11. Dark Mode in beiden Themes prüfen
12. OG-Einträge, Site-Files, onDemandRoutes
13. Content Collections — nur im Blog
14. Performance- und Accessibility-Audit
```

---

## Checks vor Phase 5

```bash
pnpm type-check          # astro check je App + tsc in shared
pnpm check               # Biome; pnpm check:fix für Autofix
pnpm build:starter       # bzw. build:blog / build — inkl. generate:og und post-audit
pnpm test:e2e:starter    # bzw. test:e2e:blog — läuft gegen den Build, vorher bauen
pnpm preview:starter     # manuelle Sichtprüfung
```

- **post-audit** (`@casoon/astro-post-audit`) läuft im Build und bricht bei Fehlern ab: Skip-Link, Canonical, OG-Bild, JSON-LD, HTML-Validierung, Fragment-Links, doppelte Titles/Descriptions.
- **E2E** (Starter gegen `wrangler dev`, Blog gegen statischen Server): axe-core mit 0 Violations (WCAG 2.2 AA), CSP, SEO, i18n, Kontaktformular, Theme.
- **Manuell:** Tab und Shift+Tab durch die ganze Seite, Enter/Space auf allen Controls, Escape schließt Overlays, VoiceOver (Mac: Cmd+F5), Zoom 200 % ohne Overflow, Kontrast in Chrome DevTools → Accessibility. Volle Liste: [`accessibility.md`](../knowledge/accessibility.md#testing-checkliste).
- **Struktur:** genau eine H1 pro Seite, keine übersprungenen Heading-Ebenen, Landmarks `header`, `nav`, `main`, `footer`.

**Kein Fortfahren mit Fehlern in TypeScript, Biome, Build oder E2E.**

---

## Übergang

→ Weiter mit [`05-assets.md`](05-assets.md). Übergib:

- Liste aller Bildplätze (Seite, Abschnitt, Zweck, Zielmaße, Seitenverhältnis, eager/lazy)
- Platzhalter, die noch ersetzt werden müssen (Bilder, Logo, Favicon)
- neue Einträge in `scripts/generate-og.ts`

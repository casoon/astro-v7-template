# Astro v7 — Internes Wissen

## Breaking Changes v7

| Alt (v6) | Neu (v7) |
|----------|----------|
| `entry.render()` | `render(entry)` (import aus `astro:content`) |
| `getEntryBySlug()` | `getEntry()` |
| `entry.slug` | `entry.id` |
| `src/content/config.ts` | `src/content.config.ts` |
| `<ViewTransitions />` | `<ClientRouter />` |
| `Astro.glob()` | `import.meta.glob()` |
| `import { z } from 'astro:content'` | `import { z } from 'astro/zod'` |
| `compressHTML: true` | `compressHTML: 'jsx'` (neuer Default) |
| `remark-gfm` manuell | GFM built-in (Sätteri) |
| `rehype-slug` manuell | Heading IDs built-in (Sätteri) |

## Reservierte Dateinamen

`src/fetch.ts` — reserviert für Advanced Routing. Umbenennen wenn vorhanden.

## Compiler-Strenge

Der Rust Compiler prüft unclosed HTML Tags. Alle non-void Elemente müssen geschlossen sein:
```html
<!-- ✅ -->
<div></div>
<p>Text</p>

<!-- ❌ Fehler in v7 -->
<div>
<p>Text
```

## Whitespace zwischen Inline-Elementen

`compressHTML: 'jsx'` (Default) kann Whitespace zwischen Inline-Elementen entfernen.
```astro
<!-- Workaround wenn Leerzeichen nötig -->
<span>Wort</span>{" "}<span>Wort</span>
```

## Content Collections

Im Repo nur im Blog: `apps/blog/src/content.config.ts`, Collection `blog`, ein Ordner pro Locale (`src/content/blog/en/<slug>.mdx`, `…/de/<slug>.mdx` → `entry.id` = `<locale>/<slug>`).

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
    draft: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
    // … author, readTime, articleType, series, seriesOrder
  }),
});

export const collections = { blog };
```

```astro
---
import { render } from 'astro:content';
import { getBlogPosts, getPostSlug } from '../utils/blog-posts';

// Posts einer Locale, ohne Drafts, nach `date` absteigend
const posts = await getBlogPosts(locale);
const slug = getPostSlug(posts[0]);   // id ohne Locale-Präfix

// Rendern (v7: render() nicht entry.render())
const { Content, headings } = await render(posts[0]);
---
<Content />
```

Nicht direkt `getCollection('blog')` filtern: `getBlogPostStaticPaths()` prüft zusätzlich, dass jeder Post in allen Locales existiert, und bricht sonst den Build ab.

## Astro Actions

Im Starter: `apps/starter/src/actions/contact.ts`, exportiert über `src/actions/index.ts` (`export const server = { submitContactForm }`).

```typescript
// apps/starter/src/actions/contact.ts (gekürzt)
import { z } from 'astro/zod';
import { defineAction } from 'astro:actions';

const contactMessageSchema = z.object({
  name: z.string().min(1, { error: 'Name is required' }).max(100),
  email: z.email('Invalid email format'),   // Zod v4
  subject: z.string().min(1, { error: 'Subject is required' }).max(200),
  message: z.string().min(1, { error: 'Message is required' }).max(5000),
});

export const submitContactForm = defineAction({
  accept: 'form',
  input: contactMessageSchema.extend({
    website: z.string().max(200).optional(),   // Honeypot
  }),
  handler: async ({ website, ...message }) => {
    if (website) return { delivered: true };
    // Stub: gibt false zurück → Seite zeigt Demo-Hinweis. Hier den Mail-Provider anbinden.
    return { delivered: await deliverContactMessage(message) };
  },
});
```

```astro
---
// Kontaktseiten: prerender = false (der POST braucht das Action-Ergebnis)
import { actions, isInputError } from 'astro:actions';
const result = Astro.getActionResult(actions.submitContactForm);
const inputError = result?.error && isInputError(result.error) ? result.error.fields : undefined;
---
{result && !result.error && <p>{result.data.delivered ? tr('contact.success') : tr('contact.demoNotice')}</p>}
<form method="POST" action={actions.submitContactForm}>
  <!-- ... -->
</form>
```

## i18n

Konfiguration zentral in `baseAstroConfig` (`shared/src/config/astro.ts`):

```typescript
i18n: {
  defaultLocale: 'en',
  locales: ['en', 'de'],
  routing: {
    prefixDefaultLocale: false,  // en: /, de: /de/
  },
}
```

Übersetzungen pro App in `src/i18n/`: `en.ts` definiert die Keys, `de.ts` nutzt `satisfies Record<keyof typeof en, string>`. Fehlende oder falsch geschriebene Keys lassen `astro check` scheitern.

```typescript
// apps/*/src/i18n/index.ts
import { createTranslator } from '@astro-v7/shared/utils/i18n';
import de from './de.js';
import en from './en.js';

export const t = createTranslator<keyof typeof en>({ en, de });

// Verwendung: const tr = t(locale); tr('contact.title')
```

Pfad-Helfer aus `@astro-v7/shared/utils/i18n`: `localePath()`, `switchLocalePath()`, `getLocaleFromPath()`. Gleicher Slug in allen Locales (`/contact/` ↔ `/de/contact/`), keine lokalisierten Slugs.

## Sätteri Markdown

Neuer Default-Prozessor in v7. Built-in:
- GFM (GitHub Flavored Markdown) — **kein** `remark-gfm` nötig
- Heading IDs — **kein** `rehype-slug` nötig

Beide Plugins nicht mehr installieren — sie verursachen Doppelverarbeitung.

## ClientRouter (View Transitions)

Im Template nicht eingebunden (`theme-init.js` hört aber bereits auf `astro:after-swap`).

```astro
---
import { ClientRouter } from 'astro:transitions';
---
<head>
  <ClientRouter />
</head>
```

Script-Pitfalls:
- `astro:page-load` + `data-astro-rerun` **nicht** kombinieren (doppelte Ausführung)
- `classList.add('a b')` → `classList.add('a', 'b')` (separate Argumente)

## Zod v4 (in diesem Projekt)

```typescript
// ✅ Zod v4
z.email()
z.url()
z.uuid()
z.int()
z.float()

// ❌ Zod v3 Syntax (nicht kompatibel)
z.string().email()
z.string().url()
```

## site-files

Sitemap, robots.txt, security.txt, humans.txt, llms.txt über `@casoon/astro-site-files` (ersetzt `@casoon/astro-sitemap` + `@casoon/astro-crawler-policy`), Optionen über `sitemapOptions()` / `securityTxt()` aus `shared/src/config/astro.ts`. Beispiel: [`seo.md`](seo.md#sitemap).

## CSP & Scripts

CSP unter `security.csp` in `shared/src/config/astro.ts` (ein Top-Level-`csp` wird still ignoriert). Scripts per SHA-256-Hash oder `'self'`, `font-src`/`img-src`/`connect-src` nur `'self'` (+ `data:` bei Bildern). Externe Ressourcen brauchen eine Direktive in der `astro.config.mjs` der App.

- Keine ausführbaren Inline-Scripts im `<head>`: Astro setzt das CSP-`<meta>` dahinter, sie liefen ungeschützt — stattdessen Datei in `public/` (Muster: `theme-init.js`).
- `is:inline`- und `define:vars`-Scripts werden nicht gehasht und im `<body>` blockiert. Gebündelte `<script>`-Tags oder Svelte-Islands verwenden.
- Inline-Event-Handler (`onclick="…"`) werden ebenfalls blockiert.
- `e2e/*/csp.spec.ts` schlägt bei jeder Verletzung fehl.

## Icons

```
Verwende: @lucide/svelte
Nicht:    lucide-svelte (deprecated)
```

```svelte
<script>
  import { ArrowRight, Check } from '@lucide/svelte';
</script>
<ArrowRight size={20} />
```

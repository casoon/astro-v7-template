# Performance — Internes Wissen

## Performance Budget

```yaml
lighthouse:
  performance:      90
  accessibility:   100
  best_practices:   95
  seo:             100

core_web_vitals:
  LCP: "< 2.5s"
  INP: "< 200ms"
  CLS: "< 0.1"

bundle:
  initial_js:  "< 50kb gzipped"
  initial_css: "< 20kb gzipped"
  total_js:    "< 200kb gzipped"

bilder:
  hero_webp:  "< 200kb"
  body_webp:  "< 100kb"
  thumbnail:  "< 30kb"
```

## Astro Performance-Vorteile

Astro sendet standardmäßig **0 KB JavaScript** — außer für explizit markierte Islands.

```astro
<!-- Kein JS — statisches HTML -->
<MyComponent />

<!-- Mit JS — nur wenn nötig -->
<MyComponent client:idle />    <!-- nach idle -->
<MyComponent client:visible /> <!-- wenn sichtbar -->
<MyComponent client:load />    <!-- sofort (vermeiden) -->
<MyComponent client:media="(max-width: 768px)" />
```

Priorität: `client:idle` > `client:visible` >> `client:load`

## Bilder

### Astro Image Component

Der Image-Service ist `noop` (`image.service` in `shared/src/config/astro.ts`; Cloudflare Workers hat kein Sharp). `<Image>` / `<Picture>` setzen `width`/`height`, `loading`, `fetchpriority` und hashen Dateien aus `src/assets/` — sie **konvertieren, skalieren und komprimieren nicht**. `format`, `quality`, `formats` und `widths` wirken nicht. Bilder fertig optimiert (WebP, Zielgrößen) ins Repo legen; mehrere Breiten als eigene Dateien erzeugen und per `srcset` einbinden.

```astro
---
import { Image, Picture } from 'astro:assets';
import heroImg from '../assets/hero.webp';   // vorher konvertiert
---

<!-- Statisches Bild: Image -->
<Image
  src={heroImg}
  alt="Beschreibender Alt-Text"
  width={1200}
  height={630}
  loading="eager"      <!-- hero: eager -->
  fetchpriority="high" <!-- LCP-Bild: high -->
/>

<!-- Responsiv: Breiten vorab als Dateien erzeugen (noop-Service skaliert nicht) -->
<img
  src="/images/hero-1200.webp"
  srcset="/images/hero-400.webp 400w, /images/hero-800.webp 800w, /images/hero-1200.webp 1200w"
  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 80vw, 1200px"
  width="1200"
  height="630"
  alt="..."
  loading="lazy"
/>
```

### Konvertierung zu WebP

Referenz: `image-to-webp` Skill für batch conversion.

```bash
# Einzelbild
cwebp -q 85 input.jpg -o output.webp

# Verzeichnis (bash loop)
for f in src/assets/*.jpg; do
  cwebp -q 85 "$f" -o "${f%.jpg}.webp"
done
```

### Lazy Loading

```astro
<!-- Unter dem Fold: lazy -->
<Image src={...} alt="..." loading="lazy" />

<!-- Kritischer Pfad / Hero: eager -->
<Image src={hero} alt="..." loading="eager" fetchpriority="high" />
```

## Fonts

### Self-hosted über Fontsource

Keine Google Fonts / externen Font-CDNs: Die CSP erlaubt nur `font-src 'self'`. Schriften kommen über `@fontsource/*` und werden in `apps/*/src/styles/app.css` importiert — nur benötigte Gewichte und Subsets:

```css
/* apps/blog/src/styles/app.css */
@import "@fontsource/inter/latin-400.css";
@import "@fontsource/inter/latin-600.css";
@import "@fontsource/inter/latin-700.css";
@import "@fontsource/lora/latin-400.css";
@import "@fontsource/lora/latin-700.css";
@import "@fontsource/fira-code/latin-400.css";
```

Variable Fonts (`@fontsource-variable/*`) sind eine Option, wenn viele Gewichte gebraucht werden. Ein externes Font-CDN bräuchte CSP-Erweiterung, Datenschutzklärung und `preconnect`.

### Font Display Swap

Fontsource liefert `font-display: swap` bereits mit. Bei eigenen `@font-face`-Regeln:

```css
@font-face {
  font-family: 'Inter';
  font-display: swap;  /* FOUT statt FOIT */
  /* ... */
}
```

### Preload kritische Fonts

Fontsource-Dateien landen gehasht unter `/_astro/` — ein Preload braucht die gebaute URL (z.B. per `import interUrl from '@fontsource/inter/files/inter-latin-700-normal.woff2?url'`). Nur für die eine Schrift über dem Fold, sonst weglassen.

## JavaScript Minimierung

```
Grundregel: Kein JS ohne konkreten Interaktions-Bedarf.

✅ Erlaubt ohne Diskussion:
  - Theme Toggle (Dark Mode)
  - Mobile Navigation Toggle
  - Accordion / FAQ
  - Smooth Scroll
  - Form Validation Feedback

⚠️ Nur mit Begründung:
  - Animationen (besser: CSS)
  - Parallax (oft CLS-Ursache)
  - Infinite Scroll
  - Live Search

❌ Nicht nötig:
  - jQuery
  - Lodash/Underscore
  - Moment.js (→ Intl API)
  - Große Chart-Libraries für einfache Diagramme
```

## CSS Performance

```css
/* Vermeiden: teurer Selektor */
* { box-sizing: border-box; }  /* Global OK, aber sparsam */

/* Will-change nur wenn wirklich animiert */
.animated-element {
  will-change: transform;  /* Nur während Animation, danach entfernen */
}

/* Content-visibility für lange Listen */
.card-list-item {
  content-visibility: auto;
  contain-intrinsic-size: 0 300px;  /* geschätzte Höhe */
}
```

## Critical CSS

`build.inlineStylesheets: 'auto'` (in `baseAstroConfig`): Astro inlined kleine Stylesheets ins HTML, größere bleiben gehashte Dateien unter `/_astro/`. Inline-`<style>` sind per CSP-Hash erlaubt.

## Layout Shift (CLS) vermeiden

```astro
<!-- Immer width + height angeben -->
<img src="..." alt="..." width="1200" height="630" />
<Image src={...} width={1200} height={630} alt="..." />

<!-- Aspect Ratio für responsive Bilder -->
<div class="aspect-video">
  <img class="w-full h-full object-cover" ... />
</div>

<!-- Skeleton für dynamischen Content -->
<div class="h-48 animate-pulse bg-neutral-200 rounded" aria-hidden="true" />
```

## Prefetch & Preload

Prefetch ist global aktiv (`prefetch: { prefetchAll: true, defaultStrategy: 'viewport' }` in `baseAstroConfig`) — keine manuellen `<link rel="prefetch">` für interne Links. Einzelne Links abweichend: `data-astro-prefetch="hover"` bzw. `"false"`.

```astro
<!-- Preload für das LCP-Bild -->
<link rel="preload" as="image" href="/hero.webp" />
```

## Caching Headers (Cloudflare)

Gesetzt in `apps/*/public/_headers` . Cloudflare wendet **alle** passenden Regeln an und verkettet doppelte Header mit Komma — spezifische Regeln entfernen den geerbten Wert deshalb zuerst mit `! Cache-Control`:

```
# Gehashte Assets (/_astro/*): dauerhaft cachen
Cache-Control: public, max-age=31536000, immutable

# Bilder aus public/ (ohne Hash im Namen, auch /og/*): 1 Tag
Cache-Control: public, max-age=86400

# HTML: Browser revalidiert immer, Cloudflare-Edge cached 1 h
Cache-Control: no-cache, s-maxage=3600

# API: kein Cache
Cache-Control: no-store
```

## Monitoring

```bash
# Lokal
pnpm build
pnpm preview
# → Chrome DevTools → Lighthouse

# Bundle-Analyse
pnpm build
# → dist/client/_astro/ → Dateigrößen prüfen
```

## Häufige Performance-Fallen

```
❌ hero-bild mit loading="lazy"
   → LCP steigt massiv. Hero immer eager + fetchpriority="high"

❌ Viele kleine Requests statt einer Datei
   → HTTP/2 hilft, aber weniger ist besser

❌ Render-blocking JS im <head>
   → Astro macht das richtig by default, nicht überschreiben
     (einzige Ausnahme: public/theme-init.js läuft bewusst synchron gegen Theme-Flackern)

❌ Google Fonts / externe Font-CDNs
   → Self-hosted über @fontsource (CSP: font-src 'self')

❌ Unoptimierte SVGs
   → SVGs mit SVGO optimieren, oder einfaches inline SVG

❌ Zu viele Web Fonts (> 2-3)
   → Jeder Font ist ein Request. Variable Fonts nutzen.
```

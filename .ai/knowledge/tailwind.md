# Tailwind v4 — Internes Wissen

## CSS-first Ansatz

Tailwind v4 hat keine `tailwind.config.js` mehr. Alles in CSS:

```css
@import "tailwindcss";

@theme {
  /* Hier alle Anpassungen */
  --color-primary: oklch(0.55 0.18 250);
  --font-display: "Inter Variable", system-ui, sans-serif;
}
```

Im Repo: `apps/*/src/styles/app.css` importiert `tailwindcss`, dann `@astro-v7/shared/styles/global` und `…/theme`, die `@fontsource`-Schriften und scannt `shared/src` per `@source`. Eigene Tokens gehören nicht hierher, sondern in `shared/src/styles/` (siehe Design Token System).

## OKLCH Farben

OKLCH ist der Standard für neue Design Tokens in diesem Projekt. Bestehende Werte nicht ohne Grund umformatieren.

```
oklch(L C H)
  L = Helligkeit (0-1)
  C = Chroma / Sättigung (0-0.4)
  H = Hue / Farbton (0-360)

Wichtig:
  - Gleiche L-Werte → gleiche wahrgenommene Helligkeit (unabhängig vom Farbton)
  - Deshalb ideal für konsistente Farbpaletten
  - Einfache Dark-Mode-Anpassung via L-Wert
```

Beispiel-Palette aufbauen:
```css
/* Primär-Palette (gleicher Hue, verschiedene L/C) */
--color-primary-50:  oklch(0.95 0.03 250);
--color-primary-100: oklch(0.90 0.06 250);
--color-primary-200: oklch(0.80 0.10 250);
--color-primary-300: oklch(0.70 0.14 250);
--color-primary-400: oklch(0.60 0.18 250);
--color-primary-500: oklch(0.55 0.20 250);  /* Basis */
--color-primary-600: oklch(0.45 0.18 250);
--color-primary-700: oklch(0.38 0.15 250);
--color-primary-800: oklch(0.30 0.10 250);
--color-primary-900: oklch(0.20 0.06 250);
```

## Vite Plugin (statt PostCSS)

```typescript
// apps/*/astro.config.mjs
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  vite: {
    plugins: [tailwindcss()],
  },
});
```

## Design Token System

Drei Ebenen, verteilt auf drei Dateien in `shared/src/styles/`:

| Datei | Inhalt |
|-------|--------|
| `variables.css` | `:root`: Primitive (`--color-neutral-50…950`, `--color-primary-50…900`, `--color-success/-warning/-error/-info`), semantische Tokens, Spacing, Radius, Schatten, Motion, z-index, Komponenten-Tokens; `.dark`-Overrides (unlayered) |
| `theme.css` | `@custom-variant dark` und `@theme` mit den semantischen Tokens als **aufgelöste Light-Werte** → Utilities wie `bg-bg`, `text-text-secondary`, `bg-accent`, `border-border`, `rounded-md` |
| `global.css` | Base-Styles, `:focus-visible`, `.skip-link`, Reduced Motion für die `props-*`-Demos |

```css
/* variables.css — Ebene 1: Primitive (nie direkt in Komponenten) */
:root {
  --color-neutral-50: oklch(98% 0 0);
  --color-neutral-900: oklch(18% 0 0);
  --color-primary-600: oklch(48% 0.16 220);

  /* Ebene 2: Semantisch */
  --color-bg: var(--color-neutral-50);
  --color-text: var(--color-neutral-900);
  --color-accent: var(--color-primary-600);

  /* Ebene 3: Komponenten */
  --card-radius: var(--radius-xl);
  --button-radius: var(--radius-md);
}

/* theme.css — Light-Werte noch einmal, aufgelöst, damit Tailwind Utilities erzeugt */
@theme {
  --color-bg: oklch(98% 0 0);
  --color-text: oklch(18% 0 0);
  --color-accent: oklch(48% 0.16 220);
}
```

Die Light-Werte stehen **doppelt** (`variables.css` und `theme.css`): Jede Änderung an einem semantischen Light-Wert in beiden Dateien nachziehen. Neue semantische Tokens in `:root`, `.dark` **und** `@theme` eintragen.

Utilities statt Rohfarben (`bg-accent`, nicht `bg-[oklch(…)]`). CSS-Variablen ohne eigene Utility in Tailwind v4 als `bg-(--color-x)` oder `bg-[var(--color-x)]` — die v3-Kurzform `bg-[--color-x]` funktioniert nicht.

## Dark Mode

Ausschließlich class-based (`.dark` auf `<html>`), kein `@media (prefers-color-scheme)` im CSS. `public/theme-init.js` setzt die Klasse vor dem ersten Paint (gespeicherte Wahl aus Cookie/localStorage, sonst Systemeinstellung), `ThemeToggle.svelte` schaltet um.

```css
/* theme.css — dark:-Utilities folgen der Klasse, nicht der Systemeinstellung */
@custom-variant dark (&:where(.dark, .dark *));

/* variables.css — unlayered, gewinnt gegen @layer theme */
.dark {
  --color-bg: var(--color-neutral-950);
  --color-text: var(--color-neutral-50);
  --color-accent: var(--color-primary-400);
}
```

Für jede semantische Farbe eine Dark-Variante in `.dark` definieren.

## Motion Tokens

Im Template (`variables.css`):

```css
:root {
  --transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-base: 200ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-slow: 300ms cubic-bezier(0.4, 0, 0.2, 1);
}
```

Zusätzliche Easing-Tokens nur bei Bedarf ergänzen, z.B.:

```css
:root {
  --ease-out:    cubic-bezier(0, 0, 0.2, 1);
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

Reduced Motion: `shared/src/styles/global.css` enthält einen globalen Reset — bei `prefers-reduced-motion: reduce` springen alle Animationen und Transitions (auch View Transitions) sofort in den Endzustand, Smooth Scrolling ist aus. Eigene Regeln braucht nur, was **ohne** Animation unsichtbar bliebe (Startzustand `opacity: 0`, verschobenes `transform`), siehe [`accessibility.md`](accessibility.md) → Animationen.

## Responsive Design

Mobile-first (immer ohne Prefix beginnen):

```html
<!-- ✅ Mobile-first -->
<div class="text-sm md:text-base lg:text-lg">

<!-- ❌ Desktop-first (nicht in diesem Projekt) -->
<div class="text-lg lg:text-base md:text-sm">
```

Breakpoints:
```
sm:  640px
md:  768px
lg:  1024px
xl:  1280px
2xl: 1536px
```

## Container

```html
<!-- Zentrierter Container -->
<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
```

## Komponenten-Klassen (nicht Utility-Spam)

Statt 15 Utilities inline, Klassen in `@layer components`:

```css
@layer components {
  .section {
    @apply py-16 md:py-24 lg:py-32;
  }
  
  .section-title {
    @apply text-3xl font-bold tracking-tight sm:text-4xl;
  }
  
  /* nur Blog: @tailwindcss/typography ist dort eingebunden */
  .prose-custom {
    @apply prose prose-lg max-w-none
           prose-headings:font-bold
           prose-a:text-accent;
  }
}
```

## Typografie-Skala

```css
@theme {
  /* Fluid Type (clamp) */
  --text-display: clamp(2.5rem, 5vw + 1rem, 5rem);
  --text-h1:      clamp(2rem, 4vw + 0.5rem, 3.5rem);
  --text-h2:      clamp(1.5rem, 3vw + 0.5rem, 2.5rem);
  --text-h3:      clamp(1.25rem, 2vw + 0.25rem, 1.875rem);
  --text-body:    1rem;
}
```

Body-Text nicht mit Viewport-Breite skalieren. Fluid Type nur für echte Display- und Heading-Größen einsetzen.

## Häufige Patterns

### Flex Center
```html
<div class="flex items-center justify-center gap-4">
```

### Grid Responsive
```html
<div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
```

### Aspect Ratio
```html
<div class="aspect-video overflow-hidden rounded-lg">
  <img class="h-full w-full object-cover" ...>
</div>
```

### Visually Hidden (Accessibility)
```html
<span class="sr-only">Für Screenreader</span>
```

### Focus Visible
```html
<button class="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
```

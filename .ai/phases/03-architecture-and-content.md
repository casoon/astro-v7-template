# Phase 3 — Architektur & Inhalt

**Rollen** (Haltung und Prüffragen: [`../roles.md`](../roles.md)): UX Lead, UI Designer, Senior Astro Architect, SEO Specialist, Accessibility & Performance Engineer, Conversion Specialist, Copywriter, Brand Strategist
**Input:** Creative Direction aus Phase 2 (Brand Foundation, Tonalität, Tokens), Persona, Ziele und Einwände aus dem Interview (Phase 1)
**Wissen:** [`copywriting`](../knowledge/copywriting.md) · [`conversion`](../knowledge/conversion.md) · [`seo`](../knowledge/seo.md) · [`accessibility`](../knowledge/accessibility.md) · [`performance`](../knowledge/performance.md) · [`tailwind`](../knowledge/tailwind.md) · [`astro`](../knowledge/astro.md)

---

## Ziel der Phase

Bevor eine Zeile Code entsteht, ist festgelegt: welche Seiten es gibt, wie Nutzer sich bewegen, welche Geschichte die Startseite erzählt, welche Komponenten gebraucht werden, wie SEO, i18n, Accessibility und Performance aufgebaut sind — und welcher Text auf jeder Seite steht. Architektur und Copy entstehen zusammen: Jeder Abschnitt hat eine Aufgabe, eine Emotion, einen Conversion-Beitrag und den fertigen Text dafür.

### Template-Fakten (gelten vor jedem generischen Beispiel)

Bei Widerspruch zwischen Beispielen in diesem Prompt oder im `knowledge/` und den Projektdateien gelten die Projektdateien (`CLAUDE.md`, `shared/src/config/astro.ts`).

- Monorepo: `apps/starter` (Landing Page, Kontaktformular, i18n), `apps/blog` (MDX, Content Collections, RSS), `shared/` (`@astro-v7/shared`: Tokens, Styles, `BaseLayout`, UI-Komponenten, Config-Helfer, Utils). Apps importieren nur aus `@astro-v7/shared`, nie voneinander. Gemeinsames nach `shared/`, app-spezifische Seiten und Actions bleiben in der App.
- Locales: `en` ist Default **ohne** Präfix (`/`, `/contact/`), `de` unter `/de/`. `trailingSlash: 'always'`. Beides zentral in `baseAstroConfig`.
- Blog-Content: `src/content/blog/<locale>/<slug>.mdx`, `entry.id` = `<locale>/<slug>`. Jeder Post existiert in beiden Locales **mit gleichem Slug** (`/blog/welcome/` ↔ `/de/blog/welcome/`) — sonst bricht der Build. Abfrage über `getBlogPosts(locale)` / `getPostSlug(post)` (`src/utils/blog-posts.ts`).
- Sitemap, robots.txt, llms.txt, security.txt: `@casoon/astro-site-files` mit `sitemapOptions()` aus `shared/src/config/astro.ts` (hreflang-Paare, keine `priority`/`changefreq`). On-demand-Routen (`prerender = false`, z. B. `/contact/`, `/de/contact/`) müssen in der App-Config explizit als Sitemap-Quelle gelistet werden.
- Meta, Canonical, hreflang (inkl. `x-default` = `en`) und JSON-LD (Organization, WebSite, WebPage, Article) erzeugt `shared/src/layouts/BaseLayout.astro` über `@casoon/astro-structured-data`. Es gibt keine eigene `PageSEO.astro`.
- Kontaktseiten sind `prerender = false` (Astro Action); Zustellung ist ein Stub.

---

## Teil A — Architektur

### A1 Seiten-Inventar

Alle Seiten definieren, bevor Code entsteht:

```yaml
seiten:
  - route: "/"                # Default-Locale ohne Präfix; de-Pendant unter /de/
    meta_title: ""            # max 60 Zeichen, Focus Keyword enthalten
    meta_description: ""      # max 160 Zeichen, Handlungsaufforderung enthalten
    primaeres_ziel: ""        # Das eine Ding, das der Nutzer tun soll
    primaerer_cta: ""         # Exakter CTA-Text (aus B5)
    sekundaerer_cta: ""       # Optional: zweites Angebot
    zielgruppe_segment: ""    # Wer kommt auf diese Seite?
    bewusstseinsstufe: ""     # problem-unbewusst | problem-bewusst | loesungs-bewusst | produkt-bewusst | kaufbereit
    seo_focus_keyword: ""
    seo_keywords: []          # sekundäre Keywords
    json_ld: []               # welche Schemas (A9)
    abschnitte:
      - name: "Hero"
        aufgabe: "Sofortiger Relevanz-Check"
        komponenten: []
        conversion_beitrag: "Primärer CTA sichtbar"
      - name: "Problem"
        aufgabe: "Schmerzpunkt benennen, Empathie erzeugen"
        komponenten: []
        conversion_beitrag: "Nutzer fühlt sich verstanden → bleibt"
      # ...
```

Ziel und CTA pro Seite richten sich nach der Bewusstseinsstufe → [`conversion.md` § Conversion nach Bewusstseinsstufe](../knowledge/conversion.md). Primäre, sekundäre, tertiäre Conversion pro Seite festlegen → [`conversion.md` § Conversion-Hierarchie](../knowledge/conversion.md).

### A2 Navigation

```yaml
navigation:
  primaer:
    - label: ""
      route: ""
      sichtbar_ab: ""          # immer | ab md | nur mobile
    - label: "[CTA in Nav]"
      route: ""
      stil: "highlight"         # primärer Button in der Navbar
  zusatz: [language-switcher, theme-toggle]
  footer:
    spalte_1_marke: [logo, kurzbeschreibung, social_links]
    spalte_2_links: [{ label: "", route: "" }]
    spalte_3_legal: [Impressum, Datenschutz]   # Kundenprojekt; das Template hat keine Legal-Seiten
```

### A3 Nutzerpfade

Die 3 wichtigsten Reisen durch die Website:

```
PFAD 1: [Nutzertyp — z.B. "Kaufbereiter Direktbesucher"]
  Kontext:    [Kommt direkt, kennt das Angebot, sucht Bestätigung]
  Route:      / → /contact/
  Kritische Entscheidung: [Wo verliert man diesen Nutzer, wenn die Website schlecht ist?]
  Optimierung: [Was macht die Konversion dieses Pfads wahrscheinlicher?]

PFAD 2: [z.B. "Skeptischer Rechercheur" — kommt über Google, vergleicht Anbieter]
  Route:      / → Features → Testimonials → Kontakt
  Kritische Entscheidung / Optimierung: [...]

PFAD 3: [z.B. "Empfehlungsempfänger" — Vertrauen teilweise vorhanden]
  Route:      / → Über uns → Kontakt
  Kritische Entscheidung / Optimierung: [...]
```

### A4 Scroll-Dramaturgie (Startseite)

Die Startseite erzählt eine Geschichte; jeder Abschnitt hat eine emotionale Funktion und eine Messgröße. Pixelangaben nur für den Hero (erster Viewport); der Rest ergibt sich aus dem Inhalt.

| # | Abschnitt | Aufgabe | Emotion | Elemente / Format | Metrik |
|---|---|---|---|---|---|
| 1 | **Hero / Hook** (erster Viewport, ~600px) | „Bin ich hier richtig?“ | Erkenntnis — „Genau das suche ich“ | Headline, Subline, primärer CTA above the fold, Social-Proof-Zeile, Bild-Slot | Bounce Rate |
| 2 | **Problem** | „Ich werde verstanden.“ Schmerz benennen, ohne zu moralisieren | Empathie, Erleichterung | Text-Block / Liste / Cards / Statement. Kurz: 2–4 Elemente | Scroll-Depth |
| 3 | **Lösung** | Das Versprechen — was verändert sich? | Hoffnung, Klarheit, Aufatmen | Nutzen statt Features; Feature-Grid / Prozess / Statement + Bild; sekundärer CTA | Klicks sekundärer CTA |
| 4 | **Beweis** | Einwände durch reale Bestätigung entkräften | Sicherheit, Vertrauen | Testimonials, Zahlen, Logos, Case Studies; Karten / Zähler / Quote | Zeit im Abschnitt |
| 5 | **Details** (für Skeptiker) | Vollständige Information | Gewissheit, Kompetenz | FAQ, Prozess, Features im Detail, Preise; Accordion / Timeline / Tabelle | FAQ-Interaktionen |
| 6 | **Finale Conversion** | Letzte Barriere senken, Handlung auslösen | Leichtigkeit — „Das kann ich tun“ | CTA + Risikominimierung + letzter Beweis; CTA-Block mit Hintergrund-Kontrast | Conversions |

Hero-Layout bewusst wählen und begründen:

```
A. Bild rechts, Text links (klassisch)
B. Vollbild-Background, Text zentriert (dramatisch)
C. Text oben, Bild darunter (mobile-first)
ENTSCHEIDUNG: [A/B/C] weil [Begründung]
```

Bild-Slots hier nur benennen (ID, Position, Aufgabe, Emotion); die Bildmatrix entsteht in Phase 5 (`05-assets.md`).

### A5 Layout-Patterns

**Grid** — volle Breite und zentrierter Inhalt über benannte Linien:

```css
.section-grid {
  display: grid;
  grid-template-columns: [full-start] 1fr [content-start] min(var(--container-xl), 100%) [content-end] 1fr [full-end];
}
.full-bleed { grid-column: full; }                                   /* z.B. Hintergrundfarbe */
.content    { grid-column: content; padding-inline: var(--section-px); }
```

**Container Queries** (`container-type: inline-size` am Wrapper, `@container (min-width: …)` an der Komponente) verwenden, wenn eine Komponente in verschiedenen Kontexten (Sidebar und Main) erscheint oder Grid-Karten sich nach verfügbarem Platz richten sollen. **Nicht** für einfache Spaltenwechsel der Seite — dafür bleiben Media Queries besser.

**Responsive pro Komponente festlegen:**

```
MOBILE  (< 640px):    alles gestapelt, Hamburger/Drawer, Bilder volle Breite, Touch-Targets ≥ 44px
TABLET  (640–1024px): 2-spaltige Grids, Navigation oft noch Hamburger oder reduziert
DESKTOP (> 1024px):   3–4-spaltige Grids, vollständige Navigation, Sidebar-Layouts möglich
```

**Dark Mode mitdenken** (Umschaltung über `.dark`-Klasse, siehe [`tailwind.md` § Dark Mode](../knowledge/tailwind.md)):
- Surfaces: Light weiß/hellgrau; Dark dunkelgrau, fast schwarz — **nicht** reines Schwarz (zu hart).
- Schatten: Light subtile Drop Shadows; Dark keine Shadows, stattdessen Borders oder erhöhte Flächen.
- Illustrationen, die dunkel seltsam wirken: Opazität leicht reduzieren (`.dark img.illustration { opacity: 0.85; }`).

**Tokens:** keine neuen Werte erfinden — die drei Ebenen (Primitive → Semantisch → Komponente) aus Phase 2 liegen in `shared/src/styles/variables.css` und `theme.css`; Aufbau siehe [`tailwind.md`](../knowledge/tailwind.md).

### A6 Komponentenplan

Erst prüfen, was `shared/src/components/` schon liefert, dann nur das Fehlende planen.

| Bedarf | Im Template vorhanden | Neu (Kundenprojekt, generisch) |
|---|---|---|
| UI-Primitive | `Button`, `Card`, `Tag`, `Alert`, `TextField`, `Textarea` | Varianten ergänzen statt Duplikate |
| Layout | `BaseLayout` (Meta, JSON-LD, hreflang, Skip-Link), `Navbar`, `ThemeToggle.svelte` (`client:load`) | `Footer`, `LanguageSwitcher` |
| Blog | `ReadingProgress.svelte`, `TableOfContents.svelte` (`client:idle`) | — |
| Sections | Startseiten-Inhalt steckt in `apps/*/src/components/HomePage.astro` | `Hero`, `Features`, `Testimonials`, `FAQ`, `CTA` |

Richtwerte für Varianten:

```yaml
Button:       { varianten: [primary, secondary, ghost, link], groessen: [sm, md, lg], props: [href, type, disabled, variant, size] }
Card:         { varianten: [default, bordered, elevated], slots: [header, content, footer] }
Badge/Tag:    { varianten: [default, primary, success, warning, error] }
Input:        { typen: [text, email, tel, textarea], props: [label, hint, error, required] }
Navbar:       { features: [logo, links, cta-button, mobile-toggle, language-switcher, theme-toggle], sticky: true }
Footer:       { spalten: [marke, links, legal] }
Hero:         { varianten: [image-right, full-background, split] }
Features:     { varianten: [grid-3, grid-2, list-with-image] }
Testimonials: { varianten: [cards, single-quote, carousel] }
FAQ:          { varianten: [accordion, two-column] }
CTA:          { varianten: [centered, split, full-width] }
```

Jede neue Komponente vollständig spezifizieren:

```yaml
komponente: "Hero"
datei: "apps/starter/src/components/sections/Hero.astro"   # oder shared/src/components/, wenn beide Apps sie nutzen
props:
  - { name: headline, typ: string, required: true }
  - { name: subline,  typ: string, required: false }
  - { name: ctaText,  typ: string, required: true }
  - { name: ctaHref,  typ: string, required: true }
varianten: []
accessibility: ["h1, einmalig pro Seite", "beschreibender Link-Text am CTA"]
seo: ["H1 enthält primäres Keyword", "Subline unterstützt Snippet"]
```

**Ordnerstruktur:** Das Template ist flach (`apps/*/src/{actions,components,i18n,layouts,pages,styles}`, Blog zusätzlich `content/blog/<locale>/`, `content.config.ts`, `utils/`). Für Kundenprojekte mit vielen Sections ist eine Unterteilung `components/{ui,sections,layout}/` sinnvoll — das ist eine generische Zielstruktur, kein Ist-Zustand.

### A7 SEO-Architektur

Formeln für Title/Description, Schema-Beispiele, URL-Regeln → [`seo.md`](../knowledge/seo.md). Hier wird nur geplant:

**Metadaten-Matrix** (jede Seite unique; OG-Bilder 1200×630 unter `public/og/`, Blog-OG generiert via `shared/src/utils/og.ts`):

| Seite | Title (≤ 60) | Description (≤ 160) | OG Image | JSON-LD |
|---|---|---|---|---|
| `/` | … | … | `/og/home.png` | Organization, WebSite, WebPage |
| `/contact/` | … | … | `/og/contact.png` | WebPage (+ ContactPage / LocalBusiness, wenn lokal) |
| `/blog/<slug>/` | … | … | `/og/blog/<slug>.png` | Article, BreadcrumbList |
| `/de/…` | eigener Text | eigener Text | `/og/de/…` | wie EN |

BaseLayout liefert Organization, WebSite, WebPage und (bei Datum + OG-Bild) Article. Alles darüber hinaus (BreadcrumbList auf Unterseiten, LocalBusiness, ContactPage) als Ergänzung planen → [`seo.md` § JSON-LD](../knowledge/seo.md), bei lokalem Bezug zusätzlich der Skill `local-business-seo`.

**URLs:** lowercase, Bindestriche, sprechend, keine IDs, Trailing Slash, Canonical auf jeder Seite. `de`-Seiten spiegeln die `en`-Route unter `/de/` mit identischem Slug (Blog zwingend, Seiten aus Konsistenz).

### A8 i18n-Architektur

- Konfiguration nicht pro App duplizieren: `i18n` (`defaultLocale: 'en'`, `locales: ['en', 'de']`, `prefixDefaultLocale: false`) steht in `baseAstroConfig`; Locale-Helfer (`defaultLocale`, `locales`, `switchLocalePath`) in `shared/src/utils/i18n.ts`.
- UI-Strings: flache Keys in `src/i18n/en.ts` (Quelle der Wahrheit), `de.ts` mit `satisfies Record<keyof typeof en, string>`, Zugriff über `t(locale)` aus `src/i18n/index.ts`. Fehlende oder falsch geschriebene Keys lassen `astro check` scheitern — also beim Planen bereits die Key-Liste festlegen (`nav.*`, `home.*`, `contact.*`, …).
- Seiten: `src/pages/<route>.astro` + `src/pages/de/<route>.astro`; der Seiteninhalt liegt in einer gemeinsamen Komponente (`HomePage.astro`, `ContactPage.astro`), die die Locale bekommt.
- Copy aus Teil B wird für **beide** Locales geschrieben, nicht maschinell übersetzt.

### A9 Accessibility-Architektur

Details und Checklisten → [`accessibility.md`](../knowledge/accessibility.md).

- Landmarks auf jeder Seite: `<header>` (mit `<nav>`), `<main>`, benannte `<section>`s (`aria-label`/`aria-labelledby`), `<footer>`.
- Skip-Link ist erstes Element im Body und zielt auf `<main id="main">` — kommt aus `BaseLayout`, nicht neu bauen; Text lokalisieren.
- Sichtbare Focus-Styles auf allen interaktiven Elementen; Focus Trap in Modals und Drawers; Fokus-Management bei Routenwechseln nur relevant, wenn `ClientRouter` eingeführt wird (Template nutzt ihn nicht).
- Eine H1 pro Seite, Heading-Hierarchie ohne Sprünge, Labels statt Placeholder.

### A10 Performance-Budget

Budget-Werte (Lighthouse 90/100/95/100, LCP < 2,5 s, **INP** < 200 ms, CLS < 0,1, Initial JS < 50 kb, CSS < 20 kb gzipped, Bildgrößen) → [`performance.md` § Performance Budget](../knowledge/performance.md). Planungsentscheidungen dieser Phase:
- Welche Komponenten brauchen JS (Island + Directive)? Alles andere bleibt statisches `.astro`.
- Bilder: Formate und Größen vorab festlegen, Lazy Loading und `srcset` unterhalb des Folds, Hero `eager`. Der Image-Service ist auf Cloudflare `noop` — Bilder werden vor dem Build konvertiert, nicht zur Laufzeit.
- Kein Layout-Shift durch Fonts, Bilder oder eingeblendete Elemente (Dimensionen reservieren).

### A11 Conversion-Planung

```
Conversion = (Motivation × Klarheit) / (Reibung × Angst)
```

| Hebel | Maßnahmen |
|---|---|
| Motivation ↑ | Nutzen statt Features; Transformation zeigen (vorher/nachher); Dringlichkeit nur wenn echt |
| Klarheit ↑ | Ein primärer CTA pro Seite; CTA = Verb + Nutzen (nie „Absenden“); Mikro-Kopie erklärt, was passiert |
| Reibung ↓ | Minimale Formularfelder; keine unnötigen Klicks; `autocomplete` aktivieren |
| Angst ↓ | Garantien explizit; Social Proof direkt beim CTA; Datenschutz sichtbar |

CTA-Platzierung, Formular-Optimierung, Erfolgs-Feedback, Mobile Conversion, ethische Dringlichkeit → [`conversion.md`](../knowledge/conversion.md).

### A12 Nielsen-Heuristiken

Für jede geplante Seite prüfen; offene Punkte in den Output.

```
1. Systemstatus      [ ] Ladeindikator bei async Aktionen  [ ] Formular-Feedback sofort nach Submit (Spinner, Erfolg, Fehler)
                     [ ] Aktiver Zustand in der Navigation
2. Reale Welt        [ ] Sprache der Zielgruppe, kein Fachjargon  [ ] Icons ohne Beschriftung verständlich?
                     [ ] Datums- und Zahlenformate pro Locale korrekt
3. Kontrolle         [ ] Zurück immer möglich  [ ] Eingaben änderbar  [ ] Modale mit klarer Schließ-Option
                     [ ] Keine ungewollten Aktionen ohne Bestätigung
4. Konsistenz        [ ] Gleiche Interaktionen an gleichen Stellen  [ ] Gleiche Begriffe für gleiche Dinge  [ ] Plattform-Konventionen
5. Fehlervermeidung  [ ] Welche Formularfehler sind möglich? Hints, Constraints, Validierung statt Fehlermeldung
                     [ ] Kritische Aktionen mit Bestätigung
6. Wiedererkennung   [ ] Nutzer weiß immer, wo er ist (Breadcrumbs, aktive Navigation, Seitentitel)
                     [ ] Labels immer sichtbar (kein Placeholder als Label)
7. Flexibilität      [ ] Häufige Aktionen direkt erreichbar  [ ] Abkürzungen für Erfahrene, Führung für Einsteiger
8. Minimalismus      [ ] Jedes Element rechtfertigt seinen Platz  [ ] Hierarchie durch Größe, Gewicht, Farbe  [ ] Whitespace bewusst
9. Fehlerbehebung    [ ] Fehler auf Feldebene (nie nur „Fehler!“ oben)  [ ] Lösung nennen, nicht nur Problem  [ ] Sprache des Nutzers
10. Hilfe            [ ] Komplexe Felder mit Hint/Tooltip  [ ] FAQ für häufige Fragen  [ ] Kontaktmöglichkeit immer erreichbar
```

---

## Teil B — Inhalt & Copy

Grundlagen (Headline-Formeln, Hero-Struktur, Vertrauenssignale, Tonalität nach Markentyp, **Textlängen**) → [`copywriting.md`](../knowledge/copywriting.md). Copy wird in beiden Locales geschrieben und landet als i18n-Keys (A8) bzw. MDX.

### B1 Persona aktivieren

Bevor ein Wort geschrieben wird:

```
Persona: [aus Interview]
Aktuelle Situation: [konkreter Alltag]
Größtes Problem heute: [spezifischer Schmerz, in ihren Worten]
Was sie sich wünscht: [konkreter Zustand nach der Lösung]

Wörter, die SIE benutzt — für ihr Problem / ihre Lösung / ihre Branche: [...]
Wörter, die sie NICHT benutzt (aber viele Anbieter): [...]
```

**Regel:** Worte der Persona, nicht Worte der Branche.

### B2 Drei Grundregeln und Verbotsliste

```
Nutzen vor Features
  Feature: "Unsere Plattform unterstützt 12 Sprachen."
  Nutzen:  "Deine Kunden in Österreich, der Schweiz und Deutschland lesen in ihrer Sprache — du pflegst nur eine Datei."
Konkret statt abstrakt
  Abstrakt: "Wir liefern schnell und zuverlässig."
  Konkret:  "Live innerhalb von 4 Wochen. Festpreis. Keine Überraschungen."
Aktiv statt passiv, Verben statt Nomen
  "Die Durchführung der Implementierung erfolgt..." → "Wir implementieren in 4 Wochen."
```

**Kein Agentur-Deutsch.** Verboten: „ganzheitlich“, „maßgeschneidert“, „state-of-the-art“, „innovativ“, „wir begleiten Sie“, „auf Augenhöhe“, „nachhaltig“ (außer im Sachkontext), „Ihr Partner für“, „aus einer Hand“, „rundum-sorglos“, „Synergien“. Jedes Unternehmen benutzt sie; sie differenzieren nicht und erzeugen keinen Eindruck. Ersatz: konkrete Beschreibungen, messbare Aussagen, spezifische Situationen. Für den Feinschliff den Skill `anti-ai-copy` nutzen.

### B3 Headlines (mindestens 3 Varianten, dann Entscheidung)

Für jede Seite und jeden Abschnitt; für den Hero ausführlich:

```
KONTEXT: Zielgruppe, Ziel, Bewusstseinsstufe [aus A1]

VARIANTE A — Ergebnis:        "[Konkretes Ergebnis] in [Zeitraum / unter Bedingung]"
VARIANTE B — Problem:         "[Problem der Persona] — [Lösung]"
VARIANTE C — Differenzierung: "[Was kein anderer bietet / wie wir es anders machen]"
VARIANTE D — Zielgruppe:      "Für [spezifische Zielgruppe]: [Versprechen]"   (optional)
Je Variante: Stärke [...] / Schwäche [...]

ENTSCHEIDUNG: Variante [X], weil [konkreter Grund aus der Persona heraus]
FINALE HEADLINE: "[Text]"
SUBLINE: "[1–2 Sätze: für wen, warum jetzt, was passiert]"
```

Für jeden weiteren Abschnitt und alle Unterseiten:

```
ABSCHNITT: [Hero / Problem / Features / Testimonials / FAQ / CTA / ...]
AUFGABE:   [aus A4]       EMOTION: [aus A4]
HEADLINE:  "[Text]"       SUBLINE/INTRO: "[falls nötig]"
```

### B4 CTAs

**Format:** `[VERB] + [NUTZEN/ERGEBNIS]`, 2–5 Wörter.
✅ „Kostenloses Erstgespräch buchen“, „Mein Projekt starten“, „14 Tage kostenlos testen“, „Jetzt Angebot anfordern“, „Demo ansehen“
❌ „Absenden“, „Klicken“, „Weiter“, „Kontaktieren Sie uns“, „Mehr erfahren“ (ohne Kontext)
Weitere Formeln → [`copywriting.md` § CTA-Texte](../knowledge/copywriting.md).

**CTA-Matrix** (alle CTAs der Website):

```yaml
ctas:
  - seite: "/"
    position: "Hero"
    text: ""
    mikrokopie: ""          # z.B. "Kostenlos, kein Vertrag"
    ziel_url: ""
    conversion_ziel: ""
  - seite: "/"
    position: "Nach Testimonials"
    text: ""
    mikrokopie: ""
  - seite: "/contact/"
    position: "Formular-Submit"
    text: ""
    mikrokopie: ""          # z.B. "Wir antworten innerhalb von 24 Stunden"
```

**Qualitätsprüfung je CTA:**

```
[ ] Beginnt mit einem Verb?
[ ] Nennt konkreten Nutzen oder Ergebnis?
[ ] 2–5 Wörter?
[ ] Keine generischen Wörter (senden, klicken, weiter)?
[ ] Stimmt mit dem überein, was danach passiert?
Mikro-Kopie: [ ] benennt Risikominimierung  [ ] konkret ("30 Tage Geld-zurück") statt abstrakt ("Risikofrei")  [ ] max. 1 Zeile
```

### B5 Nutzen statt Features

```
Feature: "[Was das Angebot hat oder tut]"
Bridge:  "Das bedeutet für dich:"
Nutzen:  "[Konkretes Ergebnis in der Welt des Nutzers]"
→ Formulierung: "[Nutzen, nicht Feature]"
```

Nutzen-Hierarchie — immer so weit oben, wie ehrlich möglich:

```
1. Transformativ: "Du hast Freitagnachmittag Zeit für deine Familie."
2. Funktional:    "Du sparst 3 Stunden Verwaltung pro Woche."
3. Emotional:     "Du weißt, dass alles erledigt ist."
4. Feature:       "Automatische Berichte per E-Mail."
```

### B6 Einwände entkräften

Für jeden der (mindestens 3) dokumentierten Einwände aus dem Interview:

```
EINWAND: "[aus Interview]"
  Ansatz: [ ] Direkte Antwort (FAQ)  [ ] Testimonial zu genau diesem Einwand
          [ ] Garantie / Risikoumkehr  [ ] Soziale Bewährtheit ("X andere hatten dieselbe Sorge")
  Formulierung: "[konkreter Text für die Website]"
  Platzierung:  "[Abschnitt / Seite]"
```

Beispiel-Entkräftungen → [`copywriting.md` § Einwände entkräften](../knowledge/copywriting.md).

### B7 Social Proof

Hierarchie, von stark nach schwach — die stärkste verfügbare Form wählen:

```
1. Video-Testimonial (echter Mensch, echte Stimme)
2. Fallstudie mit messbaren Ergebnissen
3. Testimonial: Name + Foto + Unternehmen + Kontext
4. Bekannte Kunden-Logos (wenn für die Zielgruppe relevant)
5. Zertifikate / Auszeichnungen / Presse
6. Zahlen mit Kontext
7. Testimonial: Name + Foto, ohne Kontext
8. Testimonial: nur Name
```

**Testimonial-Format:** „[Situation vor dem Kauf]. [Was konkret passiert ist]. [Konkretes Ergebnis].“ — [Voller Name], [Titel], [Unternehmen + Ort], [Kunde seit]. Kein anonymes „M. S., München“, kein „Tolle Zusammenarbeit!“.

```
"Wir hatten vorher 3 verschiedene Tools und trotzdem den Überblick verloren.
Nach 2 Wochen mit TaskFlow wusste das gesamte Team, wo jedes Projekt steht.
Unsere Meetings sind 40 % kürzer geworden."
— Sarah Kraft, CTO, Kleinwachter Digital GmbH Berlin, Kundin seit 2023
```

**Zahlen mit Kontext:**

```
"Über 100 Kunden"    → "127 mittelständische Unternehmen in Hamburg und Umgebung seit 2018"
"Top bewertet"       → "4,9 / 5 Sterne aus 84 verifizierten Google-Bewertungen (Stand: [Monat Jahr])"
"Schnelle Lieferung" → "Durchschnittlich 4,2 Wochen von Beauftragung bis Live-Gang"
```

Nur echte Belege. Fehlen sie, Platzhalter klar markieren — nichts erfinden.

### B8 Risikominimierung

Für den primären CTA: Was befürchtet die Persona im schlechtesten Fall? Dann passende Risikoumkehr wählen — kostenlos testen / Geld-zurück, kein Vertrag / jederzeit kündbar, kostenloses Erstgespräch / Kostenvoranschlag, Festpreis, direkte Ansprechperson statt Callcenter (weitere Bausteine → [`conversion.md` § Risikominimierung](../knowledge/conversion.md)). Als Mikro-Kopie unter dem CTA, max. 1 Zeile, konkret:
✅ „Kostenlos. Kein Vertrag. In 30 Minuten.“  ❌ „Risikofrei und unverbindlich.“

### B9 SEO-Copywriting

Keywords natürlich integrieren, nie stuffed.

```
Focus Keyword (Seite): [...]     Sekundäre Keywords: [...]
H1:               Focus Keyword enthalten (natürlich)
Erste 100 Wörter: Focus Keyword einmal
Subheadings:      sekundäre Keywords verteilt
Alt-Texte:        Keyword nur, wenn natürlich passend
Test: laut vorlesen — würde ein Mensch so schreiben? Wenn nicht: umformulieren.
```

---

## Reflection

Erst wenn alle Prüfungen bestanden sind, geht es weiter.

**Architektur**
1. **Nutzerpfade:** Den wichtigsten Pfad gedanklich durchlaufen. Wo würde ein echter Nutzer abbrechen?
2. **SEO-Vollständigkeit:** Hat jede Seite in jeder Locale einen einzigartigen Title, eine einzigartige Description, OG-Bild und JSON-LD? Stimmen die hreflang-Paare (gleicher Slug)?
3. **Accessibility:** Ist die Website ausschließlich per Tastatur bedienbar? An welchem Punkt versagt das?
4. **Mobil:** Wie sieht die Navigation auf 375 px aus? Gibt es Overflow?
5. **Nielsen (A12):** Welche Punkte sind offen, wie werden sie gelöst?

**Copy** — für jeden Text:

```
[ ] Kein Agentur-Deutsch (B2)
[ ] Kein Passiv, wo Aktiv möglich; kein Nominalstil
[ ] Nutzen statt Features
[ ] Laut vorgelesen: klingt wie ein Mensch?
[ ] Ein Wettbewerber könnte den Text nicht 1:1 übernehmen?
[ ] Alle dokumentierten Einwände beantwortet und platziert?
[ ] CTA: Verb + Nutzen, 2–5 Wörter?
[ ] Mikro-Kopie: konkrete Risikominimierung?
[ ] Textlängen eingehalten (copywriting.md)?
[ ] de und en vollständig, Keys deckungsgleich?
```

---

## Output dieser Phase

```yaml
architektur:
  seiten_inventar: []          # A1, je Locale
  navigation: {}               # A2
  nutzerpfade: []              # A3
  scroll_dramaturgie:          # A4
    hero: { layout: "", begruendung: "" }
    problem: {}
    loesung: {}
    beweis: {}
    details: {}
    cta_final: {}
  bild_slots: []               # IDs + Aufgabe für Phase 5
  layout: { grid: "", container_queries: [], responsive: {}, dark_mode: [] }
  komponentenplan:             # A6
    wiederverwendet: []        # aus shared/
    neu: []                    # vollständige Specs
  seo:
    metadaten_matrix: []
    json_ld_schemas: []
  i18n:
    default_locale: "en"       # ohne Präfix
    locales: ["en", "de"]
    key_liste: []
  accessibility: { landmarks: [], offene_punkte: [] }
  performance_budget: "knowledge/performance.md"   # plus Abweichungen
  conversion: { primaer: "", sekundaer: "", tertiaer: "" }
  nielsen_pruefung: { offene_punkte: [], loesungen: [] }

copy:                          # je Locale
  headlines: { hero: "", subline: "" }
  abschnitte:
    - { name: "", headline: "", text: "", cta: "" }
  ctas:
    - { seite: "", position: "", text: "", mikrokopie: "", ziel_url: "" }
  nutzen_matrix:
    - { feature: "", nutzen: "", formulierung: "" }
  einwand_entkraeftung:
    - { einwand: "", formulierung: "", platzierung: "" }
  social_proof: { testimonials: [], zahlen: [] }
  risiko_minimierung: { formulierung: "" }
  seo_keywords: { focus: "", sekundaer: [] }
```

---

## Übergang

Architektur und Copy sind freigegeben, wenn die Reflection ohne offene Punkte durchläuft (oder offene Punkte bewusst akzeptiert sind). Weiter mit **[`04-implementation.md`](04-implementation.md)**: Komponenten, Seiten und i18n-Keys umsetzen — Copy wird übernommen, nicht neu formuliert.

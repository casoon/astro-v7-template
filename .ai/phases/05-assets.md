# Phase 5 — Assets & Bildstrategie

**Rollen:** Visual AI Director, Creative Director (siehe `../roles.md`)
**Input:** Brand Personality, Brand Colors und Scroll-Dramaturgie aus Phase 2 (`02-creative-direction.md`), Seitenstruktur aus Phase 3
**Referenz:** `../knowledge/nano-banana.md` (Prompt-Struktur, Stil-Katalog, Prompt-Templates), `../knowledge/performance.md` (Bild-Budget, Lazy Loading, CLS)

---

## Ziel

Jedes Bild, Video und Social-Asset der Website ist vorab begründet, markenkonsistent erzeugt, optimiert und mit Alt-Text dokumentiert. Bilder sind keine Dekoration — jedes hat eine inhaltliche Aufgabe. Ein Bild, das keine Aufgabe erfüllt, hat keinen Platz auf der Website.

Jedes Bild beantwortet mindestens eine Frage:
- Wer ist die Zielgruppe? (Wiedererkennung)
- Welche Qualität haben wir? (Vertrauen)
- Was ist die Stimmung der Marke? (Emotion)
- Warum sind wir anders? (Differenzierung)

---

## Schritt 1: Visuelle Persönlichkeit festlegen

Bevor ein einziges Bild generiert wird, steht die Strategie — abgeleitet aus der Brand Personality:

```
Bildstil:         [z.B. editorial, dokumentarisch, minimalistisch, warm]
Farbstimmung:     [komplementär zur Brand-Palette — als Adjektive]
Lichtstimmung:    [z.B. natürlich-warm, diffus-kühl, dramatisch-kontrastig]
Perspektive:      [z.B. nah/persönlich, weit/dokumentarisch, Vogelperspektive]
Menschenbild:     [z.B. authentisch-candid, professionell-posed, gar keine Menschen]
Vermeiden:        [z.B. Stock-Photo-Look, übersättigte Farben, übertriebene Perfektion]
```

---

## Schritt 2: Bildmatrix — Pflichtdokument

Jedes Bild auf der Website wird vorab definiert. Ohne Eintrag in der Matrix kein Bild.

```yaml
bilder:
  - id: "hero-startseite"
    seite: "/"
    position: "Hero, oberhalb des Folds"
    aufgabe: "Sofortiger emotionaler Eindruck, Zielgruppen-Identifikation"
    emotion: "[z.B. Vertrauen + Energie]"
    inhalt: "[Was ist zu sehen — konkret, nicht abstrakt]"
    stil: "[aus visueller Persönlichkeit, z.B. editorial, authentisch]"
    farbraum: "[Verhältnis zu den Brand Colors, z.B. warm, komplementär zu --color-primary]"
    seitenverhaeltnis: "16:9"
    dimensionen: "1920x1080"
    format: "WebP"
    loading: "eager"
    fetchpriority: "high"
    alt: "[Vollständiger, beschreibender Alt-Text]"
    image_prompt: ""   # finaler Prompt, entsteht in Schritt 3
    status: geplant     # geplant | generiert | optimiert | final

  - id: "about-team"
    seite: "/ueber-uns"
    position: "Team-Sektion"
    aufgabe: "Vertrauen durch Gesichter und Persönlichkeit"
    emotion: "[z.B. Menschlichkeit + Kompetenz]"
    inhalt: "[...]"
    stil: "Professionell, aber menschlich"
    dimensionen: "800x800"
    format: "WebP"
    loading: "lazy"
    alt: "[...]"
    image_prompt: ""
    status: geplant

  # ... alle weiteren Bilder
```

Nur das Hero-/LCP-Bild ist `eager` + `fetchpriority="high"`, alles unter dem Fold `lazy`.

---

## Schritt 3: KI-Bildprompts entwickeln

Für jedes Bild der Matrix. Nutze das verfügbare Bildmodell — die Prompt-Struktur ist wichtiger als der Toolname. Grundstruktur, Stil-Katalog, Marken-Farbblock und die Templates für **Hero, Team/Portrait, Feature/Konzept und Blog-Cover** stehen in `../knowledge/nano-banana.md`.

### Prompt-Baukasten — Regeln pro Baustein

| Baustein | Regel / Beispiel |
|----------|------------------|
| QUALITÄT | `ultra-high quality [art direction] photography, shot on [Kamera]` — z.B. Phase One medium format, Sony A7R V, Hasselblad X2D |
| STIL | aus der visuellen Persönlichkeit (Schritt 1) |
| SUBJEKT | konkrete Person/Situation, **niemals abstrakt**. Statt „a business meeting“: „a small team of three people in their late 30s, reviewing a printed floor plan spread on a wooden table in a bright Hamburg office“ |
| UMGEBUNG | konkrete Umgebung mit Details |
| LICHT | z.B. natural window light from the left / golden hour sunlight through glass / overcast soft diffused light / warm tungsten interior light |
| KAMERA | Brennweite, Blende, Tiefenschärfe — z.B. `85mm portrait lens, f/1.8, shallow depth of field, subject sharp, background gently blurred` |
| FARBE | `color harmony: complement these brand colors` + Primärfarbe als Wort („deep navy blue“) + was vermieden wird |
| TECHNISCH | `high resolution, no watermarks, no text in image, no logos, professional editorial quality`; Format passend zur Matrix (Hero: „16:9, suitable for 1920x1080px“) |
| AVOID | `stock photo clichés, fake smiles, oversaturated colors, heavy filters, AI artifact looks` + projektspezifische Vermeidungen aus Schritt 1 |

### Markentyp → Stil

Basis ist der passende Eintrag im Stil-Katalog von `nano-banana.md`, ergänzt um die Markentyp-Merkmale:

| Markentyp | Katalog-Basis | Ergänzen |
|-----------|---------------|----------|
| Professionell & vertrauenswürdig | Photorealistisch/Editorial, Portrait | clean modern environment, warm neutral tones |
| Technisch & innovativ | Product & Tech | blue-tinted highlights, precision and detail, isometric perspective possible, minimal background |
| Warm & menschlich | Lifestyle/Emotional | documentary style, human connection, editorial quality |
| Minimalistisch & premium | Architekturfotografie | fine art photography, moody atmosphere, dramatic shadows, high contrast monochromatic option, editorial fashion magazine quality |

### Ergänzungen zu den Templates in `nano-banana.md`

- **Hero:** Platz für Text-Overlay einplanen, Mood-Zeile setzen, `Colors` aus den Brand Colors; Avoid zusätzlich „generic office“.
- **Portrait/Team:** Lichtseite angeben (`natural window light from [Seite]`); Ausdruck spezifisch statt „smiling“; Avoid: corporate stiffness, grey seamless background, stock photo poses.
- **Feature/Konzept:** Klischee ausdrücklich benennen und durch eine fotografierbare Metapher ersetzen — statt „padlock for security“: „a craftsman carefully closing an old carved wooden box with brass hinges, warm workshop light, detailed wood grain texture, hands in focus“. Format 3:2 quer, Textfläche links oder rechts.
- **Blog-Cover:** 1200×630 px, Textfläche (links/rechts/Mitte) mit hohem Kontrast; Bild muss mit Text-Overlay in Brand Colors funktionieren.

### Template: Feature als Illustration

Nur hier — für Features, die keine Fotografie tragen:

```
[Konzept] represented as [visuelle Metapher]
Style: [Stil]
Color palette: [2-3 Farben aus dem Token-System]
Composition: [z.B. centered, rule of thirds, diagonal]
Background: [clean / textured / gradient]

Technical: vector-like clarity, scalable aesthetic,
consistent with brand visual language
Avoid: clipart look, overly complex, text in image
```

---

## Schritt 4: Qualitätskontrolle & Iteration

Jedes generierte Bild wird geprüft:

```
[ ] Transportiert das Bild die Brand Personality aus Phase 2?
[ ] Stimmt die Farbstimmung mit Brand Colors / Token-System überein?
[ ] Passt die Emotion zum Abschnitt in der Scroll-Dramaturgie?
[ ] Kein Stock-Photo-Gefühl?
    (Test: Sieht es aus, als hätte es ein Wasserzeichen? → neu generieren)
[ ] Kein Text, kein Logo im Bild?
[ ] Beschreibender Alt-Text möglich (nicht „KI-generiertes Bild“)?
    (Wenn nicht: zu abstrakt oder zu dekorativ → überdenken)
[ ] Komposition passt zum Zweck? (Hero: Platz für Text-Overlay? Portrait: Proportionen?)
```

Format- und Größenprüfung folgt in Schritt 5. Diagnose-Raster („Was passt nicht?“) siehe `nano-banana.md` → Iteration.

### Iterations-Protokoll

```
Bild-ID: [...]
Versuch 1:
  Prompt-Version: [...]
  Problem: [Was passt nicht?]
  → Anpassung: [Was ändere ich am Prompt?]
Versuch 2:
  Prompt-Version: [...]
  Problem: [...]
  → Anpassung: [...]
Versuch 3:
  Entscheidung: [Verwenden / Alternative Bildmetapher wählen]
```

**Maximal 3 Versuche pro Bild.** Danach andere Bildmetapher wählen und neu anfangen.

---

## Schritt 5: Bildoptimierung

**Repo-Fakt:** Das Template läuft auf Cloudflare Workers mit dem **noop-Image-Service** (`image.service` in `shared/src/config/astro.ts`, kein Sharp). `<Image>`/`<Picture>` aus `astro:assets` setzen `width`/`height`, `loading`, `fetchpriority` und hashen Dateien aus `src/assets/` — sie **konvertieren, verkleinern und komprimieren nicht**. `format`, `quality` und `formats` haben keine Wirkung. Bilder müssen deshalb fertig optimiert ins Repo. Sharp nur, wenn das Projekt die Plattform wechselt (README → „Other platforms“).

### Workflow

```
1. Bild generiert oder vorhandenes Asset ausgewählt
2. Originalgröße ausreichend für die vorgesehene Dimension?
3. Zuschneiden auf max. 2× Display-Größe
4. Konvertieren + komprimieren VOR dem Commit: WebP q85 (Basis), AVIF q80 optional
   (cwebp bzw. Skill image-to-webp — siehe performance.md)
5. Ablegen: src/assets/ (Import + <Image>, Maße automatisch, gehashter Dateiname)
   oder public/images/ (feste URL)
6. Einbinden mit Alt-Text aus der Bildmatrix; Hero eager + fetchpriority="high", Rest lazy
7. Externe Bildquellen brauchen eine Erweiterung von img-src (CSP: nur 'self' data:)
```

Code-Beispiele für `<Image>`, Lazy Loading und CLS-Vermeidung: `../knowledge/performance.md`.

### Größen-Matrix

```
Verwendung          Dimension       Ziel nach Kompression
──────────────────────────────────────────────────────────
Hero (Full Width)   1920×1080 px    150–200 KB WebP
Hero (Mobile)        768×432 px      50–80 KB WebP
Feature-Bild         800×600 px      50–80 KB WebP
Blog-Cover          1200×630 px      80–120 KB WebP
Team-Portrait        600×600 px      40–60 KB WebP
Thumbnail            400×300 px      20–30 KB WebP
OG Image            1200×630 px     150–250 KB PNG (scharf, Text lesbar)
```

Budget-Obergrenzen (Hero < 200 KB, Body < 100 KB, Thumbnail < 30 KB): `performance.md`.

---

## Schritt 6: OG-Bilder & Social-Media-Assets

### OG-Bilder (im Template vorhanden)

- Jede App hat `scripts/generate-og.ts`, das `writeOgImages()` aus `shared/src/utils/og.ts` aufruft: Satori (HTML→SVG) + `@resvg/resvg-js` (SVG→PNG), 1200×630, Schrift Inter 700 aus dem `@fontsource/inter` der App.
- Ausführen mit `pnpm generate:og`; läuft automatisch vor `astro build` (`build`-Script der App).
- Ausgabe nach `public/og/` (gitignored), Pfad = URL-Pfad: `home.png`, `contact.png`, `de/home.png`, `blog/<slug>.png`, `de/blog/<slug>.png`. Der Blog erzeugt Post-Bilder automatisch aus allen veröffentlichten Posts; neue statische Seiten im Starter in `generate-og.ts` eintragen.
- `BaseLayout` nimmt `ogImage`; ohne Angabe fällt die Seite auf `/og/home.png` zurück. Die Meta-Tags (OG + Twitter/X, das auf `og:image` zurückfällt) setzt `@casoon/astro-structured-data`.
- Design anpassen über `ogDesign` in `shared/src/config/site.ts`: Hintergrund (Farbe oder `linear-gradient()`), Text-, Neben- und Linienfarbe, Tagline unten rechts (Platzhalter „Built with Astro v7“ ersetzen oder leeren). Satori versteht die oklch-Tokens aus `theme.css` nicht, deshalb stehen die Brand Colors dort als Hex — bei Änderungen an `--color-accent` mitziehen. Eine App kann ein eigenes `OgDesign` als viertes Argument an `writeOgImages()` geben. Das Zeichen neben dem Site-Namen ist die `public/favicon.svg` der App.

Design-Anforderungen: Titel + Logo, Brand Colors, auch klein dargestellt sauber lesbar, kein Gradient, der die Lesbarkeit beeinträchtigt.

### Weitere Social- und Icon-Assets

```
Twitter/X Card:   summary_large_image, gleiche Dimension wie OG
Favicon-Set:
  - favicon.svg            (skalierbar, bevorzugt)
  - favicon.ico            (32×32)
  - apple-touch-icon.png   (180×180)
  - Manifest-Icons         (192×192, 512×512)
```

Das Template liefert pro App `favicon.svg`, `favicon.ico` und `apple-touch-icon.png` in `public/` (Platzhalter „A7“, eine Kopie je App wie `logo.svg`); `BaseLayout` verlinkt alle drei. Projektaufgabe: die drei Dateien durch das eigene Zeichen ersetzen (Touch-Icon ohne transparente Ecken, iOS rundet selbst) und bei Bedarf ein Web-App-Manifest mit 192/512-Icons ergänzen.

---

## Schritt 7: Video-Strategie (optional)

### Wann Video

```
Video ist richtig, wenn:
[ ] die Bewegung eine Information transportiert, die Statik nicht kann
[ ] das Video die Verweildauer messbar verbessert (A/B-Test)
[ ] die Performance-Kosten gerechtfertigt sind

Video ist falsch, wenn:
[ ] es nur als „moderner“ Ersatz für ein Foto dient
[ ] es keinen Ton hat und deshalb keine Geschichte erzählt
[ ] die Ladezeit auf 3G über 3 Sekunden steigt
```

### Anforderungen

```yaml
video:
  typ: "background-loop | explainer | testimonial | product-demo"
  technisch:
    format: "WebM (VP9) + MP4 (H.264, optional H.265)"
    autoplay: "nur mit muted + loop + playsinline (iOS Safari)"
    preload: "metadata"            # nie auto
    poster: "[bild].webp"          # immer setzen
    aria-hidden: "true, wenn rein dekorativ"
  accessibility:
    - "Pause-Button immer sichtbar (WCAG 2.2.2)"
    - "Kein flackernder Content (Epilepsie)"
    - "Untertitel für Testimonials"
  performance:
    - "< 5 MB für Background-Loops"
    - "Videos unter dem Fold lazy laden"
    - "Autoplay per IntersectionObserver auslösen"
```

```astro
<video autoplay muted loop playsinline preload="metadata"
       poster="/video-fallback.webp" aria-hidden="true">
  <source src="/video.webm" type="video/webm" />
  <source src="/video.mp4" type="video/mp4" />
</video>
<button aria-label="Video pausieren" class="video-pause-btn"><!-- ... --></button>
```

Pause-Logik und IntersectionObserver als normales `<script>` (gebündelt) — `is:inline` wird von der CSP blockiert. Externe Video-Hosts brauchen eine `media-src`-Direktive.

### Motion aus KI-Standbildern

```
Aktuell:   KI-Standbild als Poster, CSS-Animation als Bewegungsersatz
Optional (nur wenn ein Motion-Tool, z.B. Higgsfield, verfügbar und freigegeben ist):
           KI-Standbild → Motion-Prompt → 2–4 s Loop, Output WebM + MP4, < 5 MB für Hero-Background
```

---

## Output dieser Phase

```yaml
bildstrategie:
  visueller_stil: ""
  farbstimmung: ""
  lichtstimmung: ""
  vermeidungen: []
  bildmatrix:
    - id: ""
      seite: ""
      alt: ""
      loading: eager | lazy
      dimensionen: ""
      image_prompt: ""
      status: geplant | generiert | optimiert | final
  video: keins | [Eintrag nach Schritt 7]
  og_seiten: []        # Einträge in scripts/generate-og.ts
  favicon_set: offen | fertig
```

---

## Checkliste vor Phase 6

```
[ ] Bildmatrix vollständig, jedes Bild mit Aufgabe und Status „final“
[ ] Hero-Bild(er) generiert, optimiert, eager + fetchpriority="high"
[ ] Alt-Texte für alle Bilder dokumentiert und eingebunden
[ ] Alle Bilder vorab in WebP (ggf. AVIF) konvertiert und im Größen-Budget
[ ] OG-Bilder: generate-og.ts deckt alle Seiten ab, Design in Brand Colors, pnpm generate:og läuft
[ ] Favicon-Set vollständig und verlinkt
[ ] Video (falls vorhanden): muted/playsinline, Poster, Pause-Button, < 5 MB
[ ] Lighthouse: keine Warnung zu unoptimierten Bildern
[ ] Social Sharing funktioniert (OG-Debugger testen)
```

---

## Übergang

Weiter mit Phase 6 → `06-quality-review.md`: Bildmatrix, Alt-Texte und Größen-Budget sind dort Prüfgrundlage für Performance, Accessibility und SEO.

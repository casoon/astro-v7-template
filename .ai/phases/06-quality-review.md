# Phase 6 — Quality Review & Freigabe

**Rollen:** Alle Rollen — jeder prüft aus seiner Perspektive (siehe `../roles.md`)  
**Referenz:** `../knowledge/accessibility.md`, `../knowledge/performance.md`, `../knowledge/seo.md`, `../knowledge/conversion.md`  
**Input:** Vollständige Implementierung aus Phase 4 + Assets aus Phase 5  
**Output:** Gate-Scores, Red-Team-Ergebnisse, Freigabe-Dokumentation

Dieser Review ist kein Formalismus, sondern die letzte Linie vor der Veröffentlichung. Stelle dir vor, du hast die Website noch nie gesehen. Du bist nacheinander: potenzieller Kunde der Zielgruppe, Accessibility-Auditor, Performance-Engineer, SEO-Spezialist, Red-Team-Mitglied. Jede Perspektive liefert einen eigenen Befund.

**Ablauf:** Automatisierte Prüfungen → Review-Checklisten → Red Team → Quality Gates & Score → Finale Reflexion → Freigabe-Dokumentation. Reflection Loop und Red Team sind Pflicht — kein Projekt verlässt das Framework ohne sie.

---

## Reflection Loop

**Gemeinsame Referenz für alle Phasen.** Pflicht nach jeder kreativen Phase und immer, bevor eine Ausgabe erzeugt wird. Kein Überspringen.

Warum: Ein Entwurf, der sofort ausgegeben wird, ist fast nie der beste. Der Loop erzwingt eine zweite Denkebene — nicht „habe ich es umgesetzt“, sondern „habe ich das Richtige umgesetzt“. Explizite Selbstüberprüfung verbessert die Qualität von LLM-Ausgaben messbar; der Loop ist Teil des Denkprozesses, kein optionaler Kommentar.

**Format:** Alle 6 Fragen intern beantworten, dann entscheiden, dann ausgeben. In Phase 1–5 genügt die Kurzform (eine Zeile pro Frage); in Phase 6 und bei Kernentscheidungen das volle Protokoll dokumentieren (zählt für Gate 2, Punkt 6).

```
═══════════════════════════════════════════════════════════
REFLECTION LOOP
Thema: [Was wird gerade reflektiert?]
═══════════════════════════════════════════════════════════

1. IST DAS DIE BESTE LÖSUNG?
   Was ich hergestellt habe: [kurz]
   Was ein Creative Director mit 20 Jahren Erfahrung kritisieren würde:
   → [Konkrete Kritik — nicht "es ist gut", sondern was fehlt oder suboptimal ist]

2. MUTIGERE ALTERNATIVE?
   Variante, die mehr riskiert: [...]
   Lohnt sich das Risiko? [Ja/Nein/Vielleicht — mit Begründung]

3. EINFACHERE ALTERNATIVE?
   80 % der Wirkung mit 20 % der Komplexität: [...]
   Verlieren wir etwas Wesentliches? [Ja/Nein — mit Begründung]

4. CONVERSIONSTÄRKERE ALTERNATIVE?
   Was ein Conversion Specialist ändern würde: [konkret]
   Warum verbessert das die Conversion? [Mechanismus]

5. PERFORMANTERE ALTERNATIVE?
   Was ein Performance Engineer weglassen oder vereinfachen würde: [konkret]
   Performance-Gewinn vs. Wirkungsverlust: [Abwägung]

6. ENTSCHEIDUNG
   "Ich entscheide mich für [aktuelle Version / Variante X], weil [Grund
   für diese Zielgruppe, in diesem Kontext]."
   Verworfene Alternativen und Grund: [kurz]

═══════════════════════════════════════════════════════════
DANN UND NUR DANN: AUSGABE
═══════════════════════════════════════════════════════════
```

### Self-Consistency

Für wichtige Entscheidungen mehrere unabhängige Lösungswege entwickeln, dann entscheiden:

- Headline-Entwicklung: immer 3 Varianten
- Farbentscheidungen: mindestens 2 Systeme vergleichen
- CTA-Texte: mindestens 2 Varianten
- Komponentenstruktur: wenn mehrere Ansätze möglich sind

```
SELBSTKONSISTENZ-CHECK
Aufgabe: [Was soll entschieden werden?]

VARIANTE A / B / C (C optional):
  Lösung: [...]
  Stärken: [...]
  Schwächen: [...]
  Am besten für: [welcher Nutzertyp / welcher Kontext]

ENTSCHEIDUNG:
  Gewählt: Variante [X]
  Begründung: [Nicht "ist besser", sondern warum für diese spezifische Situation]
  Kontext: [Was macht diese Wahl richtig für dieses Projekt?]
```

---

## Automatisierte Prüfungen

Zuerst laufen lassen — sie liefern die Fakten für Gate 4–8. Nur die betroffene App prüfen; beide, wenn `shared/` geändert wurde.

```bash
pnpm check              # Biome (Lint + Format) → 0 Fehler
pnpm type-check         # astro check (Apps) + tsc (shared) → 0 Fehler
pnpm test:unit          # Unit-Tests in shared (node --test)
pnpm build:starter      # bzw. build:blog — inkl. Post-Build-Audit
pnpm test:e2e:starter   # bzw. test:e2e:blog — braucht vorher den Build
pnpm audit:pages        # nur starter: baut selbst, Browser-Seitenaudit für jede Sitemap-URL
```

Was dabei schon abgedeckt ist — nicht manuell doppelt prüfen, nur Befunde auswerten:

- **Post-Build-Audit** (`@casoon/astro-post-audit`, läuft bei jedem Build, `failOn: 'errors'` → Build bricht ab): selbstreferenzierender Canonical, `og:image` vorhanden, Skip-Link, JSON-LD, HTML-Validierung, interne Links inkl. Fragmente, doppelte Titles/Descriptions. Konfiguration: `postAuditOptions()` in `shared/src/config/astro.ts`.
- **E2E** (`e2e/<app>/`): Smoke (Status 200), Navigation, i18n (`lang`, Sprachwechsler), SEO (Meta, OG-Bilder, JSON-LD, robots.txt, sitemap.xml), Theme-Toggle, Kontaktformular (starter), **axe-core nach WCAG 2.2 AA** (`a11y.spec.ts`, Tags `wcag2a`…`wcag22aa`), **CSP** (`csp.spec.ts`: jede CSP-Verletzung und jedes Inline-Script vor dem CSP-`<meta>` lässt den Test scheitern).
- Starter-E2E läuft gegen `wrangler dev` (Kontaktseite ist `prerender = false`), Blog-E2E gegen einen statischen Server.

**Achtung:** `a11y.spec.ts` prüft nur die dort gelisteten Seiten. Neue Seiten oder Seitentypen dort ergänzen, sonst ist „axe: 0 Violations“ keine Aussage über sie.

---

## Review-Checklisten

Die Checklisten sind unbewertet. Jeder Befund wird sofort behoben oder als offener Punkt im passenden Gate notiert.

### Self Review — Perspektive Nutzer

**3-Sekunden-Test** — Startseite öffnen, nur schauen, nicht lesen:

```
[ ] Ist sofort klar, was das Angebot ist?
[ ] Ist die Zielgruppe erkennbar?
[ ] Ist der primäre CTA sofort erkennbar? (sonst Hierarchie korrigieren)
[ ] Wirkt die Seite visuell ansprechend und professionell?
[ ] Gibt es nichts Ablenkendes oder Verwirrendes?
```

Ein einziges „Nein“: Problem identifizieren und beheben.

**Nutzerpfad-Test** — jeden definierten Pfad aus Phase 3 durchgehen:

```
Pfad: [Name]       Startpunkt: [URL]
Schritt n: [Was tut der Nutzer?] → Ergebnis: [...] → Problem: [Was könnte unklar sein?]
Conversion-Point: [Was soll der Nutzer tun?]
  → Ist die Handlung offensichtlich und einfach?
  → Gibt es Reibung, die vermieden werden könnte?
```

**Mobile-Test** — 375 px Breite (iPhone SE), alle Seiten:

```
[ ] Kein horizontaler Overflow
[ ] Schriften mind. 16px (verhindert Auto-Zoom)
[ ] Touch-Targets mind. 44×44px
[ ] Navigation, Formulare und alle CTAs vollständig bedienbar und sichtbar
[ ] Bilder nicht abgeschnitten oder verzerrt
[ ] Primärer CTA ohne Scrollen sichtbar — sonst Sticky CTA oder Position überdenken
```

### Accessibility Review

Standards und Muster: `../knowledge/accessibility.md` (WCAG 2.2 AA). Automatisiert: axe in der E2E-Suite (siehe oben). Manuell:

```
Keyboard (ohne Maus):
[ ] Tab / Shift+Tab erreicht alle interaktiven Elemente in sinnvoller Reihenfolge
[ ] Fokus immer sichtbar (kein outline: none ohne Ersatz)
[ ] Enter aktiviert Links und Buttons, Space Checkboxen und Buttons
[ ] Escape schließt Modals, Overlays und Drawer-Menüs
[ ] Skip-Link: Tab → Enter → Hauptinhalt im Fokus
[ ] Formulare vollständig ausfüllbar

Screen Reader (VoiceOver: Cmd+F5 / NVDA):
[ ] Landmarks und Headings logisch
[ ] Bilder mit sinnvollem Alt-Text, Icons ohne Text mit aria-label
[ ] Dynamische Inhalte angekündigt (aria-live)
[ ] Formular-Labels, Fehler- und Erfolgsmeldungen werden vorgelesen

Kontrast (jede Farbkombination, Chrome DevTools → Accessibility):
[ ] Text 4.5:1 · großer Text (≥ 18pt) 3:1 · CTA-Text auf CTA-Hintergrund 4.5:1
[ ] Focus-Ring und UI-Komponenten auf Hintergrund 3:1
```

### Performance Review

Budget, Bild-, Font- und JS-Regeln: `../knowledge/performance.md`. Lighthouse pro App gegen den Produktions-Build:

```bash
pnpm build:starter && pnpm preview:starter   # bzw. build:blog / preview:blog
# Chrome Incognito (keine Extensions) → DevTools → Lighthouse → alle 4 Kategorien
```

Schwellen (Lighthouse, Core Web Vitals) stehen in Gate 6; das vollständige Budget (Bundle, Bildgrößen) in `performance.md`.

### SEO Review

Meta-, JSON-LD-, Title- und Description-Formeln: `../knowledge/seo.md`. Zusätzlich zu Gate 7 prüfen:

```
[ ] twitter:card = summary_large_image
[ ] Interne Links zwischen relevanten Seiten
[ ] robots.txt korrekt (via @casoon/astro-site-files)
[ ] i18n: <html lang> korrekt, Canonical auf die richtige Sprachversion,
    kein duplizierter Inhalt zwischen Sprachversionen
[ ] Blog: jeder Post existiert in beiden Locales (sonst bricht der Build)
```

### Conversion Review

Muster und Psychologie: `../knowledge/conversion.md`.

```
CTAs (jeden einzeln):
[ ] Nutzen des Klicks klar, Text handlungsorientiert (Verb + Nutzen)
[ ] Hebt sich visuell ausreichend ab, führt zur richtigen Zielseite
[ ] Aufwand nach dem Klick kommuniziert ("Kostenlose Demo buchen — 20 Minuten")
[ ] Höchstens ein primärer CTA pro Seite

Trust:
[ ] Social Proof (Testimonials, Zahlen, Logos), Zertifikate/Awards/Presse wenn vorhanden
[ ] Kontaktmöglichkeit sichtbar und einfach
[ ] Kein Broken Image, kein Placeholder-Text

Formulare:
[ ] Nur wirklich nötige Pflichtfelder
[ ] Klare Fehlermeldungen auf Feldebene, Erfolgsmeldung nach dem Absenden
[ ] Keine unnötige Weiterleitung nach Submit
[ ] Spam-Schutz ohne CAPTCHA (Template: Honeypot)
[ ] DSGVO-konformer Datenschutzhinweis am Formular
```

---

## Red Team

Haltungswechsel: **Finde Fehler, bevor der Nutzer sie findet.** Du bist nicht mehr der Designer. Du bist der Nutzer, der abspringt, der Wettbewerber, der überlegen ist, der Journalist, der einen kritischen Artikel schreibt.

### 1. Technisches Versagen

```
[ ] JavaScript deaktiviert (DevTools → JavaScript deaktivieren)
    → Kernfunktion muss ohne JS funktionieren; Nice-to-have darf fehlen, alles bricht: nein
[ ] Langsame Verbindung (DevTools → Network → Fast 3G → Hard Reload)
    → FCP akzeptabel? Layout während des Ladens stabil? Fonts geladen?
    → Gesamtgewicht unter 5 MB, Bilder lazy
[ ] Bilder blockiert → Layout hält, Alt-Texte sinnvoll
[ ] Browser-Zoom 200 % (alle Seiten) → kein Overflow, kein überlappender Text, CTAs vollständig sichtbar
[ ] Druckansicht (Print Preview) → Print-Styles vorhanden, Navigation ausgeblendet, Farben druckbar
```

### 2. Inhaltliche Schwächen

```
[ ] Glaubwürdigkeit: jeder Claim belegt? Sonst Beweis liefern oder Claim entfernen
[ ] Übertreibt die Headline? Wird etwas versprochen, das nicht eingehalten werden kann?
[ ] Zielgruppen-Sprache: Würde die Persona so reden? Jargon → durch ihre eigenen Worte ersetzen
[ ] Mehrdeutiges oder Unklares?
[ ] Einwände: Für jeden der 3 dokumentierten Einwände (Phase 1) — wo genau wird er beantwortet?
    Kein klarer Ort → Inhalt ergänzen
```

### 3. Conversion-Versagen

```
[ ] Gibt es einen Moment, in dem unklar ist, was als Nächstes zu tun ist? → CTA ergänzen/verdeutlichen
[ ] Mehr als ein primärer CTA auf einer Seite? → wichtigste Aktion entscheiden
[ ] Formular als skeptischer Nutzer ausfüllen: Welche Felder würdest du nicht ausfüllen, warum?
    Ist klar, was nach dem Submit passiert? Jedes Feld, das kein Muss ist, entfernen
```

Mobile-Conversion und 3-Sekunden-Test: siehe Self Review.

### 4. Differenzierungs-Versagen

```
[ ] Wettbewerber-Übernahme: "wir" durch den stärksten Wettbewerber ersetzen —
    klingt es noch wahr, oder könnte er die Seite wortwörtlich übernehmen? → Differenzierung schärfen
[ ] Konkurrenz-Vergleich: beide Websites nebeneinander — Unterschied in 10 Sekunden klar?
[ ] Positioning Statement in der Hero-Sektion erkennbar, ohne es nachzulesen?
    Differenzierung aus Phase 1 auf der Startseite sichtbar?
[ ] Werden Wettbewerber implizit entkräftet (eigene Stärken vs. bekannte Schwächen der Alternativen)?
[ ] Zielgruppen-Spiegelung: Fühlt sich ein Besucher, der der Persona entspricht, direkt angesprochen?
    Würde die Zielgruppe diese Website bevorzugen? Wenn nein: was ändern?
```

### Red-Team-Dokumentation

```yaml
red_team_ergebnisse:
  datum: ""
  technisch:       { gefunden: [], behoben: [], akzeptiert_mit_begruendung: [] }
  inhaltlich:      { gefunden: [], behoben: [], akzeptiert_mit_begruendung: [] }
  conversion:      { gefunden: [], behoben: [], akzeptiert_mit_begruendung: [] }
  differenzierung: { gefunden: [], behoben: [], akzeptiert_mit_begruendung: [] }
  gesamtbewertung: "bereit für Freigabe | Korrekturen nötig"
```

---

## Quality Gates & Score

**Ein System, zwei Regeln:**

1. **Score:** Jeder Checkpoint = 1 Punkt. Score = bestanden / gesamt × 100.
2. **K.O.-Punkte** (markiert mit **[K.O.]**): müssen unabhängig vom Score bestanden sein.

| Score | Konsequenz |
|-------|------------|
| ≥ 90 % und alle K.O.-Punkte grün | Freigabe |
| 80–89 % | Kleinere Korrekturen, dann neu bewerten |
| 70–79 % | Wesentliche Korrekturen nötig |
| < 70 % oder ein K.O.-Punkt rot | Kein Launch. Zurück zur betroffenen Phase |

Jedes Gate endet mit `Score: [x/n]` und `Offene Punkte: [...]`.

### Gate 1: Strategie (8)

```
[ ] 1. Positioning Statement formuliert (nicht "Qualität" oder "Service")
[ ] 2. Persona als konkrete Person beschrieben (Name, Beruf, Situation)
[ ] 3. Mindestens 3 Einwände dokumentiert
[ ] 4. Mindestens 2 Wettbewerber analysiert
[ ] 5. Differenzierung besteht den Austauschbarkeits-Test
[ ] 6. Primärer CTA definiert und klar (Verb + Nutzen)
[ ] 7. Mindestens eine messbare Erfolgsmetrik
[ ] 8. E-E-A-T-Strategie für mindestens 2 Dimensionen definiert
```

### Gate 2: Creative (7)

```
[ ] 1. Farbsystem vollständig (3 Ebenen, alle OKLCH, Dark Mode)
[ ] 2. Kontrast geprüft — alle Kombinationen ≥ 4.5:1 (Text) / ≥ 3:1 (UI)
[ ] 3. Typografie-System vollständig (Display, Body, Mono, Fluid Sizes)
[ ] 4. Motion-Konzept definiert (Dauer, Easing, Reduced Motion)
[ ] 5. Scroll-Dramaturgie für die Startseite dokumentiert
[ ] 6. Reflection Loop durchgeführt und dokumentiert
[ ] 7. Positioning Statement in jedem Element erkennbar (Stichprobe)
```

### Gate 3: Copy (6)

```
[ ] 1. Kein Agentur-Deutsch ("ganzheitlich", "maßgeschneidert" …)
[ ] 2. Alle CTAs: Verb + Nutzen, max. 5 Wörter
[ ] 3. Alle 3 Einwände auf der Website beantwortet
[ ] 4. Nutzen statt Features (keine reine Feature-Liste)
[ ] 5. Laut gelesen: klingt wie ein Mensch, nicht wie Marketing
[ ] 6. [K.O.] Kein Placeholder-Text auf der Website
```

### Gate 4: Implementierung (9)

```
[ ] 1. [K.O.] Biome: 0 Fehler (pnpm check)
[ ] 2. [K.O.] TypeScript: 0 Fehler (pnpm type-check)
[ ] 3. [K.O.] Unit-Tests grün (pnpm test:unit)
[ ] 4. [K.O.] Build erfolgreich inkl. Post-Build-Audit ohne Errors (pnpm build:<app>)
[ ] 5. [K.O.] E2E-Suite grün inkl. CSP-Tests (pnpm test:e2e:<app>)
[ ] 6. Kein neues `any` (rg '\bany\b' apps shared)
[ ] 7. Astro-v7-Fallstricke korrekt umgesetzt (../knowledge/astro.md, Projekt-CLAUDE.md)
[ ] 8. Kein console.error im Browser (alle Seiten)
[ ] 9. Komponenten mit Props typisieren sie über `interface Props`
```

### Gate 5: Accessibility (9)

```
[ ] 1. [K.O.] axe-core: 0 Violations, WCAG 2.2 AA (a11y.spec.ts deckt alle Seitentypen ab)
[ ] 2. Tab-Navigation: alle interaktiven Elemente erreichbar
[ ] 3. Focus-Style auf allen interaktiven Elementen sichtbar
[ ] 4. Escape schließt alle Overlays/Modals
[ ] 5. Skip-Link funktioniert (Tab → Enter → Hauptinhalt im Fokus)
[ ] 6. Exakt eine H1 pro Seite
[ ] 7. Keine Heading-Ebene übersprungen
[ ] 8. Alle Bilder mit sinnvollem Alt-Text (alt="" nur für dekorative)
[ ] 9. Alle Formularfelder mit sichtbarem Label (kein Placeholder als Ersatz)
```

### Gate 6: Performance (10)

```
Lighthouse (Produktions-Build):
[ ] 1. Performance ≥ 90
[ ] 2. Accessibility = 100
[ ] 3. Best Practices ≥ 95
[ ] 4. SEO = 100

Core Web Vitals:
[ ] 5. LCP < 2.5 s
[ ] 6. CLS < 0.1
[ ] 7. INP < 200 ms

Bilder & Budget:
[ ] 8. Hero-/LCP-Bild: loading="eager" + fetchpriority="high"
[ ] 9. Alle anderen Bilder: loading="lazy" + width + height
[ ] 10. Bundle- und Bild-Budget aus ../knowledge/performance.md eingehalten
```

### Gate 7: SEO (8)

```
[ ] 1. Title: 50–60 Zeichen, Focus-Keyword enthalten
[ ] 2. Description: 120–160 Zeichen, handlungsorientiert
[ ] 3. Canonical korrekt
[ ] 4. OG-Image gesetzt (1200×630 px, absolute URL)
[ ] 5. OG-Title + OG-Description gesetzt
[ ] 6. JSON-LD auf jeder Seite valide (Post-Audit + Google Rich Results Test)
[ ] 7. sitemap.xml erreichbar und vollständig (@casoon/astro-site-files)
[ ] 8. hreflang korrekt (wenn mehrsprachig)
```

### Gate 8: Launch-Bereitschaft (8)

```
[ ] 1. [K.O.] Alle Seiten erreichbar (kein 404)
[ ] 2. Alle Links funktionieren (intern via Post-Audit, extern manuell)
[ ] 3. [K.O.] Formular(e) funktionieren: Test-Submit kommt beim Empfänger an
[ ] 4. Dark Mode funktioniert auf allen Seiten
[ ] 5. Mobile Navigation funktioniert (375 px)
[ ] 6. i18n-Wechsel funktioniert auf allen Seiten
[ ] 7. [K.O.] Impressum + Datenschutz verlinkt und korrekt
[ ] 8. OG-Images erscheinen korrekt (opengraph.xyz oder LinkedIn Post Inspector)
```

Zu 8.3: Im Template ist die Zustellung ein Stub (`deliverContactMessage()` liefert `false`, die Seite zeigt einen Demo-Hinweis). Für einen echten Launch muss ein Provider angebunden sein — bis dahin ist der Punkt rot.

### Gesamtauswertung

```
Gate 1 Strategie            [x/8]
Gate 2 Creative             [x/7]
Gate 3 Copy                 [x/6]
Gate 4 Implementierung      [x/9]
Gate 5 Accessibility        [x/9]
Gate 6 Performance          [x/10]
Gate 7 SEO                  [x/8]
Gate 8 Launch-Bereitschaft  [x/8]
──────────────────────────────────
GESAMT                      [x/65] = [x %]
K.O.-Punkte                 [alle grün / rot: ...]

FREIGABE: [ ] JA   [ ] NEIN
BEGRÜNDUNG: [...]
```

---

## Häufige Probleme

```
LCP > 2.5 s:
  → Hero-Bild: loading="eager"? fetchpriority="high"? Preload-Link im <head>?
  → Bild: WebP? < 200 KB?
  → Server-Antwortzeit > 600 ms?

CLS > 0.1:
  → Alle Bilder mit width + height?
  → Fonts: font-display: swap, kritische Fonts vorgeladen?
  → Dynamischer Inhalt, Embeds, Ads: Platz reserviert?

INP > 200 ms:
  → Schweres JavaScript blockiert den Main Thread? Event-Handler zu komplex?
  → Zu viele DOM-Elemente?

Lighthouse-Score generell niedrig:
  → In Chrome Incognito messen (keine Extensions)
  → Simulated Throttling vs. No Throttling vergleichen
  → JS-Bundle analysieren (dist/_astro/): was ist groß?

axe-core Violations:
  color-contrast → Token-/OKLCH-Werte anpassen
  label          → <label for="id"> sicherstellen
  image-alt      → alt="" für dekorative, beschreibend für inhaltliche Bilder
  button-name    → sichtbaren Text oder aria-label
  link-name      → sichtbaren Linktext oder aria-label

TypeScript:
  any gefunden      → Interface/Type Alias definieren; Library ohne Types →
                      @types/… installieren oder declare module
  Props fehlen      → Interface Props vollständig? Alle Required Props gesetzt?
  Zod v4            → z.string().email() → z.email(), z.string().url() → z.url()
  Übersetzungs-Key  → fehlt in en.ts oder ist falsch geschrieben (t() akzeptiert nur Keys aus en.ts)

CSP-Test schlägt fehl:
  → Externe Ressource ohne Direktive → im astro.config.mjs der App ergänzen
  → Inline-Script im <head> → Datei in public/ (wie theme-init.js)
  → Details: Projekt-CLAUDE.md, Abschnitt Security
```

---

## Finale Reflexion

Erst nach allen Reviews und dem Red Team. Ehrliche Antworten.

```
1. Was ist die eine Sache, die diese Website am meisten zurückhält?
   → Ist sie behoben, anerkannt oder akzeptiert?

2. Was ist die mutigste Verbesserung, die noch möglich wäre?

3. Würden Creative Director, Brand Strategist, UX Lead und Conversion
   Specialist alle zustimmen, dass das ihr bestes Werk für dieses Projekt ist?
   → [Ja / Nein / Mit Vorbehalt — mit Begründung]
   Bei "Nein": identifizieren, was fehlt, und beheben.

4. Was würde ich in der nächsten Iteration als Erstes verbessern?
   → [Konkret — fürs Backlog]
```

**Erst danach: Freigabe oder Korrekturen.**

---

## Freigabe-Dokumentation

```yaml
freigabe:
  projekt: ""
  datum: ""
  version: ""

  quality_score:
    gate_strategie:       "[x/8]"
    gate_creative:        "[x/7]"
    gate_copy:            "[x/6]"
    gate_implementierung: "[x/9]"
    gate_accessibility:   "[x/9]"
    gate_performance:     "[x/10]"
    gate_seo:             "[x/8]"
    gate_launch:          "[x/8]"
    gesamt:               "[x/65] = [%]"
    ko_punkte_gruen:      true | false

  automatisiert:
    typescript_errors: 0
    biome_errors: 0
    post_audit_errors: 0
    axe_violations: 0
    csp_violations: 0

  lighthouse:
    performance: 0
    accessibility: 0
    best_practices: 0
    seo: 0

  ziele_review:
    urspruengliches_ziel: ""
    erreicht: true | false | teilweise
    abweichungen: []
    learning: ""

  bekannte_einschraenkungen: []
  naechste_iteration: []

  freigabe: true | false
  begruendung: ""
  freigegeben_von: "Creative Director Review"
```

### Finale Ausgabe-Reihenfolge

1. Quality Score mit Gate-Übersicht und K.O.-Status
2. Lighthouse-Ergebnisse (Zahlen oder Screenshot)
3. Offene Punkte (falls vorhanden)
4. Empfehlungen für die nächste Iteration
5. Freigabe mit Begründung

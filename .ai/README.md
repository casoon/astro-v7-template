# .ai — AI Website Framework

Ein agentisches Framework für die Entwicklung professioneller Websites mit diesem Astro-Template.

Kein Prompt-Ordner. Ein vollständiges Arbeitssystem für dieses Repository.

---

## Einstieg

Beginne mit dem passenden Orchestrator:

- `website-generator.md` für neue Websites.
- `website-update.md` für Redesigns, Relaunches, Migrationen und Optimierungen bestehender Websites.

Verbindliche Quellen in dieser Reihenfolge:

1. Projektregeln: `CLAUDE.md`
2. Tatsächliche Scripts und Versionen: `package.json`, `pnpm-workspace.yaml`, App-Configs
3. Workflow: `website-generator.md` oder `website-update.md`, dazu die Phase-Dateien
4. Detailwissen: `knowledge/*.md`

Wenn sich `.ai` und Projektdateien widersprechen, gelten die Projektdateien.

---

## Struktur

Jedes Thema steht an genau einer Stelle: Orchestratoren beschreiben den Ablauf, Phase-Dateien das Vorgehen, `knowledge/` das Nachschlagewissen. Phase-Dateien verlinken auf `knowledge/`, statt es zu wiederholen.

```
.ai/
├── website-generator.md       Orchestrator: Mission, Prinzipien, Workflow
├── website-update.md          Orchestrator für Redesign, Relaunch, Migration
├── roles.md                   Die elf Rollen: Haltung, Kernfrage, kritische Fragen
│
├── phases/                    Die 6 Arbeitsphasen, in Reihenfolge
│   ├── 01-discovery.md            Interview, Zielgruppe, Wettbewerber, Projekt-YAML
│   ├── 02-creative-direction.md   Positionierung, Brand Voice, Farben, Typografie, Motion
│   ├── 03-architecture-and-content.md  IA, Komponentenplan, SEO, i18n, Conversion, Copy
│   ├── 04-implementation.md       Astro v7, TypeScript, Tailwind, Svelte, a11y, Checks
│   ├── 05-assets.md               Bildstrategie, KI-Bilder, Optimierung, OG, Video
│   └── 06-quality-review.md       Reflection Loop, Red Team, Quality Gates, Freigabe
│
├── examples/                  Vollständige Projekt-YAMLs (Schema: phases/01-discovery.md)
│   ├── saas.yaml              SaaS-Produkt mit Trial-Funnel
│   ├── local-business.yaml    Lokales Handwerksunternehmen
│   ├── ecommerce.yaml         D2C / Shop-Marke
│   └── blog.yaml              Developer Blog / Personal Brand
│
└── knowledge/                 Nachschlagewerk
    ├── astro.md               Astro v7 Breaking Changes, Template-Patterns
    ├── tailwind.md            Tailwind v4 CSS-first, OKLCH, Tokens
    ├── accessibility.md       WCAG 2.2 AA, ARIA, Testing
    ├── seo.md                 Meta-Tags, JSON-LD, hreflang, Sitemap
    ├── performance.md         Budget, Bilder, Fonts, CLS
    ├── nano-banana.md         KI-Bildgenerierung, Prompt-Templates
    ├── copywriting.md         Textstrategie, Formulare, Tonalität
    └── conversion.md          CTA, Social Proof, Formulare, Psychologie
```

---

## Arbeitsprinzipien

- Ändere zuerst bestehende Dateien; lege neue Dateien nur an, wenn die Architektur sie verlangt.
- Halte dich an die Monorepo-Grenzen: Apps importieren nur aus `@astro-v7/shared`, niemals aus anderen Apps.
- Nutze die vorhandenen Scripts: `pnpm check`, `pnpm type-check`, `pnpm build:<app>`, gezielte `pnpm test:e2e:<app>`.
- Nutze `@lucide/svelte` für Icons und keine neuen Icon- oder UI-Bibliotheken ohne Grund.
- Verwende `@casoon/astro-site-files` für Sitemap, Robots und Site-Metadateien.
- Prüfe reale Dateien, bevor du Astro-, Tailwind-, i18n- oder SEO-Patterns übernimmst.

Freigabe nur über die Quality Gates mit Score und K.O.-Kriterien in `phases/06-quality-review.md`.

---

## Aktualisierung

- `knowledge/` — einzelne Dateien unabhängig aktualisieren; bei Änderungen am Template mitziehen
- `phases/` — Vorgehen einer Phase anpassen, ohne die Orchestratoren zu ändern
- `examples/` — neue Projekttypen als YAML nach dem Schema aus `phases/01-discovery.md` ergänzen
- `website-generator.md` / `website-update.md` — nur ändern, wenn sich der Ablauf ändert

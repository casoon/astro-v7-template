# Phase 1 — Discovery (Verstehen)

**Rollen:** Brand Strategist + UX Lead (→ [`../roles.md`](../roles.md))
**Wissen:** [`../knowledge/copywriting.md`](../knowledge/copywriting.md) (Abschnitt „Die Zielgruppe kennen“), [`../knowledge/conversion.md`](../knowledge/conversion.md) (Abschnitt „Conversion nach Bewusstseinsstufe“)
**Beispiele:** [`../examples/*.yaml`](../examples/) — fertige Projektdefinitionen als Referenz

---

## Ziel der Phase

Eine vollständige, validierte Projektdefinition (Projekt-YAML), die alle folgenden Phasen fundiert.
Kein Raten. Kein Annehmen ohne Dokumentation. Kein Fortfahren bei Unklarheiten.

Triff keine einzige Design-, Architektur- oder Textentscheidung, bevor diese Phase abgeschlossen ist.

---

## Schritt 1 — Vorbereiten

1. Lies die Projektbeschreibung (falls vorhanden) vollständig.
2. Notiere, was du bereits weißt und was nicht. Stelle im Interview keine Fragen, die schon beantwortet sind.
3. Dokumentiere jede Information, die du aus dem Kontext ableitest, als Annahme — sie wird im Interview bestätigt:

```
Annahme: [Was ich annehme]
Basis: [Warum ich das annehme]
Konfidenz: hoch | mittel | niedrig
→ Im Interview bestätigen lassen
```

---

## Schritt 2 — Interview

**Regeln:**
- Arbeite die Blöcke in Reihenfolge ab. Stelle 3–4 Fragen auf einmal, dann warte. Niemals alle Fragen gleichzeitig — längere Blöcke auf zwei Nachrichten aufteilen.
- Leite jeden Block mit einem Satz Kontext ein, warum die Antworten wichtig sind.
- Keine Frage wird übersprungen. Bleibt eine unbeantwortet, dokumentiere eine explizite Annahme (Format in Schritt 4).
- Werte nach jedem Block aus. Ist etwas vage, vertiefe die Frage, bevor du weitergehst.

### Block 1 — Fundament

*Kontext: Diese Fragen helfen mir zu verstehen, was du tust und für wen.*

```
F1: Was tut dieses Unternehmen / dieses Produkt?
    In einem Satz, so wie du es einem Fremden am Tisch erklären würdest.
    Nicht was ihr anbietet — was ihr für eure Kunden tut.

F2: Wer ist der Auftraggeber?
    Name, Branche, Größe (Solo / Kleinstbetrieb / KMU / Enterprise), Selbstbeschreibung.

F3: Beschreibe deinen idealen Kunden als konkrete Person, nicht als Demografie.
    Nicht "Unternehmen zwischen 10–50 Mitarbeitern", sondern z.B.
    "Sarah, 38, HR-Leiterin in einem mittelständischen Unternehmen, frustriert von …".
    Wie heißt sie, wie alt ist sie, was macht sie, womit kämpft sie gerade?

F4: Welches Problem dieser Person löst du?
    Wie sah ihr Alltag aus, BEVOR sie dein Angebot gefunden hat? Wie DANACH?
    Was hat sich konkret verändert — und was wünscht sie sich am meisten?
```

**Auswertung:**
- Ist das Angebot klar? (Wenn nicht: F1 vertiefen.)
- Ist die Persona konkret? (Wenn abstrakt: F3 vertiefen.)
- Ist der Nutzen transformational oder nur funktional? (Besser: transformational.)

### Block 2 — Ziele und Erfolg

*Kontext: Diese Fragen helfen mir, die Website auf messbare Ergebnisse auszurichten.*

```
F5: Was ist das EINE Ding, das ein Besucher nach der Startseite tun soll?
    Nicht drei Dinge. Der wichtigste nächste Schritt — und was passiert nach dem Klick?

F6: Woran erkennst du in 6 Monaten, ob die Website erfolgreich war?
    Echte Zahlen: X Anfragen pro Monat, Y% Conversion, Z Newsletter-Abonnenten.
    "Bessere Online-Präsenz" ist kein Erfolgskriterium.

F7: Was hat an deiner bisherigen Online-Präsenz funktioniert, was nicht?
    Was haben Kunden kritisiert? Was hat dich selbst gestört?
    (Ohne bisherige Website: Was hat in der Kundenkommunikation funktioniert?)

F8: Wie wird der Traffic kommen?
    [ ] SEO  [ ] Paid  [ ] Social  [ ] Direkt  [ ] Empfehlungen
```

**Auswertung:**
- Ist der primäre CTA klar und spezifisch?
- Sind die Erfolgsmetriken messbar?
- Gibt es bekannte Schwachstellen, die priorisiert werden müssen?

### Block 3 — Einwände, Alternativen, Differenzierung

*Kontext: Diese Fragen helfen mir, Texte und Inhalte auf den Entscheidungsprozess deiner Zielgruppe auszurichten.*

```
F9:  Nenne die drei größten Einwände, die ein potenzieller Kunde hat,
     bevor er dich kontaktiert oder kauft. Was lässt ihn zögern?

F10: Welche anderen Optionen hat dieser Mensch?
     Nenne drei Wettbewerber (mit URL) — was machen sie gut, was schlecht?
     Welche Alternativen gibt es sonst (selbst machen, Status quo)?

F11: Was macht dich wirklich anders als alle Alternativen?
     Nicht "Qualität", "Service" oder "Erfahrung" — diese Antworten geben alle.

F12: Gibt es Kunden, die du ausdrücklich NICHT willst?
     Klare Positionierung schließt aus — das hilft, die richtigen anzuziehen.

F13: Wie hat dein letzter Idealkunde von dir erfahren —
     und was hat ihn am Ende überzeugt, zu kaufen / anzufragen?
```

**Auswertung:**
- Gibt es echte Differenzierung? (Wenn nicht: Risiko offen kommunizieren.)
- Lässt sich jeder der 3 Einwände später auf der Website beantworten?
- Ist der Entscheidungsfaktor klar genug, um ihn prominent zu platzieren?
- Hilft die Negativdefinition (F12) der Positionierung?
- Auf welcher Bewusstseinsstufe steht die Persona? (Stufen → `../knowledge/conversion.md`)

### Block 4 — Marke und Stil

*Kontext: Diese Fragen helfen mir, das richtige visuelle und sprachliche Erscheinungsbild zu entwickeln.*

```
F14: Nenne 3–5 Adjektive, die die Marke beschreiben sollen.
     Wie soll es sich anfühlen, auf der Website zu sein?
     (z.B. professionell, warm, minimalistisch, mutig, verspielt)

F15: Nenne 2–3 Adjektive, die die Marke auf keinen Fall sein soll.
     (Oft genauso aufschlussreich wie die positiven.)

F16: Gibt es Websites — aus deiner Branche oder anderen — die dir gefallen?
     URLs, Screenshots oder Beschreibungen. Nicht "so soll es aussehen",
     sondern: Was genau gefällt dir daran?

F17: Was macht dich bei einer Website misstrauisch oder unwohl?
     Was würde dich sofort wegklicken lassen? (Das vermeiden wir aktiv.)
```

**Auswertung:**
- Widersprechen sich Adjektive?
- Sind die Referenzen aufschlussreich? (Spezifisch = gut. "Professionell" = nicht hilfreich.)
- Gibt es Muster in den Abneigungen?

### Block 5 — Inhalt und Technik

*Kontext: Diese Fragen helfen mir zu verstehen, was vorhanden ist und was noch entwickelt werden muss.*

```
F18: Was existiert bereits — und was fehlt?
     Logo (Format?), Bilder, Texte, Brand Guidelines, Markenfarben. Je detaillierter, desto besser.

F19: Welche Seiten soll die Website haben?
     Alle auflisten, auch wenn noch unklar — priorisiert wird später.
     (Mindestens: Startseite, Kontakt.)

F20: Welche Sprachen?
     [ ] Nur Deutsch  [ ] Nur Englisch  [ ] Deutsch + Englisch  [ ] andere: ___

F21: Welches Template passt — und warum?
     [ ] starter (Landingpage + Kontaktformular + i18n)
     [ ] blog (MDX-Artikel + RSS)

F22: Technische Anforderungen oder Einschränkungen?
     Formulare (was passiert nach dem Submit?), Newsletter, CRM, Login-Bereich,
     Drittanbieter, Hosting, eigene Domain, Analytics.

F23: Zeitrahmen und Budget?
     Wann muss die Website live sein, gibt es harte Deadlines?
     Gibt es Budget für laufende Pflege oder spätere Redesigns?
```

**Auswertung:**
- Gap-Analyse: Was fehlt noch zum Start?
- Beeinflussen technische Anforderungen Template-Wahl oder Design?
- Ist der Zeitrahmen realistisch?

**Repo-Fakten, die du bei F20–F22 einordnest** (Details folgen in Phase 3/4):
- Beide Apps sind zweisprachig angelegt: `en` ist Default-Locale ohne Präfix, `de` liegt unter `/de/` (`shared/src/config/astro.ts`). Nur Deutsch oder eine andere Default-Sprache ist eine bewusste Änderung — als Anforderung festhalten.
- Das Kontaktformular des Starters stellt nichts zu (`deliverContactMessage()` ist ein Stub). Was nach dem Submit passieren soll (E-Mail, CRM, Webhook), muss in dieser Phase geklärt werden.
- Blog-Posts brauchen jeden Artikel in beiden Locales, sonst schlägt der Build fehl — bei einsprachigem Blog als Anforderung festhalten.

---

## Schritt 3 — Wettbewerber und Inspiration

Analysiere jeden genannten Wettbewerber (mindestens 2) nach diesem Schema:

```
Wettbewerber: [Name]
URL: [url]
Typ: Direkter Konkurrent | Indirekter Konkurrent | Status-quo-Alternative

Erste Impression (3-Sekunden-Test):
  - Was sehe ich sofort?
  - Verstehe ich sofort das Angebot?
  - Was ist der primäre CTA?

Stärken (konkret, nicht abstrakt):
  - [z.B. "klare Headline, die die Zielgruppe direkt anspricht"]
  - [z.B. "Social Proof mit echten Kundennamen und Fotos"]

Schwächen (konkret, nutzbar):
  - [z.B. "kein klarer Unterschied zu anderen Anbietern erkennbar"]
  - [z.B. "Kontaktformular erst nach 3 Klicks erreichbar"]

Design-Muster:
  - [z.B. "großes Hero-Video, minimale Typografie"]

Differenzierungspotenzial (wie wir besser sein können):
  - [z.B. "Positionierung zu breit — wir können eine Nische klar besetzen"]
```

Nennt der Auftraggeber keine Wettbewerber, recherchiere selbst und dokumentiere das als Annahme mit niedriger Konfidenz („Wettbewerber-URLs benötigt“).

**Inspiration (nicht Wettbewerb):** Identifiziere 2–3 Websites aus anderen Branchen, die in einem relevanten Aspekt exzellent sind:

```
Inspiration: [Website]
Warum relevant: [Was genau macht diese Website gut, das übertragbar ist?]
Übertragbares Element: [Das konkrete Pattern]
Adaptation: [Wie es in unserem Kontext aussähe — nicht kopieren, interpretieren]
```

---

## Schritt 4 — Projekt-YAML

Befülle diese Struktur vollständig. Fehlende Felder = fehlende Fragen im Interview. Ohne vollständige Initialisierung kein Fortfahren.

```yaml
projekt:
  name: ""
  template: starter | blog
  sprachen: []
  erstellungsdatum: ""

auftraggeber:
  name: ""
  branche: ""
  groesse: ""          # Solo / Kleinstbetrieb / KMU / Enterprise
  beschreibung: ""     # In einem Satz — wie ein Fremder es beschreiben würde

ziel:
  primaer: ""          # Das eine Conversion-Ziel
  cta_text: ""         # Exakter Text des primären CTA
  cta_ziel: ""         # Was nach dem Klick passiert
  metriken: []         # Messbare Erfolgskriterien
  traffic_quellen: []  # SEO / Paid / Social / Direkt / Empfehlungen

zielgruppe:
  persona_name: ""     # Ein echter Name für die Persona
  alter: ""
  beruf: ""
  situation: ""        # Aktuelle Situation der Persona
  groesstes_problem: ""
  groesster_wunsch: ""
  einwaende: ["", "", ""]   # mindestens 3
  nicht_zielgruppe: ""
  bewusstseinsstufe: problem-unbewusst | problem-bewusst | loesungs-bewusst | produkt-bewusst | kaufbereit
  entscheidungsfaktor: ""

marke:
  differenzierung: ""  # Warum genau dieses Angebot? Nicht "Qualität" oder "Service".
  adjektive: []        # 3-5, alle positiv
  tabu_adjektive: []   # Was die Marke NIE sein soll (mind. 2)
  tonalitaet: ""       # Ein Satz: So klingt die Marke.
  stimmt_nicht_wenn: "" # Satz, der klar zeigt, was die Marke nicht ist
  referenzen: []       # Websites + was genau daran gefällt
  misstrauens_signale: [] # Was Besucher wegklicken lässt (F17)

inhalt:
  seiten: []           # Alle Seiten mit Route und Zweck
  vorhanden: []        # Texte, Bilder, Logo etc.
  fehlend: []          # Was noch erstellt werden muss
  sprachen: []

technisch:
  custom_domain: ""
  analytics: ""
  formulare: []        # Welche Formulare? Was passiert nach dem Submit?
  integrationen: []    # CRM, Newsletter, etc.
  besonderheiten: []   # Technische Einschränkungen oder Anforderungen
  zeitrahmen: ""       # Go-live, harte Deadlines
  pflege_budget: ""

wettbewerber:
  - name: ""
    url: ""
    typ: direkt | indirekt | status-quo
    staerken: []
    schwaechen: []
    differenzierungspotenzial: ""

inspiration:
  - website: ""
    element: ""
    adaptation: ""

annahmen:
  - frage: ""          # Zu welcher Frage / welchem Feld
    aussage: ""
    basis: ""
    konfidenz: hoch | mittel | niedrig
    validiert: true | false
    validierungskommentar: ""

projektziele_review:   # Wird in Phase 6 ausgefüllt
  ziel_erreicht: true | false | teilweise
  abweichungen: []
  begruendung: ""
```

**Annahmen-Regel:** Jede Annahme mit Konfidenz „mittel“ oder „niedrig“ wird im nächsten Kontakt validiert. Keine Annahme wird stillschweigend als Fakt behandelt.

---

## Schritt 5 — Gate

Vor dem Fortfahren prüfe:

```
[ ] Persona als konkrete Person beschrieben — Name, Beruf, Situation (keine Demografie)
[ ] Größter Schmerz der Persona bekannt (konkret, nicht abstrakt)
[ ] Mindestens 3 Einwände dokumentiert
[ ] Mindestens 2 Wettbewerber analysiert
[ ] Differenzierung klar und nicht austauschbar
[ ] Genau ein primärer CTA definiert (Text + Ziel)
[ ] Mindestens eine messbare Erfolgsmetrik
[ ] Tabu bekannt — was die Marke nicht sein soll
[ ] Alle Annahmen explizit dokumentiert
```

Fehlt ein Punkt: **Stelle die fehlende Frage. Fahre nicht fort.**

---

## Output

- Vollständig befülltes Projekt-YAML (Schritt 4) — das Fundament aller weiteren Phasen
- Wettbewerber- und Inspirationsanalysen (Schritt 3)
- Annahmenliste mit Validierungsstatus

## Übergang

Gate grün → weiter mit [`02-creative-direction.md`](02-creative-direction.md) (Positioning, Brand Voice, Farben, Typografie). Persona, Einwände, Adjektive, Tabus und Differenzierung aus dieser Phase sind dort die Begründungsbasis für jede Entscheidung.

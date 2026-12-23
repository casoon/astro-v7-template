import { createTranslator } from './i18n';

/** Labels built into the shared components; page copy lives in each app's `src/i18n/`. */
const en = {
  skipLink: 'Skip to content',
  mainNavigation: 'Main navigation',
  lightMode: 'Switch to light mode',
  darkMode: 'Switch to dark mode',
  readingProgress: 'Reading progress',
  tableOfContents: 'Table of contents',
  onThisPage: 'On this page',
} as const;

const de = {
  skipLink: 'Zum Inhalt springen',
  mainNavigation: 'Hauptnavigation',
  lightMode: 'Zum hellen Modus wechseln',
  darkMode: 'Zum dunklen Modus wechseln',
  readingProgress: 'Lesefortschritt',
  tableOfContents: 'Inhaltsverzeichnis',
  onThisPage: 'Auf dieser Seite',
} satisfies Record<keyof typeof en, string>;

export const uiStrings = createTranslator<keyof typeof en>({ en, de });

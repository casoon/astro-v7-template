import { createTranslator } from '@astro-v7/shared/utils/i18n';
import de from './de.js';
import en from './en.js';

// en.ts is the source of truth for keys; de.ts must provide exactly the same set.
export const t = createTranslator<keyof typeof en>({ en, de });

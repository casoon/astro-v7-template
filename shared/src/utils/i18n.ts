export const defaultLocale = 'en' as const;
export const locales = ['en', 'de'] as const;
export type Locale = (typeof locales)[number];

export interface I18nConfig<TLocale extends string = string> {
  defaultLocale: TLocale;
  locales: readonly TLocale[];
}

export interface I18nUtils<TLocale extends string = string> {
  getLocaleFromPath: (pathname: string) => TLocale;
  localePath: (path: string, locale: TLocale) => string;
  switchLocalePath: (pathname: string, newLocale: TLocale) => string;
}

export function createI18nUtils<const TLocales extends readonly string[]>(config: {
  defaultLocale: TLocales[number];
  locales: TLocales;
}): I18nUtils<TLocales[number]> {
  const localeSet = new Set<string>(config.locales);

  function getLocaleFromPath(pathname: string): TLocales[number] {
    const segment = pathname.split('/')[1];
    if (localeSet.has(segment)) {
      return segment as TLocales[number];
    }
    return config.defaultLocale;
  }

  function localePath(path: string, locale: TLocales[number]): string {
    const clean = path.startsWith('/') ? path : `/${path}`;
    if (locale === config.defaultLocale) return clean;
    return `/${locale}${clean}`;
  }

  function switchLocalePath(pathname: string, newLocale: TLocales[number]): string {
    const currentLocale = getLocaleFromPath(pathname);
    let basePath = pathname;

    if (currentLocale !== config.defaultLocale) {
      const prefix = `/${currentLocale}`;
      basePath = pathname === prefix ? '/' : pathname.slice(prefix.length) || '/';
    }

    return localePath(basePath, newLocale);
  }

  return {
    getLocaleFromPath,
    localePath,
    switchLocalePath,
  };
}

const defaultI18nUtils = createI18nUtils({ defaultLocale, locales });

/**
 * Format a frontmatter date. Date-only values are midnight UTC, so formatting in the build
 * machine's zone would show the previous day west of Greenwich.
 */
export function formatDate(date: Date, locale: Locale): string {
  return date.toLocaleDateString(locale === 'de' ? 'de-DE' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/** Translation dictionary keyed by the default locale's keys */
export type Translations<TKey extends string = string> = Record<TKey, string>;

/**
 * Get locale from URL pathname.
 * Returns the locale prefix if present, otherwise the default locale.
 */
export const getLocaleFromPath = defaultI18nUtils.getLocaleFromPath;

/**
 * Build a locale-prefixed path.
 * For the default locale, no prefix is added (clean URLs).
 */
export const localePath = defaultI18nUtils.localePath;

/**
 * Get the alternate path for switching locale.
 * Strips current locale prefix (if any) and adds the new one.
 */
export const switchLocalePath = defaultI18nUtils.switchLocalePath;

/**
 * Create a typed translation helper.
 * Usage: const t = useTranslations(translations.de);
 */
export function useTranslations<TKey extends string>(dict: Translations<TKey>) {
  return (key: TKey): string => dict[key];
}

/**
 * Create the app's `t(locale)` helper from one dictionary per locale.
 * Usage: `export const t = createTranslator<keyof typeof en>({ en, de });`
 */
export function createTranslator<TKey extends string>(
  translations: Record<Locale, Translations<TKey>>
) {
  return (locale: Locale) => useTranslations(translations[locale]);
}

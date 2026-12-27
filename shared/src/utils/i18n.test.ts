import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createI18nUtils, formatDate, useTranslations } from './i18n.js';

const { getLocaleFromPath, localePath, switchLocalePath } = createI18nUtils({
  defaultLocale: 'en',
  locales: ['en', 'de'],
});

describe('getLocaleFromPath', () => {
  it('returns the prefixed locale', () => {
    assert.equal(getLocaleFromPath('/de/'), 'de');
    assert.equal(getLocaleFromPath('/de/contact/'), 'de');
  });

  it('falls back to the default locale', () => {
    assert.equal(getLocaleFromPath('/'), 'en');
    assert.equal(getLocaleFromPath('/contact/'), 'en');
    assert.equal(getLocaleFromPath('/design/'), 'en');
  });
});

describe('localePath', () => {
  it('leaves default-locale paths unprefixed', () => {
    assert.equal(localePath('/contact/', 'en'), '/contact/');
  });

  it('prefixes other locales', () => {
    assert.equal(localePath('/contact/', 'de'), '/de/contact/');
    assert.equal(localePath('/', 'de'), '/de/');
  });

  it('adds a missing leading slash', () => {
    assert.equal(localePath('contact/', 'de'), '/de/contact/');
  });
});

describe('switchLocalePath', () => {
  it('switches from the default locale', () => {
    assert.equal(switchLocalePath('/', 'de'), '/de/');
    assert.equal(switchLocalePath('/blog/welcome/', 'de'), '/de/blog/welcome/');
  });

  it('switches back to the default locale', () => {
    assert.equal(switchLocalePath('/de/', 'en'), '/');
    assert.equal(switchLocalePath('/de', 'en'), '/');
    assert.equal(switchLocalePath('/de/blog/welcome/', 'en'), '/blog/welcome/');
  });

  it('keeps the path when the locale does not change', () => {
    assert.equal(switchLocalePath('/de/contact/', 'de'), '/de/contact/');
  });
});

describe('formatDate', () => {
  it('shows the frontmatter day whatever zone the build runs in', () => {
    const zone = process.env.TZ;
    process.env.TZ = 'America/New_York';
    try {
      const date = new Date('2026-02-24');
      assert.equal(date.getDate(), 23);
      assert.equal(formatDate(date, 'en'), 'February 24, 2026');
      assert.equal(formatDate(date, 'de'), '24. Februar 2026');
    } finally {
      if (zone === undefined) delete process.env.TZ;
      else process.env.TZ = zone;
    }
  });
});

describe('useTranslations', () => {
  it('looks up keys in the dictionary', () => {
    const t = useTranslations({ 'nav.home': 'Startseite' });
    assert.equal(t('nav.home'), 'Startseite');
  });
});

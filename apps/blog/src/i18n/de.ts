import type en from './en.js';

export default {
  // Nav
  'nav.home': 'Startseite',

  // Home
  'home.title': 'Astro v7 Blog auf Deutsch',
  'home.description': 'Ein schlankes Blog-Template mit MDX, Content Collections und RSS-Feed.',
  'home.latest': 'Neueste Beiträge',

  // Blog post
  'post.by': 'von',
  'post.back': 'Zurück zur Übersicht',
  'post.readTime': 'Min. Lesezeit',

  // Breadcrumbs
  'breadcrumb.label': 'Brotkrumen-Navigation',
  'breadcrumb.home': 'Startseite',
  'breadcrumb.blog': 'Blog',

  // 404
  '404.title': '404 - Seite nicht gefunden',
  '404.text':
    'Diese Seite existiert nicht. Vielleicht ist der Link veraltet oder die Adresse enthält einen Tippfehler. Von der Startseite aus geht es weiter.',
  '404.back': 'Zurück zur Startseite',

  // Footer
  'footer.rss': 'RSS-Feed',
} satisfies Record<keyof typeof en, string>;

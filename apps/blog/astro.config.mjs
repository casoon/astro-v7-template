import {
  baseAstroConfig,
  configEnv,
  devServer,
  postAuditOptions,
  securityTxt,
  sitemapOptions,
  structuredDataOptions,
  viteSsrConfig,
} from '@astro-v7/shared/config/astro';
import { siteCredits } from '@astro-v7/shared/config/site';
import propsForThat from '@astro-v7/shared/integrations/props-for-that';
import { validateEnv } from '@astro-v7/shared/utils/env';
import cloudflare from '@astrojs/cloudflare';
import mdx from '@astrojs/mdx';
import svelte from '@astrojs/svelte';
import postAudit from '@casoon/astro-post-audit';
import siteFiles from '@casoon/astro-site-files';
import speedMeasure from '@casoon/astro-speed-measure';
import structuredData from '@casoon/astro-structured-data';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { envSchema } from './src/env.ts';
import {
  getBlogLlmsSection,
  getBlogRssItems,
  getBlogSitemapEntries,
} from './src/utils/blog-rss.js';

// Astro v7: remark-gfm and rehype-slug removed — Sätteri provides both natively.

/**
 * Shiki transformer: reads title="..." from fence meta and sets data-title on <pre>.
 * Shiki makes <pre> focusable (tabindex="0") so it can scroll by keyboard; role and name
 * make that tab stop a named region instead of an unlabelled one.
 */
const codeBlockTitleTransformer = {
  name: 'code-block-title',
  pre(node) {
    const meta = this.options?.meta?.__raw ?? '';
    const m = meta.match(/title="([^"]+)"|title='([^']+)'/);
    const title = m ? (m[1] ?? m[2]) : undefined;
    if (title) node.properties['data-title'] = title;
    node.properties.role = 'region';
    node.properties['aria-label'] = title ?? `Code (${this.options.lang})`;
  },
};

const env = validateEnv(envSchema, configEnv(new URL('.env', import.meta.url)));

export default defineConfig({
  ...baseAstroConfig,
  site: env.PUBLIC_SITE_URL,
  // Without this the adapter ignores image.service and binds Cloudflare Images (IMAGES).
  adapter: cloudflare({ imageService: 'passthrough' }),

  server: devServer(4322),

  integrations: [
    svelte(),
    propsForThat(),
    mdx({
      shikiConfig: {
        wrap: true,
        transformers: [codeBlockTitleTransformer],
      },
    }),
    siteFiles({
      sitemap: sitemapOptions({
        // Posts come from sources exactly once, with their real frontmatter dates.
        exclude: [/\/blog(?:\/|$)/],
        // gray-matter reads MDX frontmatter directly — getCollection() unavailable in build hooks
        sources: [getBlogSitemapEntries],
      }),
      robots: { preset: 'seoOnly' },
      humans: siteCredits,
      security: securityTxt(env.PUBLIC_SECURITY_CONTACT, env.PUBLIC_SITE_URL),
      // The English feed keeps its Astro RSS route; this demonstrates build-time RSS.
      rss: {
        filename: 'de/rss.xml',
        title: `${env.PUBLIC_SITE_NAME} — Deutsch`,
        description: 'Demo-Artikel über Astro, Tailwind und die Funktionen dieses Templates.',
        language: 'de-DE',
        getItems: () => getBlogRssItems('de'),
      },
      llms: {
        title: env.PUBLIC_SITE_NAME,
        description: 'A blog template built with Astro v7, MDX and Content Collections.',
        details:
          'This bilingual demo blog contains example articles, not a real editorial publication. English posts live under /blog/ and German posts under /de/blog/. Drafts are omitted. robots.txt controls crawler preferences independently of this overview.',
        sources: [() => getBlogLlmsSection('en'), () => getBlogLlmsSection('de')],
        sections: [
          {
            title: 'Pages',
            links: [
              { title: 'Home', url: '/', description: 'Blog template overview.' },
              { title: 'German home', url: '/de/', description: 'German localized homepage.' },
              { title: 'English RSS', url: '/rss.xml', description: 'Published English articles.' },
              {
                title: 'German RSS',
                url: '/de/rss.xml',
                description: 'Published German articles.',
              },
            ],
          },
        ],
      },
    }),
    structuredData(
      structuredDataOptions(env.PUBLIC_SITE_NAME, {
        defaultArticlePublisher: { name: env.PUBLIC_SITE_NAME },
      })
    ),
    speedMeasure(),
    postAudit(postAuditOptions(['blog/index.html', '404.html'])),
  ],

  vite: {
    plugins: [tailwindcss()],
    ssr: viteSsrConfig(),
  },
});

export const prerender = true;

import { escapeXml } from '@astro-v7/shared/utils/xml';
import rss from '@astrojs/rss';
import { type BlogPost, getBlogPosts, getPostSlug } from '@/utils/blog-posts';
import { env } from '../env.ts';

const SITE = env.PUBLIC_SITE_URL;
const NS = `${SITE}/feed/ns/`;

export async function GET() {
  const posts = await getBlogPosts('en');

  return rss({
    title: env.PUBLIC_SITE_NAME,
    description: 'A blog template built with Astro v7, MDX and Content Collections.',
    site: new URL(SITE),
    // RSS <author>/<managingEditor> require an email address; dc:creator takes a name.
    xmlns: { article: NS, dc: 'http://purl.org/dc/elements/1.1/' },
    customData: [
      `<language>${env.PUBLIC_LOCALE}</language>`,
      `<copyright>Copyright ${new Date().getFullYear()} ${escapeXml(env.PUBLIC_SITE_NAME)}</copyright>`,
      `<dc:creator>${escapeXml(env.PUBLIC_AUTHOR)}</dc:creator>`,
    ].join('\n'),
    items: posts.map((post: BlogPost) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.date,
      link: `/blog/${getPostSlug(post)}/`,
      categories: post.data.tags,
      customData: [
        `<dc:creator>${escapeXml(post.data.author)}</dc:creator>`,
        `<enclosure url="${SITE}/og/blog/${getPostSlug(post)}.png" length="0" type="image/png" />`,
        post.data.readTime
          ? `<article:readingTime>${post.data.readTime} min</article:readingTime>`
          : '',
        post.data.series ? `<article:series>${escapeXml(post.data.series)}</article:series>` : '',
        post.data.seriesOrder
          ? `<article:seriesOrder>${post.data.seriesOrder}</article:seriesOrder>`
          : '',
      ]
        .filter(Boolean)
        .join('\n'),
    })),
  });
}

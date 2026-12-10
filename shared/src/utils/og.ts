import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import { type OgDesign, ogDesign } from '../config/site';

export type { OgDesign };

export interface OgImageOptions {
  title: string;
  description?: string;
  siteName: string;
  design?: OgDesign;
  /** SVG markup of the mark shown next to the site name; omit for none. */
  logoSvg?: string;
}

/**
 * Generate a 1200x630 PNG Open Graph image.
 * Uses Satori (HTML→SVG) + resvg (SVG→PNG).
 * Must run in Node.js (not in Cloudflare Workers).
 */
export async function generateOgImage(
  options: OgImageOptions,
  // Pass the Buffer itself, not `buffer.buffer`: a Node Buffer can be a view into a larger
  // shared ArrayBuffer, so `.buffer` may start with unrelated bytes.
  fontData: Buffer
): Promise<Uint8Array> {
  const { title, description, siteName, design = ogDesign, logoSvg } = options;

  const svg = await satori(
    {
      type: 'div',
      props: {
        style: {
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: '100%',
          height: '100%',
          boxSizing: 'border-box',
          padding: '60px 80px',
          background: design.background,
          color: design.text,
          fontFamily: 'Inter',
        },
        children: [
          {
            type: 'div',
            props: {
              style: { display: 'flex', flexDirection: 'column', gap: '20px' },
              children: [
                {
                  type: 'div',
                  props: {
                    style: {
                      fontSize: title.length > 40 ? 48 : 56,
                      fontWeight: 700,
                      lineHeight: 1.2,
                      letterSpacing: '-0.02em',
                    },
                    children: title,
                  },
                },
                ...(description
                  ? [
                      {
                        type: 'div',
                        props: {
                          style: {
                            fontSize: 24,
                            color: design.muted,
                            lineHeight: 1.5,
                          },
                          children:
                            description.length > 120
                              ? `${description.slice(0, 117)}...`
                              : description,
                        },
                      },
                    ]
                  : []),
              ],
            },
          },
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderTop: `1px solid ${design.border}`,
                paddingTop: '24px',
              },
              children: [
                {
                  type: 'div',
                  props: {
                    style: { display: 'flex', alignItems: 'center', gap: '16px' },
                    children: [
                      ...(logoSvg
                        ? [
                            {
                              type: 'img',
                              props: {
                                src: `data:image/svg+xml;base64,${Buffer.from(logoSvg).toString('base64')}`,
                                width: 48,
                                height: 48,
                                style: { width: 48, height: 48 },
                              },
                            },
                          ]
                        : []),
                      {
                        type: 'div',
                        props: {
                          style: { fontSize: 22, fontWeight: 600 },
                          children: siteName,
                        },
                      },
                    ],
                  },
                },
                ...(design.tagline
                  ? [
                      {
                        type: 'div',
                        props: {
                          style: { fontSize: 18, color: design.muted },
                          children: design.tagline,
                        },
                      },
                    ]
                  : []),
              ],
            },
          },
        ],
      },
    },
    {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: 'Inter',
          data: fontData,
          weight: 700,
          style: 'normal',
        },
      ],
    }
  );

  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: 1200 },
  });

  return new Uint8Array(resvg.render().asPng());
}

export interface OgPage {
  /** Output path relative to the app's `public/og/`, e.g. `de/home.png`. */
  file: string;
  title: string;
  description?: string;
}

/**
 * Render OG images into `<app>/public/og/`. Inter 700 is resolved from the app's own
 * `@fontsource/inter` dependency; the design comes from `ogDesign` in `config/site.ts`
 * unless the app passes its own. The mark is the app's `public/favicon.svg` (paths only,
 * so it renders without fonts) when present.
 * @param appRoot the app directory, e.g. `new URL('..', import.meta.url)` from `scripts/`
 */
export async function writeOgImages(
  appRoot: URL,
  siteName: string,
  pages: OgPage[],
  design: OgDesign = ogDesign
) {
  const require = createRequire(new URL('package.json', appRoot));
  const fontData = readFileSync(
    require.resolve('@fontsource/inter/files/inter-latin-700-normal.woff')
  );
  const publicDir = join(fileURLToPath(appRoot), 'public');
  const logoPath = join(publicDir, 'favicon.svg');
  const logoSvg = existsSync(logoPath) ? readFileSync(logoPath, 'utf8') : undefined;
  const outDir = join(publicDir, 'og');

  console.log('Generating OG images...');
  for (const page of pages) {
    const outPath = join(outDir, page.file);
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, await generateOgImage({ ...page, siteName, design, logoSvg }, fontData));
    console.log(`  ✓ ${page.file}`);
  }
  console.log('Done.');
}

import type { APIRoute } from 'astro';
import { languages } from '../i18n/translations';

export const prerender = false;

const SITE = 'https://fitotech.lu';

/**
 * Routes that exist in every locale. Kept as a hand-maintained list because
 * pages are rendered on demand — there is no static route manifest to read.
 * Add a page here when you add it under src/pages/.
 */
const LOCALISED = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/m60', priority: '0.9', changefreq: 'weekly' },
  { path: '/m60-hotels', priority: '0.9', changefreq: 'weekly' },
  { path: '/m60-demo', priority: '0.8', changefreq: 'monthly' },
  { path: '/products', priority: '0.7', changefreq: 'monthly' },
  { path: '/microgreens', priority: '0.7', changefreq: 'monthly' },
  { path: '/ft100', priority: '0.7', changefreq: 'monthly' },
  { path: '/ft7', priority: '0.7', changefreq: 'monthly' },
  { path: '/m30', priority: '0.9', changefreq: 'weekly' },
  // The shop. /checkout and /order/<id> are deliberately absent: a basket and
  // a per-order confirmation are private pages, and both carry noindex.
  { path: '/cartridges', priority: '0.8', changefreq: 'weekly' },
  { path: '/technologies', priority: '0.6', changefreq: 'monthly' },
  { path: '/innovation', priority: '0.6', changefreq: 'monthly' },
  { path: '/history', priority: '0.5', changefreq: 'yearly' },
  { path: '/contacts', priority: '0.6', changefreq: 'yearly' },
  { path: '/privacy', priority: '0.3', changefreq: 'yearly' },
];

/** Routes that exist only in English. */
const EN_ONLY = [{ path: '/m60p', priority: '0.5', changefreq: 'monthly' }];

const locales = Object.keys(languages);
const href = (lang: string, path: string) =>
  `${SITE}${lang === 'en' ? '' : `/${lang}`}${path === '/' ? '/' : path}`;

export const GET: APIRoute = () => {
  const today = new Date().toISOString().slice(0, 10);
  const urls: string[] = [];

  for (const { path, priority, changefreq } of LOCALISED) {
    for (const lang of locales) {
      const alternates = locales
        .map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${href(l, path)}" />`)
        .join('\n');
      urls.push(
        `  <url>\n` +
          `    <loc>${href(lang, path)}</loc>\n` +
          `    <lastmod>${today}</lastmod>\n` +
          `    <changefreq>${changefreq}</changefreq>\n` +
          `    <priority>${priority}</priority>\n` +
          `${alternates}\n` +
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${href('en', path)}" />\n` +
          `  </url>`
      );
    }
  }

  for (const { path, priority, changefreq } of EN_ONLY) {
    urls.push(
      `  <url>\n` +
        `    <loc>${href('en', path)}</loc>\n` +
        `    <lastmod>${today}</lastmod>\n` +
        `    <changefreq>${changefreq}</changefreq>\n` +
        `    <priority>${priority}</priority>\n` +
        `  </url>`
    );
  }

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    urls.join('\n') +
    `\n</urlset>\n`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};

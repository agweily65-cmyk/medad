import fs from 'node:fs';
import path from 'node:path';
import { INITIAL_ARTICLES } from '../src/data/articles.ts';
import { INITIAL_BOOKS } from '../src/data/books.ts';

const ARABIC_DIGITS: Record<string, string> = {
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
};

function toIsoDate(raw: string): string {
  const normalized = raw
    .replace(/[٠-٩]/g, (d) => ARABIC_DIGITS[d] || d)
    .replace(/\//g, '-')
    .trim();
  const match = normalized.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!match) return new Date().toISOString().slice(0, 10);
  const [, y, m, d] = match;
  return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
}

const siteUrl = (
  process.env.VITE_SITE_URL ||
  process.env.SITE_URL ||
  'https://midad-journal.com'
).replace(/\/+$/, '');

interface SitemapEntry {
  loc: string;
  lastmod?: string;
  changefreq: string;
  priority: string;
}

const today = new Date().toISOString().slice(0, 10);

const entries: SitemapEntry[] = [
  { loc: `${siteUrl}/`, lastmod: today, changefreq: 'daily', priority: '1.0' },
  { loc: `${siteUrl}/articles`, lastmod: today, changefreq: 'daily', priority: '0.9' },
  { loc: `${siteUrl}/books`, lastmod: today, changefreq: 'weekly', priority: '0.9' },
  { loc: `${siteUrl}/about`, lastmod: today, changefreq: 'monthly', priority: '0.6' },
  { loc: `${siteUrl}/contact`, lastmod: today, changefreq: 'monthly', priority: '0.6' },
  { loc: `${siteUrl}/privacy`, lastmod: today, changefreq: 'yearly', priority: '0.4' },
  { loc: `${siteUrl}/terms`, lastmod: today, changefreq: 'yearly', priority: '0.4' },
  { loc: `${siteUrl}/dmca`, lastmod: today, changefreq: 'yearly', priority: '0.4' },
];

for (const article of INITIAL_ARTICLES) {
  if (article.status !== 'published') continue;
  entries.push({
    loc: `${siteUrl}/article/${encodeURIComponent(article.slug)}`,
    lastmod: toIsoDate(article.updatedAt || article.publishedAt),
    changefreq: 'monthly',
    priority: article.featured ? '0.9' : '0.8',
  });
}

for (const book of INITIAL_BOOKS) {
  if (book.status !== 'published') continue;
  entries.push({
    loc: `${siteUrl}/book/${encodeURIComponent(book.slug)}`,
    lastmod: toIsoDate(book.updatedAt || book.publishedAt),
    changefreq: 'monthly',
    priority: '0.8',
  });
}

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (entry) => `  <url>
    <loc>${entry.loc}</loc>${entry.lastmod ? `\n    <lastmod>${entry.lastmod}</lastmod>` : ''}
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

const robotsTxt = `User-agent: *
Allow: /
Disallow: /admin

Sitemap: ${siteUrl}/sitemap.xml
`;

const publicDir = path.resolve(process.cwd(), 'public');
fs.mkdirSync(publicDir, { recursive: true });
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf8');

console.log(`Generated sitemap.xml (${entries.length} clean URLs) and robots.txt for ${siteUrl}`);

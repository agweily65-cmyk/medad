interface SeoOptions {
  title: string;
  description: string;
  type?: 'website' | 'article' | 'book';
  canonicalPath?: string;
  image?: string;
  jsonLd?: Record<string, unknown>;
}

const DEFAULT_JSON_LD_ID = 'midad-dynamic-jsonld';
export const DEFAULT_OG_IMAGE = '/src/assets/images/hero_editorial_1798328718382.jpg';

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

export function toIsoDate(arabicOrIso: string): string {
  const normalized = arabicOrIso
    .replace(/[٠-٩]/g, (d) => ARABIC_DIGITS[d] || d)
    .replace(/\//g, '-')
    .trim();
  const match = normalized.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!match) return new Date().toISOString().slice(0, 10);
  const [, y, m, d] = match;
  return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
}

export function getSiteOrigin(): string {
  const envUrl = (import.meta.env.VITE_SITE_URL || '').trim().replace(/\/+$/, '');
  if (envUrl) return envUrl;
  return typeof window !== 'undefined' ? window.location.origin : '';
}

export function toAbsoluteUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return `${getSiteOrigin()}${DEFAULT_OG_IMAGE}`;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const cleanPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${getSiteOrigin()}${cleanPath}`;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applySeo({
  title,
  description,
  type = 'website',
  canonicalPath,
  image,
  jsonLd,
}: SeoOptions): void {
  const cleanPath =
    canonicalPath ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
  const normalizedPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
  const canonicalUrl = `${getSiteOrigin()}${normalizedPath}`;
  const ogImageUrl = toAbsoluteUrl(image || DEFAULT_OG_IMAGE);

  document.title = title;
  upsertMeta('name', 'description', description);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:type', type);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:image', ogImageUrl);
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
  upsertMeta('name', 'twitter:image', ogImageUrl);

  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', canonicalUrl);

  const existingScript = document.getElementById(DEFAULT_JSON_LD_ID);
  if (existingScript) existingScript.remove();

  if (jsonLd) {
    const script = document.createElement('script');
    script.id = DEFAULT_JSON_LD_ID;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(jsonLd);
    document.head.appendChild(script);
  }
}

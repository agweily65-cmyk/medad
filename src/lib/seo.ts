interface SeoOptions {
  title: string;
  description: string;
  type?: 'website' | 'article' | 'book';
  jsonLd?: Record<string, unknown>;
}

const DEFAULT_JSON_LD_ID = 'midad-dynamic-jsonld';

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applySeo({ title, description, type = 'website', jsonLd }: SeoOptions): void {
  document.title = title;
  upsertMeta('name', 'description', description);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:type', type);
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);

  const canonicalUrl = `${window.location.origin}${window.location.pathname}${window.location.hash}`;
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', canonicalUrl);
  upsertMeta('property', 'og:url', canonicalUrl);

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

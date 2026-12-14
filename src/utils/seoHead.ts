import { BASE_ORIGIN, HreflangEntry, RouteSeoPayload } from './schemaBuilder';

const SCHEMA_SCRIPT_ID = 'redstream-schema';

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applySeoHead(payload: Partial<RouteSeoPayload> & { title: string; canonicalUrl?: string; schemaGraph: Record<string, unknown> }): void {
  const origin = BASE_ORIGIN;
  const canonical = payload.canonicalUrl || `${origin}${window.location.pathname}`;

  if (payload.lang) {
    document.documentElement.lang = payload.lang;
  }
  if (payload.dir) {
    document.documentElement.dir = payload.dir;
  }

  document.title = payload.title;
  if (payload.description) {
    upsertMeta('name', 'description', payload.description);
    upsertMeta('property', 'og:description', payload.description);
    upsertMeta('property', 'twitter:description', payload.description);
  }

  upsertMeta('name', 'robots', payload.robots || 'index, follow');
  upsertMeta('property', 'og:type', payload.ogType || 'website');
  upsertMeta('property', 'og:url', canonical);
  upsertMeta('property', 'og:title', payload.title);
  upsertMeta('property', 'twitter:url', canonical);
  upsertMeta('property', 'twitter:title', payload.title);

  if (payload.ogImage) {
    upsertMeta('property', 'og:image', payload.ogImage);
    upsertMeta('property', 'twitter:image', payload.ogImage);
  }

  // Replace canonical & hreflang tags cleanly (zero duplicates)
  document.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang]').forEach(el => el.remove());

  const canonicalEl = document.createElement('link');
  canonicalEl.setAttribute('rel', 'canonical');
  canonicalEl.setAttribute('href', canonical);
  document.head.appendChild(canonicalEl);

  const hreflangs: HreflangEntry[] = payload.hreflangs || [];
  hreflangs.forEach(entry => {
    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', entry.lang);
    link.setAttribute('href', entry.href);
    document.head.appendChild(link);
  });

  // Replace single unified JSON-LD script in-place
  let schemaEl = document.getElementById(SCHEMA_SCRIPT_ID) as HTMLScriptElement | null;
  if (!schemaEl) {
    schemaEl = document.createElement('script');
    schemaEl.id = SCHEMA_SCRIPT_ID;
    schemaEl.type = 'application/ld+json';
    document.head.appendChild(schemaEl);
  }
  schemaEl.text = JSON.stringify(payload.schemaGraph);
}

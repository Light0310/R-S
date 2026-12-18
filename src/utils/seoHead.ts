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

function dedupeSchemaGraph(schemaGraph: Record<string, unknown>): Record<string, unknown> {
  const graph = schemaGraph['@graph'];
  if (!Array.isArray(graph)) return schemaGraph;

  const seenKeys = new Set<string>();
  const deduped: unknown[] = [];

  for (const rawNode of graph) {
    if (!rawNode || typeof rawNode !== 'object') continue;
    const node = rawNode as Record<string, unknown>;
    const id = typeof node['@id'] === 'string' ? node['@id'] : '';
    const type = typeof node['@type'] === 'string' ? node['@type'] : Array.isArray(node['@type']) ? node['@type'].join(',') : '';
    const key = id ? `id:${id}` : type ? `type:${type}` : '';
    if (key && seenKeys.has(key)) continue;
    if (key) seenKeys.add(key);
    deduped.push(node);
  }

  return { ...schemaGraph, '@graph': deduped };
}

export function applySeoHead(payload: Partial<RouteSeoPayload> & { title: string; canonicalUrl?: string; schemaGraph: Record<string, unknown> }): void {
  const origin = BASE_ORIGIN;
  const canonical = payload.canonicalUrl || `${origin}${window.location.pathname}`;
  const cleanGraph = dedupeSchemaGraph(payload.schemaGraph);
  const serializedSchema = JSON.stringify(cleanGraph);

  // Remove any accidental extra/duplicate JSON-LD script tags so exactly one schema graph exists in DOM
  document.querySelectorAll('script[type="application/ld+json"]').forEach(el => {
    if (el.id !== SCHEMA_SCRIPT_ID) {
      el.remove();
    }
  });

  let schemaEl = document.getElementById(SCHEMA_SCRIPT_ID) as HTMLScriptElement | null;
  const hreflangs: HreflangEntry[] = payload.hreflangs || [];
  const nextSignature = `${canonical}|${payload.title}|${payload.lang || ''}|${serializedSchema}|${hreflangs.map(h => h.lang + h.href).join(',')}`;
  if (schemaEl && schemaEl.dataset.seoSig === nextSignature) {
    return;
  }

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

  hreflangs.forEach(entry => {
    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', entry.lang);
    link.setAttribute('href', entry.href);
    document.head.appendChild(link);
  });

  // Replace single unified JSON-LD script in-place
  if (!schemaEl) {
    schemaEl = document.createElement('script');
    schemaEl.id = SCHEMA_SCRIPT_ID;
    schemaEl.type = 'application/ld+json';
    document.head.appendChild(schemaEl);
  }
  schemaEl.dataset.seoSig = nextSignature;
  schemaEl.text = serializedSchema;
}

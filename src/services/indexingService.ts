import crypto from 'crypto';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, getAdminDb } from './firebaseAdmin';
import { BlogPostItem } from './blogStorage';
import { BASE_ORIGIN } from '../utils/schemaBuilder';
import { COUNTRIES_DATA } from '../data/geoCountries';
import { DEVICE_SLUGS } from '../data/deviceGuides';
import { LIVE_MATCHES } from '../data/liveMatches';

export interface IndexingMetaState {
  last_ping_at?: string;
  last_ping_count?: number;
  last_urls_sample?: string[];
  websub_ok?: boolean;
  websub_status?: number;
  websub_message?: string;
  indexnow_ok?: boolean;
  indexnow_status?: number;
  indexnow_message?: string;
  total_pings?: number;
}

const META_COLLECTION = 'seo_meta';
const INDEXING_META_DOC_ID = 'indexing_state';
const WEBSUB_HUB_URL = 'https://pubsubhubbub.appspot.com/';
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

/**
 * Resolves the stable IndexNow verification key.
 * Falls back to a deterministic 32-char hex token derived from BASE_ORIGIN so verification
 * survives ephemeral container restarts even when INDEXNOW_KEY is not explicitly set.
 */
export function getIndexNowKey(): string {
  const configured = process.env.INDEXNOW_KEY?.trim();
  if (configured && /^[a-zA-Z0-9-]{8,128}$/.test(configured)) {
    return configured;
  }
  return crypto
    .createHash('sha256')
    .update(`redstream-indexnow:${BASE_ORIGIN}`)
    .digest('hex')
    .slice(0, 32);
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toRfc822Date(rawDate?: string): string {
  const parsed = rawDate ? new Date(rawDate) : new Date();
  return Number.isNaN(parsed.getTime()) ? new Date().toUTCString() : parsed.toUTCString();
}

/**
 * Generates an RSS 2.0 feed with Atom self & Google WebSub hub discovery links
 * covering the newest published guides, live sports hubs, and regional portals.
 */
export function buildRssFeedXml(posts: BlogPostItem[], origin = BASE_ORIGIN): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const feedUrl = `${cleanOrigin}/feed.xml`;
  const published = posts
    .filter(p => p.status !== 'draft')
    .sort((a, b) => new Date(b.date || b.created_at || 0).getTime() - new Date(a.date || a.created_at || 0).getTime())
    .slice(0, 40);

  const nowRfc822 = new Date().toUTCString();

  const itemsXml = published
    .map(post => {
      const lang = post.lang || 'en';
      const itemUrl = `${cleanOrigin}/${lang}/blog/${post.slug}`;
      const pubDate = toRfc822Date(post.date || post.created_at);
      const categories = (Array.isArray(post.tags) ? post.tags : ['IPTV', '4K Streaming'])
        .slice(0, 5)
        .map(tag => `      <category>${escapeXml(String(tag))}</category>`)
        .join('\n');

      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(itemUrl)}</link>
      <guid isPermaLink="true">${escapeXml(itemUrl)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(post.description || post.title)}</description>
${categories}
    </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>RedStream™ 4K IPTV Guides &amp; Updates</title>
    <link>${escapeXml(cleanOrigin)}/</link>
    <description>Latest 4K IPTV setup guides, device configurations, live sports broadcast hubs, and zero-buffering optimization tutorials.</description>
    <language>en</language>
    <lastBuildDate>${nowRfc822}</lastBuildDate>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
    <atom:link href="${WEBSUB_HUB_URL}" rel="hub" />
${itemsXml}
  </channel>
</rss>`;
}

export async function getIndexingMetaState(): Promise<IndexingMetaState> {
  try {
    const adminDb = getAdminDb();
    if (adminDb) {
      const snap = await adminDb.collection(META_COLLECTION).doc(INDEXING_META_DOC_ID).get();
      return snap.exists ? (snap.data() as IndexingMetaState) : {};
    }
    const snap = await getDoc(doc(db, META_COLLECTION, INDEXING_META_DOC_ID));
    return snap.exists() ? (snap.data() as IndexingMetaState) : {};
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn('[Indexing] Could not read indexing_state:', msg);
    return {};
  }
}

async function persistIndexingMetaState(updates: IndexingMetaState): Promise<void> {
  try {
    const adminDb = getAdminDb();
    if (adminDb) {
      await adminDb.collection(META_COLLECTION).doc(INDEXING_META_DOC_ID).set(updates, { merge: true });
      return;
    }
    await setDoc(doc(db, META_COLLECTION, INDEXING_META_DOC_ID), updates, { merge: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn('[Indexing] Could not persist indexing_state:', msg);
  }
}

export async function pingGoogleWebSubFeed(feedUrl = `${BASE_ORIGIN}/feed.xml`): Promise<{
  ok: boolean;
  status: number;
  message: string;
}> {
  try {
    const body = new URLSearchParams({
      'hub.mode': 'publish',
      'hub.url': feedUrl,
    });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const resp = await fetch(WEBSUB_HUB_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
      signal: controller.signal,
    });
    clearTimeout(timer);

    const ok = resp.status >= 200 && resp.status < 300;
    return {
      ok,
      status: resp.status,
      message: ok ? `WebSub hub notified (HTTP ${resp.status})` : `WebSub returned HTTP ${resp.status}`,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      status: 0,
      message: `WebSub request error: ${msg}`,
    };
  }
}

export async function submitIndexNowUrls(
  urls: string[],
  origin = BASE_ORIGIN
): Promise<{
  ok: boolean;
  status: number;
  submittedCount: number;
  message: string;
}> {
  const cleanOrigin = origin.replace(/\/+$/, '');
  let parsedHost = 'www.red-stream.store';
  try {
    parsedHost = new URL(cleanOrigin).host;
  } catch {
    // fallback host preserved
  }

  const normalizedUrls = Array.from(
    new Set(
      urls
        .map(u => u.trim())
        .filter(Boolean)
        .map(u => (u.startsWith('http://') || u.startsWith('https://') ? u : `${cleanOrigin}${u.startsWith('/') ? '' : '/'}${u}`))
        .filter(u => {
          try {
            return new URL(u).host === parsedHost;
          } catch {
            return false;
          }
        })
    )
  ).slice(0, 100);

  if (normalizedUrls.length === 0) {
    return { ok: false, status: 400, submittedCount: 0, message: 'No valid same-host URLs provided for IndexNow.' };
  }

  const key = getIndexNowKey();
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const resp = await fetch(INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: parsedHost,
        key,
        keyLocation: `${cleanOrigin}/${key}.txt`,
        urlList: normalizedUrls,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    const ok = resp.status === 200 || resp.status === 202;
    return {
      ok,
      status: resp.status,
      submittedCount: normalizedUrls.length,
      message: ok
        ? `IndexNow accepted ${normalizedUrls.length} URL(s) (HTTP ${resp.status})`
        : `IndexNow returned HTTP ${resp.status}`,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      status: 0,
      submittedCount: 0,
      message: `IndexNow error: ${msg}`,
    };
  }
}

export function collectPrioritySiteUrls(posts: BlogPostItem[], origin = BASE_ORIGIN): string[] {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const urls: string[] = [
    `${cleanOrigin}/`,
    `${cleanOrigin}/fr/home`,
    `${cleanOrigin}/ar/home`,
    `${cleanOrigin}/es/home`,
    `${cleanOrigin}/de/home`,
    `${cleanOrigin}/matches`,
    ...Object.keys(COUNTRIES_DATA).map(slug => `${cleanOrigin}/iptv-${slug}`),
    ...DEVICE_SLUGS.map(slug => `${cleanOrigin}/devices/${slug}`),
    ...LIVE_MATCHES.map(m => `${cleanOrigin}/matches/${m.slug}`),
    ...posts
      .filter(p => p.status !== 'draft')
      .slice(0, 20)
      .map(p => `${cleanOrigin}/${p.lang || 'en'}/blog/${p.slug}`),
  ];
  return Array.from(new Set(urls));
}

/**
 * Triggers non-blocking-safe WebSub + IndexNow notifications and logs telemetry to Firestore.
 */
export async function pingRapidIndexing(
  urls: string[],
  origin = BASE_ORIGIN
): Promise<{
  success: boolean;
  websub: { ok: boolean; status: number; message: string };
  indexnow: { ok: boolean; status: number; submittedCount: number; message: string };
  state: IndexingMetaState;
}> {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const [websub, indexnow, prev] = await Promise.all([
    pingGoogleWebSubFeed(`${cleanOrigin}/feed.xml`),
    submitIndexNowUrls(urls, cleanOrigin),
    getIndexingMetaState(),
  ]);

  const nextState: IndexingMetaState = {
    last_ping_at: new Date().toISOString(),
    last_ping_count: indexnow.submittedCount || urls.length,
    last_urls_sample: urls.slice(0, 5),
    websub_ok: websub.ok,
    websub_status: websub.status,
    websub_message: websub.message,
    indexnow_ok: indexnow.ok,
    indexnow_status: indexnow.status,
    indexnow_message: indexnow.message,
    total_pings: (prev.total_pings || 0) + 1,
  };

  await persistIndexingMetaState(nextState);

  return {
    success: websub.ok || indexnow.ok,
    websub,
    indexnow,
    state: nextState,
  };
}

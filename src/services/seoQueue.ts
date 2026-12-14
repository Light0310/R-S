import axios from 'axios';
import crypto from 'crypto';
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc, updateDoc } from 'firebase/firestore';
import { db, getAdminDb } from './firebaseAdmin';
import { Language } from '../types';

export type QueryStatus = 'pending' | 'researched' | 'completed' | 'failed';
export type SeoPillar = 'device' | 'player' | 'sports' | 'comparison' | 'geo';

export interface SeoQueryItem {
  id: string;
  query_string: string;
  lang: Language;
  pillar: SeoPillar;
  status: QueryStatus;
  created_at: string;
  updated_at?: string;
  last_error?: string;
}

export interface SeoLinkTargetItem {
  id: string;
  url: string;
  title: string | null;
  snippet: string | null;
  source_query_id: string;
  source_query: string | null;
  lang: Language;
  related_questions?: string[];
  created_at: string;
}

export interface CronMetaState {
  seeded?: boolean;
  last_auto_run_at?: string;
  last_lang?: Language;
  last_slug?: string;
  last_status?: string;
  last_error?: string;
}

const QUERIES_COLLECTION = 'seo_queries';
const LINKS_COLLECTION = 'seo_link_targets';
const BACKLINKS_COLLECTION = 'seo_backlinks';
const META_COLLECTION = 'seo_meta';
const CRON_META_DOC_ID = 'cron_state';

export type BacklinkStatus = 'new' | 'contacted' | 'placed' | 'ignored';
export type DorkCategory = 'Listicle / Blog' | 'Forum / Community' | 'Guest / Resource';

export interface SeoBacklinkOpportunity {
  id: string;
  url: string;
  domain: string;
  title: string;
  snippet: string;
  dork_query: string;
  category: DorkCategory;
  status: BacklinkStatus;
  created_at: string;
}

export const DORK_PRESETS: Record<string, { label: string; dork: string; hl: string; gl: string }> = {
  listicles: {
    label: 'Tech Listicles',
    dork: '("best firestick apps" OR "best streaming players") ("tivimate" OR "ibo player" OR "smarters") -site:red-stream.store',
    hl: 'en',
    gl: 'us',
  },
  forums: {
    label: 'Reddit & Forums',
    dork: 'site:reddit.com ("tivimate" OR "ibo player" OR "firestick 4k") ("buffering" OR "settings" OR "setup")',
    hl: 'en',
    gl: 'us',
  },
  comparisons: {
    label: 'Cord-Cutting Guides',
    dork: '("cord cutting guide" OR "cable tv alternatives") ("firestick" OR "smart tv") 2026 -site:red-stream.store',
    hl: 'en',
    gl: 'us',
  },
  french_hubs: {
    label: 'FR Forums & Guides',
    dork: '("tivimate" OR "iptv smarters" OR "smart tv") ("forum" OR "comparatif" OR "tutoriel") site:.fr -site:red-stream.store',
    hl: 'fr',
    gl: 'fr',
  },
  guest_resources: {
    label: 'Guest Post Pages',
    dork: '("write for us" OR "guest post" OR "contribute") ("smart tv" OR "streaming" OR "cord cutting")',
    hl: 'en',
    gl: 'us',
  },
};

const TOPIC_STOPWORDS = new Set([
  'how', 'to', 'the', 'and', 'for', 'with', 'in', 'on', 'of', 'best', 'top', 'guide',
  'complete', 'ultimate', 'practical', 'setup', '2025', '2026', '2027',
  'comment', 'pour', 'les', 'des', 'sur', 'dans', 'avec', 'meilleur', 'meilleure', 'guide',
  'como', 'para', 'los', 'con', 'en', 'mejor', 'guia',
  'wie', 'mit', 'und', 'fur', 'auf', 'die', 'der', 'das',
  'hoe', 'met', 'voor', 'een', 'van',
  'كيف', 'في', 'على', 'من', 'مع', 'افضل', 'شرح', 'دليل',
  'как', 'для', 'без', 'на', 'в', 'и',
]);

function normalizeTopicTokens(input: string): Set<string> {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06ff\u0400-\u04ff\s]/g, ' ')
    .split(/\s+/)
    .map(w => w.trim())
    .filter(w => w.length >= 2 && !TOPIC_STOPWORDS.has(w));
  return new Set(cleaned);
}

/**
 * Computes token Jaccard similarity (0..1) between two topic strings to prevent SEO keyword cannibalization.
 */
export function computeTopicSimilarity(topicA: string, topicB: string): number {
  const tokensA = normalizeTopicTokens(topicA);
  const tokensB = normalizeTopicTokens(topicB);
  if (tokensA.size === 0 || tokensB.size === 0) return 0;
  let intersection = 0;
  for (const t of tokensA) {
    if (tokensB.has(t)) intersection++;
  }
  const union = tokensA.size + tokensB.size - intersection;
  return union > 0 ? intersection / union : 0;
}

export function findDuplicateTopic(
  candidate: string,
  existingTitles: string[],
  threshold = 0.55
): { matchedTitle: string; score: number } | null {
  let best: { matchedTitle: string; score: number } | null = null;
  for (const existing of existingTitles) {
    const score = computeTopicSimilarity(candidate, existing);
    if (score >= threshold && (!best || score > best.score)) {
      best = { matchedTitle: existing, score };
    }
  }
  return best;
}

const SUPPORTED_LANGS: readonly Language[] = ['en', 'fr', 'ar', 'es', 'de', 'nl', 'ru'] as const;

const SERP_LOCALE_MAP: Record<Language, { hl: string; gl: string }> = {
  en: { hl: 'en', gl: 'us' },
  fr: { hl: 'fr', gl: 'fr' },
  ar: { hl: 'ar', gl: 'ma' },
  es: { hl: 'es', gl: 'es' },
  de: { hl: 'de', gl: 'de' },
  nl: { hl: 'nl', gl: 'nl' },
  ru: { hl: 'ru', gl: 'ru' },
};

const STARTER_SEO_QUERIES: Array<{ query_string: string; lang: Language; pillar: SeoPillar }> = [
  {
    query_string: 'Apple TV 4K vs Nvidia Shield Pro for 60FPS Live Sports (2026)',
    lang: 'en',
    pillar: 'comparison',
  },
  {
    query_string: 'How to Configure EPG Time Offset and Catch-Up TV on TiviMate',
    lang: 'en',
    pillar: 'player',
  },
  {
    query_string: 'LG webOS vs Samsung Tizen Native IPTV Players Compared',
    lang: 'en',
    pillar: 'device',
  },
  {
    query_string: 'Fixing HEVC Audio Desync and Frame Drops on Fire TV Stick 4K Max',
    lang: 'en',
    pillar: 'device',
  },
  {
    query_string: 'Meilleure application IPTV sur Samsung Tizen TV et LG webOS en 2026',
    lang: 'fr',
    pillar: 'device',
  },
  {
    query_string: 'Configurer TiviMate et EPG sans coupure pour la Ligue des Champions',
    lang: 'fr',
    pillar: 'sports',
  },
  {
    query_string: 'Comment regarder la Premier League et la Ligue 1 en 4K HDR fluide',
    lang: 'fr',
    pillar: 'sports',
  },
  {
    query_string: 'شرح ضبط تطبيق TiviMate و IBO Player على شاشات سامسونج و LG',
    lang: 'ar',
    pillar: 'player',
  },
  {
    query_string: 'أفضل إعدادات تشغيل المباريات المباشرة 4K بدون تقطيع على Firestick',
    lang: 'ar',
    pillar: 'sports',
  },
  {
    query_string: 'Cómo configurar IPTV Smarters Pro y TiviMate en Smart TV Samsung y LG',
    lang: 'es',
    pillar: 'player',
  },
  {
    query_string: 'Mejores ajustes de red y DNS para ver fútbol en 4K sin cortes',
    lang: 'es',
    pillar: 'sports',
  },
  {
    query_string: 'TiviMate Premium & EPG richtig auf Fire TV Stick 4K Max einrichten',
    lang: 'de',
    pillar: 'player',
  },
  {
    query_string: 'Beste 4K streaming spelers en instellingen voor Ziggo en KPN glasvezel',
    lang: 'nl',
    pillar: 'device',
  },
  {
    query_string: 'Настройка TiviMate и IPTV Smarters Pro для трансляций 4K без буферизации',
    lang: 'ru',
    pillar: 'player',
  },
];

function normalizeLang(raw?: string): Language {
  if (raw && (SUPPORTED_LANGS as readonly string[]).includes(raw)) {
    return raw as Language;
  }
  return 'en';
}

function makeQueryDocId(queryString: string, lang: Language): string {
  const ascii = queryString
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48);
  const hash = crypto.createHash('sha1').update(`${lang}:${queryString.trim().toLowerCase()}`).digest('hex').slice(0, 8);
  return `${lang}-${ascii || 'topic'}-${hash}`;
}

function makeLinkDocId(sourceQueryId: string, url: string): string {
  const hash = crypto.createHash('sha1').update(`${sourceQueryId}:${url}`).digest('hex').slice(0, 16);
  return `lt-${hash}`;
}

export function inferPillar(queryString: string): SeoPillar {
  const lower = queryString.toLowerCase();
  if (/vs|compar|alternative|différence|مقارنة/.test(lower)) return 'comparison';
  if (/tivimate|smarters|ibo|xciptv|epg|catch-up|player|تطبيق/.test(lower)) return 'player';
  if (/sport|league|champions|ufc|f1|football|match|مباريات|fútbol|ligue/.test(lower)) return 'sports';
  if (/france|uk|espana|germany|belgique|suisse|netherlands/.test(lower)) return 'geo';
  return 'device';
}

async function listCollection<T>(collectionName: string): Promise<T[]> {
  const adminDb = getAdminDb();
  if (adminDb) {
    const snap = await adminDb.collection(collectionName).get();
    return snap.docs.map(d => ({ ...(d.data() as T), id: d.id }));
  }
  const snap = await getDocs(collection(db, collectionName));
  return snap.docs.map(d => ({ ...(d.data() as T), id: d.id }));
}

async function setDocument(collectionName: string, docId: string, data: Record<string, unknown>, merge = true): Promise<void> {
  const adminDb = getAdminDb();
  if (adminDb) {
    await adminDb.collection(collectionName).doc(docId).set(data, { merge });
    return;
  }
  await setDoc(doc(db, collectionName, docId), data, { merge });
}

async function updateDocument(collectionName: string, docId: string, data: Record<string, unknown>): Promise<void> {
  const adminDb = getAdminDb();
  if (adminDb) {
    await adminDb.collection(collectionName).doc(docId).update(data);
    return;
  }
  await updateDoc(doc(db, collectionName, docId), data);
}

async function deleteDocument(collectionName: string, docId: string): Promise<void> {
  const adminDb = getAdminDb();
  if (adminDb) {
    await adminDb.collection(collectionName).doc(docId).delete();
    return;
  }
  await deleteDoc(doc(db, collectionName, docId));
}

export async function getCronMetaState(): Promise<CronMetaState> {
  try {
    const adminDb = getAdminDb();
    if (adminDb) {
      const snap = await adminDb.collection(META_COLLECTION).doc(CRON_META_DOC_ID).get();
      return snap.exists ? (snap.data() as CronMetaState) : {};
    }
    const snap = await getDoc(doc(db, META_COLLECTION, CRON_META_DOC_ID));
    return snap.exists() ? (snap.data() as CronMetaState) : {};
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn('[SEO Queue] Could not read cron_state (using defaults):', msg);
    return {};
  }
}

export async function updateCronMetaState(updates: Partial<CronMetaState>): Promise<void> {
  try {
    await setDocument(META_COLLECTION, CRON_META_DOC_ID, updates, true);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn('[SEO Queue] Could not persist cron_state:', msg);
  }
}

/**
 * Seeds starter high-intent SEO queries once when the Firestore `seo_queries` collection is empty.
 */
export async function initializeSeoQueue(): Promise<void> {
  try {
    const meta = await getCronMetaState();
    if (meta.seeded) {
      return;
    }

    const existing = await listCollection<SeoQueryItem>(QUERIES_COLLECTION);
    if (existing.length > 0) {
      await updateCronMetaState({ seeded: true });
      return;
    }

    const now = new Date().toISOString();
    for (const item of STARTER_SEO_QUERIES) {
      const id = makeQueryDocId(item.query_string, item.lang);
      await setDocument(QUERIES_COLLECTION, id, {
        id,
        query_string: item.query_string,
        lang: item.lang,
        pillar: item.pillar,
        status: 'pending',
        created_at: now,
        updated_at: now,
      });
    }
    await updateCronMetaState({ seeded: true });
    console.log(`[SEO Queue] Seeded ${STARTER_SEO_QUERIES.length} multilingual starter SEO queries.`);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn('[SEO Queue] Initialization skipped (Firestore unavailable):', msg);
  }
}

export async function getSeoQueueData(): Promise<{
  queries: SeoQueryItem[];
  links: SeoLinkTargetItem[];
  backlinks: SeoBacklinkOpportunity[];
}> {
  try {
    const [queries, links, backlinks] = await Promise.all([
      listCollection<SeoQueryItem>(QUERIES_COLLECTION),
      listCollection<SeoLinkTargetItem>(LINKS_COLLECTION),
      listCollection<SeoBacklinkOpportunity>(BACKLINKS_COLLECTION),
    ]);

    queries.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
    links.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
    backlinks.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
    return { queries, links, backlinks };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn('[SEO Queue] Error listing queue data:', msg);
    return { queries: [], links: [], backlinks: [] };
  }
}

export async function addSeoQuery(
  rawQuery: string,
  lang: Language = 'en',
  existingBlogTitles: string[] = []
): Promise<{ created: boolean; query?: SeoQueryItem; message: string }> {
  const cleaned = rawQuery.trim();
  if (!cleaned) {
    return { created: false, message: 'Query cannot be empty.' };
  }
  const targetLang = normalizeLang(lang);
  const existing = await listCollection<SeoQueryItem>(QUERIES_COLLECTION);
  const sameLangQueries = existing.filter(q => q.lang === targetLang);
  const duplicate = sameLangQueries.find(
    q => q.query_string.trim().toLowerCase() === cleaned.toLowerCase()
  );
  if (duplicate) {
    return { created: false, message: 'This exact keyword already exists in the queue for this language.' };
  }

  const nearConflict = findDuplicateTopic(cleaned, [
    ...sameLangQueries.map(q => q.query_string),
    ...existingBlogTitles,
  ]);
  if (nearConflict) {
    return {
      created: false,
      message: `Anti-duplication blocked (${Math.round(nearConflict.score * 100)}% overlap with "${nearConflict.matchedTitle}"). Use a distinct device/angle.`,
    };
  }

  const now = new Date().toISOString();
  const id = makeQueryDocId(cleaned, targetLang);
  const item: SeoQueryItem = {
    id,
    query_string: cleaned,
    lang: targetLang,
    pillar: inferPillar(cleaned),
    status: 'pending',
    created_at: now,
    updated_at: now,
  };
  await setDocument(QUERIES_COLLECTION, id, item as unknown as Record<string, unknown>);
  return { created: true, query: item, message: 'Keyword added to Firestore SEO queue.' };
}

export async function deleteSeoQuery(queryId: string): Promise<boolean> {
  if (!queryId) return false;
  await deleteDocument(QUERIES_COLLECTION, queryId);
  return true;
}

export async function markSeoQueryStatus(
  queryId: string,
  status: QueryStatus,
  lastError?: string
): Promise<void> {
  if (!queryId) return;
  const payload: Record<string, unknown> = {
    status,
    updated_at: new Date().toISOString(),
  };
  if (lastError !== undefined) {
    payload.last_error = lastError;
  }
  await updateDocument(QUERIES_COLLECTION, queryId, payload);
}

export async function getNextQueueQuery(
  preferredLang?: Language
): Promise<SeoQueryItem | null> {
  const { queries } = await getSeoQueueData();
  const candidates = queries.filter(q => q.status === 'researched' || q.status === 'pending');
  if (candidates.length === 0) return null;

  const langPool = preferredLang
    ? candidates.filter(q => q.lang === preferredLang)
    : candidates;
  const poolToPick = langPool.length > 0 ? langPool : candidates;

  // Prefer already-researched items first, oldest first
  const researched = poolToPick
    .filter(q => q.status === 'researched')
    .sort((a, b) => new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime());
  if (researched.length > 0) return researched[0];

  return poolToPick.sort((a, b) => new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime())[0];
}

export async function getSnippetsForQueryId(queryId: string): Promise<SeoLinkTargetItem[]> {
  if (!queryId) return [];
  const allLinks = await listCollection<SeoLinkTargetItem>(LINKS_COLLECTION);
  return allLinks.filter(l => l.source_query_id === queryId);
}

/**
 * Runs SerpAPI research for either a specific queryId or the oldest pending query in Firestore.
 * Stores top Google organic results + "People Also Ask" questions in `seo_link_targets`.
 */
export async function researchSeoQuery(queryId?: string): Promise<{
  success: boolean;
  processed: boolean;
  queryId?: string;
  query?: string;
  resultsParsed: number;
  newUrlsInserted: number;
  relatedQuestionsCount: number;
  message: string;
}> {
  const apiKey = process.env.SERPAPI_KEY?.trim();
  if (!apiKey) {
    return {
      success: false,
      processed: false,
      resultsParsed: 0,
      newUrlsInserted: 0,
      relatedQuestionsCount: 0,
      message: 'SERPAPI_KEY environment variable is missing.',
    };
  }

  const { queries, links: existingLinks } = await getSeoQueueData();
  const target = queryId
    ? queries.find(q => q.id === queryId)
    : queries
        .filter(q => q.status === 'pending')
        .sort((a, b) => new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime())[0];

  if (!target) {
    return {
      success: true,
      processed: false,
      resultsParsed: 0,
      newUrlsInserted: 0,
      relatedQuestionsCount: 0,
      message: 'No pending keywords waiting in the queue.',
    };
  }

  const locale = SERP_LOCALE_MAP[target.lang || 'en'];
  let serpData: {
    organic_results?: Array<{ link?: string; title?: string; snippet?: string }>;
    related_questions?: Array<{ question?: string; snippet?: string }>;
  } | null = null;

  try {
    const resp = await axios.get('https://serpapi.com/search', {
      timeout: 15000,
      params: {
        engine: 'google',
        q: target.query_string,
        hl: locale.hl,
        gl: locale.gl,
        num: 8,
        api_key: apiKey,
      },
    });
    serpData = resp.data;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    await markSeoQueryStatus(target.id, 'failed', msg);
    return {
      success: false,
      processed: true,
      queryId: target.id,
      query: target.query_string,
      resultsParsed: 0,
      newUrlsInserted: 0,
      relatedQuestionsCount: 0,
      message: `SerpAPI request failed: ${msg}`,
    };
  }

  const organicResults = Array.isArray(serpData?.organic_results) ? serpData.organic_results.slice(0, 6) : [];
  const relatedQuestions = Array.isArray(serpData?.related_questions)
    ? serpData.related_questions
        .map(rq => rq.question?.trim())
        .filter((q): q is string => Boolean(q))
        .slice(0, 5)
    : [];

  const existingLinkIds = new Set(existingLinks.map(l => l.id));
  const now = new Date().toISOString();
  let newUrlsInserted = 0;

  for (const item of organicResults) {
    if (!item.link) continue;
    const linkId = makeLinkDocId(target.id, item.link);
    if (!existingLinkIds.has(linkId)) {
      newUrlsInserted++;
    }
    await setDocument(LINKS_COLLECTION, linkId, {
      id: linkId,
      url: item.link,
      title: item.title || null,
      snippet: item.snippet || null,
      source_query_id: target.id,
      source_query: target.query_string,
      lang: target.lang,
      related_questions: relatedQuestions,
      created_at: now,
    });
  }

  // Ensure People Also Ask questions are still stored even if organic_results is sparse
  if (organicResults.length === 0 && relatedQuestions.length > 0) {
    const paaId = makeLinkDocId(target.id, `paa://${target.id}`);
    await setDocument(LINKS_COLLECTION, paaId, {
      id: paaId,
      url: `https://www.google.com/search?q=${encodeURIComponent(target.query_string)}`,
      title: `People Also Ask: ${target.query_string}`,
      snippet: relatedQuestions.join(' | '),
      source_query_id: target.id,
      source_query: target.query_string,
      lang: target.lang,
      related_questions: relatedQuestions,
      created_at: now,
    });
  }

  await markSeoQueryStatus(target.id, 'researched', '');

  return {
    success: true,
    processed: true,
    queryId: target.id,
    query: target.query_string,
    resultsParsed: organicResults.length,
    newUrlsInserted,
    relatedQuestionsCount: relatedQuestions.length,
    message: `Researched "${target.query_string}": ${organicResults.length} competitors & ${relatedQuestions.length} People Also Ask questions saved.`,
  };
}

function classifyDorkUrl(url: string, title: string, dorkQuery: string): DorkCategory {
  const combined = `${url} ${title} ${dorkQuery}`.toLowerCase();
  if (/reddit\.com|quora\.com|forum|thread|community|discourse/.test(combined)) {
    return 'Forum / Community';
  }
  if (/write for us|guest post|contribute|submit article/.test(combined)) {
    return 'Guest / Resource';
  }
  return 'Listicle / Blog';
}

export async function runGoogleDorkScan(
  presetKey?: string,
  customDork?: string
): Promise<{
  success: boolean;
  foundCount: number;
  insertedCount: number;
  dorkQuery: string;
  message: string;
}> {
  const apiKey = process.env.SERPAPI_KEY?.trim();
  if (!apiKey) {
    return {
      success: false,
      foundCount: 0,
      insertedCount: 0,
      dorkQuery: '',
      message: 'SERPAPI_KEY environment variable is missing.',
    };
  }

  const preset = presetKey && DORK_PRESETS[presetKey] ? DORK_PRESETS[presetKey] : DORK_PRESETS.listicles;
  const dorkQuery = customDork?.trim() || preset.dork;

  try {
    const resp = await axios.get('https://serpapi.com/search', {
      timeout: 15000,
      params: {
        engine: 'google',
        q: dorkQuery,
        hl: customDork?.trim() ? 'en' : preset.hl,
        gl: customDork?.trim() ? 'us' : preset.gl,
        num: 10,
        api_key: apiKey,
      },
    });

    const organic: Array<{ link?: string; title?: string; snippet?: string }> = Array.isArray(resp.data?.organic_results)
      ? resp.data.organic_results
      : [];

    const existing = await listCollection<SeoBacklinkOpportunity>(BACKLINKS_COLLECTION);
    const existingIds = new Set(existing.map(b => b.id));
    const now = new Date().toISOString();
    let insertedCount = 0;

    for (const row of organic) {
      if (!row.link || row.link.includes('red-stream.store')) continue;
      let domain = 'unknown';
      try {
        domain = new URL(row.link).hostname.replace(/^www\./, '');
      } catch {
        continue;
      }
      const idHash = crypto.createHash('sha1').update(row.link).digest('hex').slice(0, 16);
      const id = `bl-${idHash}`;
      if (!existingIds.has(id)) {
        insertedCount++;
        await setDocument(BACKLINKS_COLLECTION, id, {
          id,
          url: row.link,
          domain,
          title: row.title || domain,
          snippet: row.snippet || '',
          dork_query: dorkQuery,
          category: classifyDorkUrl(row.link, row.title || '', dorkQuery),
          status: 'new',
          created_at: now,
        });
      }
    }

    return {
      success: true,
      foundCount: organic.length,
      insertedCount,
      dorkQuery,
      message: `Google Dork scan complete: ${organic.length} results parsed, ${insertedCount} new backlink opportunities saved.`,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      success: false,
      foundCount: 0,
      insertedCount: 0,
      dorkQuery,
      message: `SerpAPI Dork scan failed: ${msg}`,
    };
  }
}

export async function updateBacklinkStatus(id: string, status: BacklinkStatus): Promise<void> {
  if (!id) return;
  await updateDocument(BACKLINKS_COLLECTION, id, { status });
}

export async function deleteBacklinkOpportunity(id: string): Promise<void> {
  if (!id) return;
  await deleteDocument(BACKLINKS_COLLECTION, id);
}

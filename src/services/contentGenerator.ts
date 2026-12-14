import { generateSvgThumbnail } from './imageGenerator';
import { GoogleGenAI, Type } from '@google/genai';
import { saveBlogPost, getAllBlogPosts, BlogPostItem } from './blogStorage';
import {
  findDuplicateTopic,
  getNextQueueQuery,
  getSnippetsForQueryId,
  markSeoQueryStatus,
  researchSeoQuery,
} from './seoQueue';
import { Language } from '../types';

export const SUPPORTED_LANGUAGES: readonly Language[] = ['en', 'fr', 'ar', 'es', 'de', 'nl', 'ru'] as const;

export function normalizeLanguage(lang?: string): Language {
  if (lang && (SUPPORTED_LANGUAGES as readonly string[]).includes(lang)) {
    return lang as Language;
  }
  return 'en';
}

const FUNNEL_LINKS_BY_LANG: Record<Language, Array<{ label: string; path: string }>> = {
  en: [
    { label: 'Live Sports Matches Hub 4K', path: '/matches' },
    { label: 'Champions League 4K Streaming Guide', path: '/matches/champions-league-live-streaming-4k' },
    { label: 'RedStream UK 4K Portal', path: '/iptv-uk' },
  ],
  fr: [
    { label: 'Portail IPTV France 4K', path: '/iptv-france' },
    { label: 'Portail Belgique & Suisse 4K', path: '/iptv-belgique' },
    { label: 'Ligue des Champions & Matchs 4K en direct', path: '/matches/champions-league-live-streaming-4k' },
  ],
  ar: [
    { label: 'جدول المباريات المباشرة 4K', path: '/matches' },
    { label: 'بث الكلاسيكو وبطولات أوروبا', path: '/matches/el-clasico-real-madrid-vs-barcelona' },
  ],
  es: [
    { label: 'Portal IPTV España 4K', path: '/iptv-espana' },
    { label: 'El Clásico y Fútbol en Directo 4K', path: '/matches/el-clasico-real-madrid-vs-barcelona' },
  ],
  de: [
    { label: 'IPTV Deutschland 4K Portal', path: '/iptv-germany' },
    { label: 'Champions League 4K Live Hub', path: '/matches/champions-league-live-streaming-4k' },
  ],
  nl: [
    { label: 'Nederland 4K Streaming Portal', path: '/iptv-netherlands' },
    { label: 'Live Sport & Voetbal 4K Hub', path: '/matches' },
  ],
  ru: [
    { label: 'Прямые спортивные трансляции 4K', path: '/matches' },
    { label: 'Лига Чемпионов 4K Live', path: '/matches/champions-league-live-streaming-4k' },
  ],
};

const LANGUAGE_LABELS: Record<
  Language,
  {
    name: string;
    nativeName: string;
    ctaLabel: string;
    fallbackTitleSuffix: string;
    fallbackDescPrefix: string;
    defaultTopic: string;
    headingChecklist: string;
    headingNotes: string;
    headingSteps: string;
    headingCta: string;
    ctaSummary: string;
  }
> = {
  en: {
    name: 'English',
    nativeName: 'English',
    ctaLabel: 'Request Your 24-Hour Test Pass on WhatsApp',
    fallbackTitleSuffix: 'Practical 2026 Setup & Optimization Guide',
    fallbackDescPrefix: 'Step-by-step configuration, player settings, and network tuning for',
    defaultTopic: 'Best Firestick 4K Max & Smart TV Streaming Settings for Zero Buffering (2026)',
    headingChecklist: 'Core Configuration Checklist',
    headingNotes: 'Key Technical Notes',
    headingSteps: 'Quick Verification Steps',
    headingCta: 'Need a Fast 24-Hour Test Line?',
    ctaSummary:
      'Pair your setup with **RedStream™ Anti-Freeze 9.0** nodes for instant 4K playback across Smart TV, Firestick, Apple TV, and mobile devices.',
  },
  fr: {
    name: 'French',
    nativeName: 'Français',
    ctaLabel: 'Demander votre test gratuit 24h sur WhatsApp',
    fallbackTitleSuffix: 'Guide complet de configuration et d’optimisation 2026',
    fallbackDescPrefix: 'Configuration pas à pas, réglages du lecteur et optimisation réseau pour',
    defaultTopic: 'Meilleurs réglages Smart TV et Firestick 4K pour le sport en direct sans coupure (2026)',
    headingChecklist: 'Checklist de configuration essentielle',
    headingNotes: 'Points techniques clés',
    headingSteps: 'Étapes de vérification rapide',
    headingCta: 'Besoin d’un test gratuit de 24 heures ?',
    ctaSummary:
      'Associez votre lecteur aux serveurs **RedStream™ Anti-Freeze 9.0** pour profiter d’une fluidité 4K immédiate sur Smart TV, Firestick, Apple TV et mobile.',
  },
  ar: {
    name: 'Arabic',
    nativeName: 'العربية',
    ctaLabel: 'اطلب تجربة مجانية لمدة 24 ساعة عبر واتساب',
    fallbackTitleSuffix: 'دليل الإعداد والتحسين العملي 2026',
    fallbackDescPrefix: 'خطوات الإعداد الكاملة وضبط المشغل والشبكة لتجربة',
    defaultTopic: 'أفضل إعدادات تشغيل 4K بدون تقطيع على الشاشات الذكية و Firestick (2026)',
    headingChecklist: 'قائمة الإعدادات الأساسية',
    headingNotes: 'ملاحظات تقنية مهمة',
    headingSteps: 'خطوات التحقق السريع',
    headingCta: 'هل تريد تجربة مجانية لمدة 24 ساعة؟',
    ctaSummary:
      'اربط تطبيقك بسيرفرات **RedStream™ Anti-Freeze 9.0** للحصول على بث 4K مستقر على الشاشات الذكية و Firestick و Apple TV والهواتف.',
  },
  es: {
    name: 'Spanish',
    nativeName: 'Español',
    ctaLabel: 'Solicita tu prueba gratuita de 24 horas por WhatsApp',
    fallbackTitleSuffix: 'Guía práctica de configuración y optimización 2026',
    fallbackDescPrefix: 'Configuración paso a paso, ajustes de reproductor y red para',
    defaultTopic: 'Mejores ajustes para ver deporte en 4K sin cortes en Smart TV y Firestick (2026)',
    headingChecklist: 'Lista de configuración esencial',
    headingNotes: 'Notas técnicas clave',
    headingSteps: 'Pasos de verificación rápida',
    headingCta: '¿Necesitas una prueba rápida de 24 horas?',
    ctaSummary:
      'Combina tu reproductor con los nodos **RedStream™ Anti-Freeze 9.0** para disfrutar de 4K estable en Smart TV, Firestick, Apple TV y móvil.',
  },
  de: {
    name: 'German',
    nativeName: 'Deutsch',
    ctaLabel: '24-Stunden-Testzugang per WhatsApp anfordern',
    fallbackTitleSuffix: 'Praxisleitfaden für Einrichtung & Optimierung 2026',
    fallbackDescPrefix: 'Schritt-für-Schritt-Einrichtung, Player-Optionen und Netzwerk-Tuning für',
    defaultTopic: 'Beste Smart-TV- und Firestick-4K-Einstellungen für ruckelfreies Sport-Streaming (2026)',
    headingChecklist: 'Wichtige Konfigurations-Checkliste',
    headingNotes: 'Zentrale technische Hinweise',
    headingSteps: 'Schnelle Prüfschritte',
    headingCta: 'Schnellen 24-Stunden-Testzugang anfordern?',
    ctaSummary:
      'Nutze **RedStream™ Anti-Freeze 9.0** für stabiles 4K-Streaming auf Smart TV, Firestick, Apple TV und Mobilgeräten.',
  },
  nl: {
    name: 'Dutch',
    nativeName: 'Nederlands',
    ctaLabel: 'Vraag je gratis 24-uurs test aan via WhatsApp',
    fallbackTitleSuffix: 'Praktische installatie- en optimalisatiegids 2026',
    fallbackDescPrefix: 'Stapsgewijze configuratie, spelerinstellingen en netwerkoptimalisatie voor',
    defaultTopic: 'Beste instellingen voor 4K live sport zonder haperingen op Smart TV en Firestick (2026)',
    headingChecklist: 'Essentiële configuratiechecklist',
    headingNotes: 'Belangrijke technische tips',
    headingSteps: 'Snelle verificatiestappen',
    headingCta: 'Direct een 24-uurs testlijn nodig?',
    ctaSummary:
      'Combineer je speler met **RedStream™ Anti-Freeze 9.0** voor directe 4K-kwaliteit op Smart TV, Firestick, Apple TV en mobiel.',
  },
  ru: {
    name: 'Russian',
    nativeName: 'Русский',
    ctaLabel: 'Запросить 24-часовой тест в WhatsApp',
    fallbackTitleSuffix: 'Практическое руководство по настройке и оптимизации 2026',
    fallbackDescPrefix: 'Пошаговая настройка плеера, декодера и сети для',
    defaultTopic: 'Лучшие настройки Smart TV и Firestick 4K для трансляций без буферизации (2026)',
    headingChecklist: 'Базовый чек-лист настройки',
    headingNotes: 'Ключевые технические заметки',
    headingSteps: 'Быстрая проверка подключения',
    headingCta: 'Нужен быстрый тест на 24 часа?',
    ctaSummary:
      'Используйте узлы **RedStream™ Anti-Freeze 9.0** для стабильного воспроизведения 4K на Smart TV, Firestick, Apple TV и смартфонах.',
  },
};

interface Snippet {
  url: string;
  title: string | null;
  snippet: string | null;
  related_questions?: string[];
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const ARTICLE_ARCHETYPES = [
  {
    name: 'Technical Troubleshooting Deep-Dive',
    instruction:
      'Structure the article as an engineering troubleshooting lab: start with root causes (ISP throttling, Wi-Fi packet loss, software decoding bottlenecks), then provide numbered diagnostic checks, exact player settings, and a concise summary table.',
  },
  {
    name: 'Device & App Setup Walkthrough',
    instruction:
      'Structure the article as a clear step-by-step installation walkthrough for living-room screens (Firestick, Smart TV, Android TV, Apple TV): cover prerequisites, Downloader codes or App Store steps, playlist/Xtream login, and EPG calibration.',
  },
  {
    name: 'App & Hardware Comparison Benchmark',
    instruction:
      'Structure the article as a head-to-head comparison & buyer benchmark: compare top streaming players or devices across zapping speed, 4K HDR codec support, EPG layout, and price-to-performance with a clear Markdown comparison matrix.',
  },
  {
    name: 'Live Sports Broadcast Optimization',
    instruction:
      'Structure the article around high-traffic live sports nights (Champions League, Premier League, F1, UFC): explain 50/60fps frame-rate matching, audio track switching, low-latency buffer tuning, and multi-view options.',
  },
] as const;

function pickArchetype(queryString: string) {
  const lower = queryString.toLowerCase();
  if (/(buffer|freeze|lag|fix|slow|throttl)/.test(lower)) return ARTICLE_ARCHETYPES[0];
  if (/(setup|install|configure|tivimate|samsung|lg|apple|firestick)/.test(lower)) return ARTICLE_ARCHETYPES[1];
  if (/(vs|best|compare|alternative|save|cost|top)/.test(lower)) return ARTICLE_ARCHETYPES[2];
  if (/(league|ufc|f1|sport|match|football)/.test(lower)) return ARTICLE_ARCHETYPES[3];

  const hash = queryString.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return ARTICLE_ARCHETYPES[hash % ARTICLE_ARCHETYPES.length];
}

function toCleanSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function generateArticle(
  queryString: string,
  snippets: Snippet[] = [],
  recentArticles: { title: string; slug: string }[] = [],
  lang: Language = 'en'
): Promise<{
  title: string;
  content: string;
  slug: string;
  description: string;
  tags: string[];
  cover_image?: string;
  usedFallback?: boolean;
  aiWarning?: string;
}> {
  const targetLang = normalizeLanguage(lang);
  const langMeta = LANGUAGE_LABELS[targetLang];
  let ai: GoogleGenAI | null = null;
  let lastAiError: string | undefined;
  if (process.env.GEMINI_API_KEY) {
    try {
      ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      lastAiError = msg;
      console.warn('[Content Generator] Could not initialize Gemini client:', msg);
    }
  } else {
    lastAiError = 'GEMINI_API_KEY is not configured';
  }

  const cleanSlug = toCleanSlug(queryString) || `streaming-guide-${targetLang}-${Date.now()}`;
  const archetype = pickArchetype(queryString);

  if (ai) {
    let retries = 0;
    const delays = [2500, 8000];

    while (retries <= delays.length) {
      try {
        console.log(
          `[Content Generator] Generating AI blog post (${targetLang.toUpperCase()} / ${archetype.name}) for: "${queryString}" (Attempt ${retries + 1})...`
        );

        const snippetsContext =
          snippets.length > 0
            ? snippets
                .map((s, i) => `Source ${i + 1}: ${s.title || 'No Title'} (${s.url})\nSnippet: ${s.snippet || 'No Content'}`)
                .join('\n\n')
            : 'Focus on practical 2026 streaming hardware, 4K/60fps decoding, ISP throttling prevention, player apps (TiviMate, IBO Player, IPTV Smarters Pro, XCIPTV), and RedStream servers.';

        const recentArticlesContext =
          recentArticles.length > 0
            ? `\nRecent Articles to Interlink (use these exact /${targetLang}/blog/... paths):\n` +
              recentArticles.map(a => `- "${a.title}" -> /${targetLang}/blog/${a.slug}`).join('\n')
            : '';

        const funnelLinksContext = (FUNNEL_LINKS_BY_LANG[targetLang] || FUNNEL_LINKS_BY_LANG.en)
          .map(l => `- "${l.label}" -> ${l.path}`)
          .join('\n');

        const paaList = Array.from(
          new Set(snippets.flatMap(s => (Array.isArray(s.related_questions) ? s.related_questions : [])))
        ).slice(0, 5);
        const paaContext =
          paaList.length > 0
            ? `\nGoogle "People Also Ask" Questions (answer 3-4 of these directly in the FAQ section):\n` +
              paaList.map(q => `- ${q}`).join('\n')
            : '';

        const prompt = `
You are a Senior Streaming & Network Engineer writing practical editorial guides for RedStream.
Write a unique, concrete, genuinely helpful article targeting the topic: "${queryString}".

Target Language: Write ALL article text (title, content, description, tags, and FAQ) natively and fluently in **${langMeta.name} (${langMeta.nativeName})**.
URL Slug Rule: The \`slug\` field MUST always be ASCII lowercase hyphenated Latin characters only (a-z, 0-9, hyphens; 3-8 descriptive words, e.g. "configure-iptv-smarters-samsung-tizen-2026").

Article Style Angle: ${archetype.name}
${archetype.instruction}

Strict Guidelines:
1. Voice & Clarity: Write like a real engineer speaking natively in ${langMeta.name} to a reader. Ban generic filler openings and ban robotic transitions.
2. Uniqueness & Depth: Write 850-1200 words with concrete settings, real device model behavior (Firestick 4K Max, Samsung Tizen, LG webOS, Apple TV 4K), Markdown tables or checklists, and a concise 3-4 item FAQ section at the end.
   - Format every FAQ question as a \`### Question?\` Markdown subheading (ending with \`?\` or \`؟\`) followed immediately by its answer paragraph so structured FAQ schemas extract cleanly.
3. Internal Links (include 1-2 blog links + 1 hub/regional page naturally inside the article body):${recentArticlesContext || '\nNone'}
Hub & Regional Landing Pages:
${funnelLinksContext}${paaContext}
4. Call to Action: End with a natural section in ${langMeta.name} recommending a 24-Hour Test Pass with RedStream via WhatsApp: https://wa.me/212694843943?text=Hello%20RedStream,%20I%20read%20your%20guide%20and%20want%20a%20free%20trial.
5. Compliance: Keep language focused on high-speed 4K streaming infrastructure, private CDN servers, and compatible media players.

Research Notes:
${snippetsContext}

Return strictly valid JSON matching the schema.`;

        // NOTE: Do not combine `tools: [{ googleSearch: {} }]` with `responseMimeType: 'application/json'`,
        // as Gemini rejects tool grounding alongside structured JSON output.
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: {
            temperature: 0.75,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: `Compelling, specific blog post headline written in ${langMeta.name}.` },
                content: { type: Type.STRING, description: `Complete Markdown body in ${langMeta.name} without frontmatter.` },
                slug: { type: Type.STRING, description: 'ASCII lowercase hyphenated URL slug (a-z, 0-9, hyphens only).' },
                description: { type: Type.STRING, description: `SEO meta description in ${langMeta.name} (135-160 chars).` },
                tags: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: `3 to 5 concise topic tags in ${langMeta.name}.`,
                },
              },
              required: ['title', 'content', 'slug', 'description', 'tags'],
            },
          },
        });

        const dataStr = response.text?.trim() || '';
        const articleData = JSON.parse(dataStr) as {
          title?: string;
          content?: string;
          slug?: string;
          description?: string;
          tags?: string[];
        };

        const finalTitle = articleData.title?.trim() || `${queryString}: ${langMeta.fallbackTitleSuffix}`;
        const finalDesc =
          articleData.description?.trim() ||
          `${langMeta.fallbackDescPrefix} ${queryString} (4K Ultra HD).`;
        const finalTags =
          Array.isArray(articleData.tags) && articleData.tags.length > 0
            ? articleData.tags
            : ['4k streaming', 'setup guide', 'smart tv', 'firestick'];

        let coverSvgDataUri: string | undefined;
        try {
          console.log(`[Content Generator] Generating editorial SVG cover for: ${finalTitle}`);
          coverSvgDataUri = generateSvgThumbnail(finalTitle, finalDesc, finalTags);
        } catch (imgErr) {
          console.error('[Content Generator] SVG Gen Error:', imgErr);
        }

        return {
          title: finalTitle,
          content: articleData.content?.trim() || generateFallbackContent(queryString, snippets, targetLang),
          slug: toCleanSlug(articleData.slug || cleanSlug) || cleanSlug,
          description: finalDesc,
          tags: finalTags,
          cover_image: coverSvgDataUri,
          usedFallback: false,
        };
      } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : String(error);
        lastAiError = msg;
        console.error(`[Content Generator] Gemini API error on attempt ${retries + 1}:`, msg);
        const isNonRetryableAuthError =
          msg.includes('API_KEY_INVALID') ||
          msg.includes('API key not valid') ||
          msg.includes('PERMISSION_DENIED') ||
          msg.includes('"code":400') ||
          msg.includes('"code":401') ||
          msg.includes('"code":403');
        if (isNonRetryableAuthError) {
          console.error('[Content Generator] Non-retryable Gemini API auth/argument error. Aborting retries.');
          break;
        }
        if (retries < delays.length) {
          console.log(`[Content Generator] Retrying in ${delays[retries] / 1000}s...`);
          await sleep(delays[retries]);
          retries++;
        } else {
          console.error('[Content Generator] Max retries reached. Using structured fallback content.');
          break;
        }
      }
    }
  }

  console.log(`[Content Generator] Generating structured fallback article (${targetLang}) for: "${queryString}"`);
  const fallbackTitle = `${queryString}: ${langMeta.fallbackTitleSuffix}`;
  const fallbackDesc = `${langMeta.fallbackDescPrefix} ${queryString} (4K Ultra HD).`;
  const fallbackTags = ['4k streaming', 'setup guide', 'smart tv', 'firestick'];

  let fallbackImage: string | undefined;
  try {
    fallbackImage = generateSvgThumbnail(fallbackTitle, fallbackDesc, fallbackTags);
  } catch (imgErr) {
    console.error('[Content Generator] Fallback SVG Gen Error:', imgErr);
  }

  return {
    title: fallbackTitle,
    content: generateFallbackContent(queryString, snippets, targetLang),
    slug: cleanSlug,
    description: fallbackDesc,
    tags: fallbackTags,
    cover_image: fallbackImage,
    usedFallback: true,
    aiWarning: lastAiError || 'GEMINI_API_KEY is missing or invalid',
  };
}

function generateFallbackContent(queryString: string, snippets: Snippet[] = [], lang: Language = 'en'): string {
  const langMeta = LANGUAGE_LABELS[normalizeLanguage(lang)];
  const snippetBulletPoints =
    snippets.length > 0
      ? snippets
          .map(s => `* **${s.title || 'Technical Reference'}** — _${s.snippet || 'Configuration benchmark notes.'}_`)
          .slice(0, 4)
          .join('\n')
      : `* **Throughput Consistency**: Sustained 25+ Mbps stability matters more for 4K HDR than raw burst speed.
* **Hardware Decoding (HW+)**: Offload H.265/HEVC decoding to your device GPU to prevent audio desync.
* **Frame-Rate Matching (AFR)**: Match 50Hz/60Hz output for live sports and 24Hz for cinema VOD.`;

  return `# ${queryString}: ${langMeta.fallbackTitleSuffix}

**${queryString}** — ${langMeta.fallbackDescPrefix} ${queryString}.

## ${langMeta.headingChecklist}

| Component | Recommended Setting | Why It Matters |
| :--- | :--- | :--- |
| **Player App** | TiviMate, IBO Player, or IPTV Smarters Pro | Fast EPG parsing and hardware decoder support |
| **Decoder Mode** | Hardware (HW / HW+) | Eliminates frame drops on 4K 60fps streams |
| **Buffer Size** | Small for Live Sports / Medium for VOD | Keeps live delay low while absorbing jitter |
| **DNS Servers** | \`1.1.1.1\` / \`8.8.8.8\` | Bypasses congested ISP DNS resolvers |

## ${langMeta.headingNotes}

${snippetBulletPoints}

## ${langMeta.headingSteps}

1. Ethernet / Wi-Fi 5 GHz: minimize packet loss during peak broadcast hours.
2. Auto Frame Rate (AFR): enable 50/60Hz playback matching on your TV or streaming box.
3. EPG Cache Refresh: restart the app after loading Xtream Codes or M3U credentials.

## ${langMeta.headingCta}

${langMeta.ctaSummary}

👉 **[${langMeta.ctaLabel}](https://wa.me/212694843943?text=Hello%20RedStream,%20I%20read%20your%20guide%20on%20${encodeURIComponent(queryString)}%20and%20want%20a%20free%20trial.)**`;
}

async function generateUniqueSeoTopic(existingTitles: string[], lang: Language = 'en'): Promise<string> {
  const targetLang = normalizeLanguage(lang);
  const langMeta = LANGUAGE_LABELS[targetLang];
  if (!process.env.GEMINI_API_KEY) {
    return langMeta.defaultTopic;
  }
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const prompt = `
You are an expert Technical SEO strategist in the Smart TV, Streaming Hardware, and 4K Sports Broadcasting niche.
Generate ONE highly specific, high-intent blog post topic written natively in **${langMeta.name} (${langMeta.nativeName})** that does NOT overlap with any of these existing articles:
${existingTitles.map(t => `- ${t}`).join('\n')}

Examples of specific, non-overlapping angles (adapt naturally into ${langMeta.name}):
- Apple TV 4K vs Nvidia Shield Pro for 60FPS Sports Streaming in 2026
- How to Configure EPG Time Offset and Catch-Up TV on TiviMate
- LG WebOS vs Samsung Tizen: Best Native Apps for 4K Live TV
- Fixing Audio Sync and HEVC Stutter on Fire TV Stick 4K Max

Return ONLY the topic string in ${langMeta.name}, nothing else.`;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { temperature: 0.9 },
    });
    return response.text?.trim().replace(/^["']|["']$/g, '') || langMeta.defaultTopic;
  } catch (error) {
    console.error('[Content Generator] Error generating unique topic:', error);
    return langMeta.defaultTopic;
  }
}

async function sanitizeQuery(rawQuery: string, lang: Language = 'en'): Promise<string> {
  if (!process.env.GEMINI_API_KEY) return rawQuery;
  const langMeta = LANGUAGE_LABELS[normalizeLanguage(lang)];
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const prompt = `Clean up this blog topic query into a crisp, grammatical topic in ${langMeta.name} (${langMeta.nativeName}) without translating it out of ${langMeta.name} or changing its core intent.
Raw Query: "${rawQuery}"
Return ONLY the cleaned topic string.`;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { temperature: 0.1 },
    });
    return response.text?.trim().replace(/^["']|["']$/g, '') || rawQuery;
  } catch (error) {
    console.error('[Content Generator] Error in sanitizeQuery:', error);
    return rawQuery;
  }
}

export async function executeAutoContentGeneration(
  customQuery?: string,
  lang: Language = 'en',
  status: 'published' | 'draft' = 'published',
  explicitQueryId?: string
): Promise<{
  success: boolean;
  message: string;
  post?: BlogPostItem;
}> {
  try {
    let targetLang = normalizeLanguage(lang);
    let targetQuery = customQuery?.trim();
    let snippets: Snippet[] = [];
    let activeQueryId: string | undefined = explicitQueryId?.trim() || undefined;

    if (activeQueryId) {
      snippets = await getSnippetsForQueryId(activeQueryId);
      if (snippets.length === 0 && process.env.SERPAPI_KEY) {
        await researchSeoQuery(activeQueryId);
        snippets = await getSnippetsForQueryId(activeQueryId);
      }
    } else if (!targetQuery) {
      const queueItem = await getNextQueueQuery(targetLang);
      if (queueItem) {
        targetQuery = queueItem.query_string;
        targetLang = normalizeLanguage(queueItem.lang);
        activeQueryId = queueItem.id;
        if (queueItem.status === 'pending' && process.env.SERPAPI_KEY) {
          await researchSeoQuery(queueItem.id);
        }
        snippets = await getSnippetsForQueryId(queueItem.id);
      }
    }

    const existingPosts = await getAllBlogPosts(targetLang, true);
    const existingSlugs = new Set(existingPosts.map(p => p.slug));
    const existingTitles = existingPosts.map(p => p.title);

    if (!targetQuery) {
      targetQuery = await generateUniqueSeoTopic(existingTitles, targetLang);
      const conflict = findDuplicateTopic(targetQuery, existingTitles, 0.55);
      if (conflict) {
        console.warn(
          `[Content Generator] Anti-duplication check triggered (${Math.round(conflict.score * 100)}% overlap with "${conflict.matchedTitle}"). Re-rolling unique angle...`
        );
        targetQuery = await generateUniqueSeoTopic(
          [...existingTitles, targetQuery, `NOT similar to: ${conflict.matchedTitle}`],
          targetLang
        );
      }
      console.log(`[Content Generator] Generated unique SEO topic (${targetLang}):`, targetQuery);
    } else {
      console.log(`[Content Generator] Sanitizing query (${targetLang}): "${targetQuery}"`);
      targetQuery = await sanitizeQuery(targetQuery, targetLang);
    }

    const recentArticles = existingPosts
      .filter(p => p.status !== 'draft')
      .slice(0, 4)
      .map(p => ({ title: p.title, slug: p.slug }));
    const generated = await generateArticle(targetQuery, snippets, recentArticles, targetLang);

    if (generated.usedFallback && process.env.ALLOW_FALLBACK_BLOG !== 'true') {
      return {
        success: false,
        message: `Gemini AI generation failed (${generated.aiWarning || 'API key invalid or missing'}). Verify GEMINI_API_KEY in environment variables; fallback template was not published.`,
      };
    }

    // Ensure slug uniqueness so newly generated articles do not overwrite existing ones
    let finalSlug = generated.slug;
    if (existingSlugs.has(finalSlug)) {
      finalSlug = `${finalSlug}-${new Date().getFullYear()}`;
      if (existingSlugs.has(finalSlug)) {
        finalSlug = `${generated.slug}-${Date.now().toString().slice(-4)}`;
      }
    }

    const savedPost = await saveBlogPost({
      title: generated.title,
      slug: finalSlug,
      lang: targetLang,
      content: generated.content,
      description: generated.description,
      tags: generated.tags,
      author: 'RedStream Engineering Team',
      status,
      cover_image: generated.cover_image,
    });

    if (activeQueryId) {
      await markSeoQueryStatus(activeQueryId, 'completed');
    }

    const modeLabel = status === 'draft' ? 'saved as DRAFT' : 'published LIVE';
    return {
      success: true,
      message: `Successfully generated and ${modeLabel} [${targetLang.toUpperCase()}]: "${savedPost.title}" (/${targetLang}/blog/${savedPost.slug})`,
      post: savedPost,
    };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Unknown error occurred during content generation.';
    console.error('[Content Generator] Error during generation execution:', error);
    return {
      success: false,
      message: msg,
    };
  }
}

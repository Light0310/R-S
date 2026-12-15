import { generateSvgThumbnail } from './imageGenerator';
import { GoogleGenAI, Type } from '@google/genai';
import { saveBlogPost, updateBlogPost, getAllBlogPosts, BlogPostItem } from './blogStorage';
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

export const DEFAULT_GEMINI_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-3.6-flash',
  'gemini-2.5-flash',
] as const;

export function resolveGeminiModelCandidates(preferredModel?: string): string[] {
  const rawList = [
    preferredModel?.trim(),
    process.env.GEMINI_MODEL?.trim(),
    ...DEFAULT_GEMINI_MODELS,
  ].filter((m): m is string => Boolean(m && m.length > 0));
  return Array.from(new Set(rawList));
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isNonRetryableGeminiAuthError(msg: string): boolean {
  return (
    msg.includes('API_KEY_INVALID') ||
    msg.includes('API key not valid') ||
    msg.includes('PERMISSION_DENIED') ||
    msg.includes('"code":401') ||
    msg.includes('"code":403') ||
    (msg.includes('"code":400') && !msg.includes('NOT_FOUND'))
  );
}

function isModelUnavailableError(msg: string): boolean {
  const lower = msg.toLowerCase();
  return (
    msg.includes('"code":404') ||
    msg.includes('NOT_FOUND') ||
    lower.includes('no longer available') ||
    lower.includes('is not found') ||
    lower.includes('not supported for generatecontent')
  );
}

async function generateContentWithModelFallback(
  ai: GoogleGenAI,
  params: {
    contents: string;
    config?: Record<string, unknown>;
    preferredModel?: string;
    retriesOnTransient?: number;
  }
): Promise<{ text: string; modelUsed: string }> {
  const candidates = resolveGeminiModelCandidates(params.preferredModel);
  let lastError: unknown;

  for (const model of candidates) {
    const maxAttempts = params.retriesOnTransient ?? 2;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: params.contents,
          config: params.config,
        });
        const text = response.text?.trim() || '';
        if (!text) {
          throw new Error(`Empty response returned by ${model}`);
        }
        return { text, modelUsed: model };
      } catch (err: unknown) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);

        if (isNonRetryableGeminiAuthError(msg)) {
          throw err;
        }
        if (isModelUnavailableError(msg)) {
          console.warn(`[Content Generator] Model ${model} unavailable (404/NOT_FOUND), switching to next fallback model...`);
          break;
        }
        if (attempt < maxAttempts) {
          console.warn(`[Content Generator] Transient error on ${model} (attempt ${attempt}/${maxAttempts}), retrying in 2s...`);
          await sleep(2000);
        }
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error(String(lastError || 'All Gemini models failed'));
}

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
  lang: Language = 'en',
  preferredModel?: string
): Promise<{
  title: string;
  content: string;
  slug: string;
  description: string;
  tags: string[];
  cover_image?: string;
  usedFallback?: boolean;
  aiWarning?: string;
  modelUsed?: string;
}> {
  const targetLang = normalizeLanguage(lang);
  const langMeta = LANGUAGE_LABELS[targetLang];
  let ai: GoogleGenAI | null = null;
  let lastAiError: string | undefined;
  try {
    ai = createGeminiClient();
    if (!ai) {
      lastAiError = 'GEMINI_API_KEY is not configured';
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    lastAiError = msg;
    console.warn('[Content Generator] Could not initialize Gemini client:', msg);
  }

  const cleanSlug = toCleanSlug(queryString) || `streaming-guide-${targetLang}-${Date.now()}`;
  const archetype = pickArchetype(queryString);

  if (ai) {
    try {
      console.log(
        `[Content Generator] Generating AI blog post (${targetLang.toUpperCase()} / ${archetype.name}) for: "${queryString}"...`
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
      const { text: dataStr, modelUsed } = await generateContentWithModelFallback(ai, {
        contents: prompt,
        preferredModel,
        retriesOnTransient: 2,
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
        console.log(`[Content Generator] Generating editorial SVG cover via ${modelUsed} for: ${finalTitle}`);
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
        modelUsed,
      };
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      lastAiError = msg;
      console.error('[Content Generator] All Gemini generation attempts failed:', msg);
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

async function generateUniqueSeoTopic(
  existingTitles: string[],
  lang: Language = 'en',
  preferredModel?: string
): Promise<string> {
  const targetLang = normalizeLanguage(lang);
  const langMeta = LANGUAGE_LABELS[targetLang];
  const ai = createGeminiClient();
  if (!ai) {
    return langMeta.defaultTopic;
  }
  try {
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
    const { text } = await generateContentWithModelFallback(ai, {
      contents: prompt,
      preferredModel,
      retriesOnTransient: 1,
      config: { temperature: 0.9 },
    });
    return text.replace(/^["']|["']$/g, '') || langMeta.defaultTopic;
  } catch (error) {
    console.error('[Content Generator] Error generating unique topic:', error);
    return langMeta.defaultTopic;
  }
}

async function sanitizeQuery(rawQuery: string, lang: Language = 'en', preferredModel?: string): Promise<string> {
  const ai = createGeminiClient();
  if (!ai) return rawQuery;
  const langMeta = LANGUAGE_LABELS[normalizeLanguage(lang)];
  try {
    const prompt = `Clean up this blog topic query into a crisp, grammatical topic in ${langMeta.name} (${langMeta.nativeName}) without translating it out of ${langMeta.name} or changing its core intent.
Raw Query: "${rawQuery}"
Return ONLY the cleaned topic string.`;
    const { text } = await generateContentWithModelFallback(ai, {
      contents: prompt,
      preferredModel,
      retriesOnTransient: 1,
      config: { temperature: 0.1 },
    });
    return text.replace(/^["']|["']$/g, '') || rawQuery;
  } catch (error) {
    console.error('[Content Generator] Error in sanitizeQuery:', error);
    return rawQuery;
  }
}

export async function executeAutoContentGeneration(
  customQuery?: string,
  lang: Language = 'en',
  status: 'published' | 'draft' = 'published',
  explicitQueryId?: string,
  options?: {
    preferredModel?: string;
    targetSlug?: string;
    overwritePostId?: string | number;
  }
): Promise<{
  success: boolean;
  message: string;
  post?: BlogPostItem;
  modelUsed?: string;
}> {
  try {
    let targetLang = normalizeLanguage(lang);
    let targetQuery = customQuery?.trim();
    let snippets: Snippet[] = [];
    let activeQueryId: string | undefined = explicitQueryId?.trim() || undefined;
    const preferredModel = options?.preferredModel?.trim() || undefined;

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
      targetQuery = await generateUniqueSeoTopic(existingTitles, targetLang, preferredModel);
      const conflict = findDuplicateTopic(targetQuery, existingTitles, 0.55);
      if (conflict) {
        console.warn(
          `[Content Generator] Anti-duplication check triggered (${Math.round(conflict.score * 100)}% overlap with "${conflict.matchedTitle}"). Re-rolling unique angle...`
        );
        targetQuery = await generateUniqueSeoTopic(
          [...existingTitles, targetQuery, `NOT similar to: ${conflict.matchedTitle}`],
          targetLang,
          preferredModel
        );
      }
      console.log(`[Content Generator] Generated unique SEO topic (${targetLang}):`, targetQuery);
    } else {
      console.log(`[Content Generator] Sanitizing query (${targetLang}): "${targetQuery}"`);
      targetQuery = await sanitizeQuery(targetQuery, targetLang, preferredModel);
    }

    const recentArticles = existingPosts
      .filter(p => p.status !== 'draft' && p.slug !== options?.targetSlug)
      .slice(0, 4)
      .map(p => ({ title: p.title, slug: p.slug }));
    const generated = await generateArticle(targetQuery, snippets, recentArticles, targetLang, preferredModel);

    if (generated.usedFallback && process.env.ALLOW_FALLBACK_BLOG !== 'true') {
      return {
        success: false,
        message: `Gemini AI generation failed (${generated.aiWarning || 'API key invalid or missing'}). Verify GEMINI_API_KEY in environment variables; fallback template was not published.`,
      };
    }

    const isInPlaceRewrite = Boolean(options?.overwritePostId || options?.targetSlug);
    let savedPost: BlogPostItem | null = null;

    if (isInPlaceRewrite) {
      const targetIdOrSlug = options?.overwritePostId || options?.targetSlug!;
      const preservedSlug = options?.targetSlug ? toCleanSlug(options.targetSlug) : generated.slug;
      savedPost = await updateBlogPost(targetIdOrSlug, {
        title: generated.title,
        slug: preservedSlug,
        lang: targetLang,
        content: generated.content,
        description: generated.description,
        tags: generated.tags,
        status,
        cover_image: generated.cover_image,
      });
    }

    if (!savedPost) {
      // Ensure slug uniqueness so newly generated articles do not overwrite existing ones
      let finalSlug = generated.slug;
      if (existingSlugs.has(finalSlug)) {
        finalSlug = `${finalSlug}-${new Date().getFullYear()}`;
        if (existingSlugs.has(finalSlug)) {
          finalSlug = `${generated.slug}-${Date.now().toString().slice(-4)}`;
        }
      }

      savedPost = await saveBlogPost({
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
    }

    if (activeQueryId) {
      await markSeoQueryStatus(activeQueryId, 'completed');
    }

    const modeLabel = isInPlaceRewrite ? 'rewritten IN-PLACE' : status === 'draft' ? 'saved as DRAFT' : 'published LIVE';
    const modelLabel = generated.modelUsed ? ` • ${generated.modelUsed}` : '';
    return {
      success: true,
      message: `Successfully ${modeLabel} [${targetLang.toUpperCase()}${modelLabel}]: "${savedPost.title}" (/${targetLang}/blog/${savedPost.slug})`,
      post: savedPost,
      modelUsed: generated.modelUsed,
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

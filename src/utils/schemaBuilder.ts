import { Language } from '../types';
import { faqTranslations } from '../data/faqItems';
import { COUNTRIES_DATA, CountryConfig } from '../data/geoCountries';
import { LIVE_MATCHES, MATCHES_MAP, MatchEvent } from '../data/liveMatches';
import { DEVICE_GUIDES, DeviceGuideConfig } from '../data/deviceGuides';

export const BASE_ORIGIN = 'https://www.red-stream.store';
export const SUPPORTED_LANGUAGES: readonly Language[] = ['en', 'fr', 'ar', 'es', 'de', 'nl', 'ru'] as const;

export interface HreflangEntry {
  lang: string;
  href: string;
}

export interface RouteSeoPayload {
  title: string;
  description: string;
  canonicalUrl: string;
  ogImage: string;
  ogType: 'website' | 'article';
  lang: Language;
  dir: 'ltr' | 'rtl';
  robots: string;
  hreflangs: HreflangEntry[];
  schemaGraph: Record<string, unknown>;
}

const HOME_META_BY_LANG: Record<Language, { title: string; description: string }> = {
  en: {
    title: 'Best 4K IPTV Service & IPTV Subscription (2026) | RedStream™ Official',
    description:
      'Ranked #1 Best IPTV service in 2026. Stream 20,000+ live channels & 60,000+ VOD in 4K 60fps on Smart TV, Firestick & Apple TV with Anti-Freeze 9.0. Free 24h IPTV trial.',
  },
  fr: {
    title: 'Meilleur Abonnement IPTV 4K Sans Coupure (2026) | RedStream™ Officiel',
    description:
      'Le meilleur abonnement IPTV en 2026 : 20 000+ chaînes en direct et 60 000 VOD en 4K 60 FPS sur Smart TV, Firestick et Apple TV sans blocage FAI. Test IPTV gratuit 24h.',
  },
  ar: {
    title: 'أفضل اشتراك IPTV 4K بدون تقطيع (2026) | سيرفر RedStream™ الرسمي',
    description:
      'أفضل اشتراك IPTV لمشاهدة المباريات والأفلام بجودة 4K: أكثر من 20,000 قناة و60,000 فيلم على الشاشات الذكية والهواتف بخوادم Anti-Freeze 9.0. اطلب تجربة 24 ساعة.',
  },
  es: {
    title: 'Mejor Servicio IPTV y Suscripción 4K Sin Cortes (2026) | RedStream™',
    description:
      'El mejor servicio IPTV estable de 2026: más de 20.000 canales en vivo y 60.000 VOD en 4K 60FPS para Smart TV, Firestick y Apple TV con Anti-Freeze 9.0. Prueba IPTV 24h.',
  },
  de: {
    title: 'Bestes 4K IPTV Abo & IPTV Anbieter Ohne Ruckeln (2026) | RedStream™',
    description:
      'Testsieger 4K IPTV Anbieter 2026: Über 20.000 Live-Sender und 60.000 VOD-Titel in nativem 4K 60 FPS für Smart TV, Firestick und Apple TV. 24h IPTV-Test per WhatsApp.',
  },
  nl: {
    title: 'Beste IPTV Abonnement 4K Zonder Haperen (2026) | RedStream™',
    description:
      'Het beste 4K IPTV abonnement in 2026: 20.000+ live zenders en 60.000+ films in 4K 60 FPS op Smart TV, Firestick en Apple TV met Anti-Freeze 9.0. Vraag 24u IPTV test aan.',
  },
  ru: {
    title: 'Лучшее 4K IPTV и стабильная подписка без буферизации (2026) | RedStream™',
    description:
      'Лучший IPTV сервис 2026 года: более 20 000 прямых каналов и 60 000 фильмов в 4K 60 FPS для Smart TV, Firestick и Apple TV с Anti-Freeze 9.0. Тест IPTV 24 часа.',
  },
};

const BLOG_INDEX_META_BY_LANG: Record<Language, { title: string; description: string }> = {
  en: {
    title: 'IPTV Setup Guides, TiviMate & Firestick Tutorials | RedStream™ Blog',
    description:
      'Engineering tutorials for Firestick 4K, TiviMate, IPTV Smarters Pro, Samsung Tizen, LG webOS, and zero-buffering live sports optimization.',
  },
  fr: {
    title: 'Guides IPTV, Tutoriels TiviMate & Smart TV 4K | Blog RedStream™',
    description:
      'Tutoriels pratiques pour configurer votre abonnement IPTV sur TiviMate, IBO Player, IPTV Smarters, Samsung Tizen et Firestick 4K sans coupure.',
  },
  ar: {
    title: 'شروحات إعداد IPTV وتطبيقات الشاشات الذكية 4K | مدونة RedStream™',
    description:
      'أدلة تشغيل IPTV على شاشات سامسونج و LG وأجهزة Firestick وتطبيقات TiviMate و IBO Player بدون تقطيع.',
  },
  es: {
    title: 'Guías IPTV, Tutoriales TiviMate y Smart TV 4K | Blog RedStream™',
    description:
      'Tutoriales prácticos para configurar IPTV en TiviMate, IPTV Smarters y Smart TVs para ver fútbol y cine en 4K sin cortes.',
  },
  de: {
    title: 'IPTV-Anleitungen, TiviMate & Smart-TV-Guides 4K | RedStream™ Blog',
    description:
      'Schritt-für-Schritt-Anleitungen für IPTV auf Firestick 4K Max, Samsung Tizen, LG webOS, TiviMate und ruckelfreien Live-Sport.',
  },
  nl: {
    title: 'IPTV Handleidingen, TiviMate & Smart TV Gidsen 4K | RedStream™ Blog',
    description:
      'Praktische handleidingen voor IPTV op TiviMate, IBO Player, Smart TV en 4K live sport zonder haperingen.',
  },
  ru: {
    title: 'Инструкции по настройке IPTV, TiviMate и Smart TV 4K | Блог RedStream™',
    description:
      'Подробные инструкции по настройке IPTV в TiviMate, на Firestick 4K, Samsung Smart TV и оптимизации 4K-трансляций.',
  },
};

export function normalizeCanonicalPath(rawPath: string): string {
  let clean = rawPath.split('?')[0].split('#')[0] || '/';
  if (clean === '/en' || clean === '/en/' || clean === '/en/home' || clean === '/en/home/') {
    return '/';
  }
  if (clean.length > 1 && clean.endsWith('/')) {
    clean = clean.slice(0, -1);
  }
  return clean;
}

/**
 * Resolves a Google Rich Results / OpenGraph safe raster image URL (.png/.jpg/.webp).
 * SVG and inline data URIs are normalized to crawlable raster PNG endpoints.
 */
export function resolveStructuredImageUrl(
  rawCover: string | undefined,
  slug = '',
  origin = BASE_ORIGIN,
  isBlogPost = false
): string {
  const clean = (rawCover || '').trim();
  const isSvgOrData = !clean || clean.startsWith('data:image') || /\.svg(\?.*)?$/i.test(clean);

  if (isSvgOrData) {
    if (isBlogPost && slug) {
      return `${origin}/api/seo/images/${slug}.png`;
    }
    return isBlogPost ? `${origin}/redstream_blog_cover.png` : `${origin}/whatsapp_order_preview.png`;
  }

  if (/^https?:\/\//i.test(clean)) {
    return clean;
  }

  return `${origin}${clean.startsWith('/') ? clean : `/${clean}`}`;
}

function inferCountryCodeFromCity(city: string): string {
  const lower = (city || '').toLowerCase();
  if (lower.includes('spain') || lower.includes('madrid') || lower.includes('barcelona')) return 'ES';
  if (lower.includes('france') || lower.includes('paris') || lower.includes('marseille')) return 'FR';
  if (lower.includes('england') || lower.includes('london') || lower.includes('liverpool') || lower.includes('manchester') || lower.includes('uk')) return 'GB';
  if (lower.includes('germany') || lower.includes('munich') || lower.includes('berlin')) return 'DE';
  if (lower.includes('italy') || lower.includes('milan') || lower.includes('rome') || lower.includes('turin')) return 'IT';
  if (lower.includes('usa') || lower.includes('united states') || lower.includes('las vegas') || lower.includes('new york')) return 'US';
  if (lower.includes('abu dhabi') || lower.includes('uae') || lower.includes('dubai')) return 'AE';
  if (lower.includes('morocco') || lower.includes('casablanca') || lower.includes('rabat')) return 'MA';
  return 'GB';
}

export function buildOrganizationNode(origin = BASE_ORIGIN): Record<string, unknown> {
  return {
    '@type': 'Organization',
    '@id': `${origin}/#organization`,
    name: 'RedStream™',
    alternateName: 'RedStream Official',
    url: origin,
    logo: {
      '@type': 'ImageObject',
      url: `${origin}/android-chrome-512x512.png`,
      width: 512,
      height: 512,
    },
    image: {
      '@type': 'ImageObject',
      url: `${origin}/whatsapp_order_preview.png`,
      width: 1200,
      height: 800,
    },
    description:
      '4K streaming platform powered by Anti-Freeze 9.0 routing with 20,000+ live channels and 60,000+ VOD titles.',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Customer Support',
      telephone: '+212694843943',
      url: 'https://wa.me/212694843943',
      availableLanguage: ['English', 'French', 'Spanish', 'Arabic', 'German', 'Dutch', 'Russian'],
    },
    sameAs: ['https://www.trustpilot.com/review/red-stream.store'],
  };
}

export function buildWebsiteNode(origin = BASE_ORIGIN): Record<string, unknown> {
  return {
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    url: origin,
    name: 'RedStream™ Official',
    alternateName: ['RedStream Sports', 'RedStream Live', 'RedStream 4K'],
    publisher: { '@id': `${origin}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${origin}/en/blog?s={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildBreadcrumbNode(
  items: Array<{ name: string; url: string }>,
  pageUrl?: string
): Record<string, unknown> {
  const node: Record<string, unknown> = {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
  if (pageUrl) {
    node['@id'] = `${pageUrl}#breadcrumb`;
  }
  return node;
}

export function getUpcomingKickoffWindow(baseIso: string): { startDate: string; endDate: string } {
  const parsed = new Date(baseIso);
  let startMs = Number.isNaN(parsed.getTime()) ? Date.now() + 86_400_000 : parsed.getTime();
  const minFutureMs = Date.now() + 3_600_000;
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  if (startMs < minFutureMs) {
    const weeksAhead = Math.ceil((minFutureMs - startMs) / weekMs);
    startMs += weeksAhead * weekMs;
  }
  const endMs = startMs + 2 * 60 * 60 * 1000;
  return {
    startDate: new Date(startMs).toISOString(),
    endDate: new Date(endMs).toISOString(),
  };
}

export function buildHomeSchema(lang: Language, origin = BASE_ORIGIN): Record<string, unknown> {
  const meta = HOME_META_BY_LANG[lang] || HOME_META_BY_LANG.en;
  const faqData = faqTranslations[lang] || faqTranslations.en;
  const homeUrl = lang === 'en' ? `${origin}/` : `${origin}/${lang}/home`;
  const appId = lang === 'en' ? `${origin}/#app` : `${homeUrl}#app`;

  const graph: Array<Record<string, unknown>> = [
    buildWebsiteNode(origin),
    buildOrganizationNode(origin),
    {
      '@type': 'WebPage',
      '@id': homeUrl,
      url: homeUrl,
      name: meta.title,
      description: meta.description,
      inLanguage: lang,
      isPartOf: { '@id': `${origin}/#website` },
      about: { '@id': appId },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: `${origin}/whatsapp_order_preview.png`,
        width: 1200,
        height: 800,
      },
      breadcrumb: { '@id': `${homeUrl}#breadcrumb` },
    },
    {
      '@type': 'SoftwareApplication',
      '@id': appId,
      name: 'RedStream™ Best 4K IPTV Service & Streaming Platform',
      applicationCategory: 'EntertainmentApplication',
      operatingSystem: 'Samsung Tizen, LG webOS, Amazon Fire OS, Android TV, Apple tvOS, iOS, Windows, macOS',
      softwareVersion: '9.0',
      inLanguage: lang,
      url: homeUrl,
      image: `${origin}/whatsapp_order_preview.png`,
      author: { '@id': `${origin}/#organization` },
      publisher: { '@id': `${origin}/#organization` },
      offers: {
        '@type': 'Offer',
        name: '1 Month 4K IPTV Subscription',
        price: '12.00',
        priceCurrency: 'EUR',
        availability: 'https://schema.org/InStock',
        url: `${homeUrl}#pricing`,
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: '4.9',
        ratingCount: '284',
        bestRating: '5',
        worstRating: '1',
      },
    },
    {
      '@type': 'FAQPage',
      '@id': `${homeUrl}#faq`,
      mainEntity: faqData.items.map(item => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    },
    buildBreadcrumbNode(
      lang === 'en'
        ? [{ name: 'Home', url: `${origin}/` }]
        : [
            { name: 'Home', url: `${origin}/` },
            { name: `RedStream ${lang.toUpperCase()}`, url: homeUrl },
          ],
      homeUrl
    ),
  ];

  return { '@context': 'https://schema.org', '@graph': graph };
}

export function buildGeoFaqs(config: CountryConfig): Array<{ question: string; answer: string }> {
  return [
    {
      question: `Will RedStream work with my ${config.name} internet provider?`,
      answer: `Yes, completely. Our server network dynamically avoids peak throttling across ${config.localISPs.join(', ')} so you enjoy high-bitrate 4K streams cleanly.`,
    },
    {
      question: 'How do I receive my credentials?',
      answer:
        'Immediately after ordering, our support team connects on WhatsApp (+212694843943) and delivers your Xtream Codes login, M3U playlist, and EPG URL within 5 to 10 minutes.',
    },
    {
      question: 'Can I try the service before buying the 12-month pass?',
      answer: `Yes, we offer an instant 24-hour test pass for ${config.currencySymbol}1.99 so you can test ${config.localChannels.slice(0, 3).join(', ')} on your Smart TV or Firestick before committing.`,
    },
  ];
}

export function buildGeoSchema(config: CountryConfig, origin = BASE_ORIGIN): Record<string, unknown> {
  const pageUrl = `${origin}/iptv-${config.slug}`;
  const faqs = buildGeoFaqs(config);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(origin),
      {
        '@type': 'Service',
        '@id': `${pageUrl}#service`,
        name: `4K Streaming & Live Channels in ${config.name}`,
        description: config.metaDesc,
        serviceType: '4K Live Sports & Streaming Infrastructure',
        provider: { '@id': `${origin}/#organization` },
        areaServed: {
          '@type': 'Country',
          name: config.name,
        },
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${pageUrl}#app`,
        name: `RedStream™ 4K ${config.name}`,
        applicationCategory: 'EntertainmentApplication',
        operatingSystem: 'Samsung Tizen, LG webOS, Firestick, Apple TV, Android TV',
        softwareVersion: '9.0',
        inLanguage: config.lang,
        url: pageUrl,
        image: `${origin}/whatsapp_order_preview.png`,
        author: { '@id': `${origin}/#organization` },
        offers: {
          '@type': 'Offer',
          name: `1 Month ${config.name} 4K Pass`,
          price: '12.00',
          priceCurrency: config.currency,
          availability: 'https://schema.org/InStock',
          url: `${pageUrl}#pricing`,
        },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: '4.9',
          ratingCount: '284',
          bestRating: '5',
          worstRating: '1',
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        mainEntity: faqs.map(f => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      },
      buildBreadcrumbNode(
        [
          { name: 'Home', url: `${origin}/` },
          { name: `${config.name} 4K Portal`, url: pageUrl },
        ],
        pageUrl
      ),
    ],
  };
}

export function buildMatchSchema(match: MatchEvent, origin = BASE_ORIGIN): Record<string, unknown> {
  const matchUrl = `${origin}/matches/${match.slug}`;
  const { startDate, endDate } = getUpcomingKickoffWindow(match.kickoffTime);
  const validFrom = new Date(new Date(startDate).getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(origin),
      {
        '@type': 'SportsEvent',
        '@id': `${matchUrl}#event`,
        name: match.title,
        description: match.subheadline,
        sport: match.sport,
        startDate,
        endDate,
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: 'https://schema.org/MixedEventAttendanceMode',
        image: [`${origin}/whatsapp_order_preview.png`],
        organizer: { '@id': `${origin}/#organization` },
        location: [
          {
            '@type': 'Place',
            name: match.venue,
            address: {
              '@type': 'PostalAddress',
              addressLocality: match.city,
              addressCountry: inferCountryCodeFromCity(match.city),
            },
          },
          {
            '@type': 'VirtualLocation',
            url: matchUrl,
          },
        ],
        performer: [
          { '@type': 'SportsTeam', name: match.teamA.name },
          { '@type': 'SportsTeam', name: match.teamB.name },
        ],
        competitor: [
          { '@type': 'SportsTeam', name: match.teamA.name },
          { '@type': 'SportsTeam', name: match.teamB.name },
        ],
        offers: {
          '@type': 'Offer',
          url: matchUrl,
          price: '1.99',
          priceCurrency: 'EUR',
          availability: 'https://schema.org/InStock',
          validFrom,
          name: '24h VIP Match Test Pass',
        },
      },
      {
        '@type': 'BroadcastEvent',
        '@id': `${matchUrl}#broadcast`,
        name: `${match.title} 4K 60FPS Live Stream`,
        isLiveBroadcast: true,
        startDate,
        endDate,
        videoFormat: '4K UHD 60FPS',
        broadcastOfEvent: { '@id': `${matchUrl}#event` },
      },
      {
        '@type': 'FAQPage',
        '@id': `${matchUrl}#faq`,
        mainEntity: match.faqs.map(faq => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      },
      buildBreadcrumbNode(
        [
          { name: 'Home', url: `${origin}/` },
          { name: 'Live Sports & Matches', url: `${origin}/matches` },
          { name: match.title, url: matchUrl },
        ],
        matchUrl
      ),
    ],
  };
}

export function buildMatchesHubSchema(origin = BASE_ORIGIN): Record<string, unknown> {
  const hubUrl = `${origin}/matches`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(origin),
      {
        '@type': 'CollectionPage',
        '@id': `${hubUrl}#collection`,
        name: 'Live Sports 4K Match Schedule & Broadcasts',
        description: 'Upcoming European football derbies, Champions League, Premier League, and UFC live schedules in 4K UHD.',
        url: hubUrl,
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: LIVE_MATCHES.map((match, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            url: `${origin}/matches/${match.slug}`,
            name: match.title,
          })),
        },
      },
      buildBreadcrumbNode(
        [
          { name: 'Home', url: `${origin}/` },
          { name: 'Live Sports & Matches', url: hubUrl },
        ],
        hubUrl
      ),
    ],
  };
}

export function buildDeviceSchema(device: DeviceGuideConfig, origin = BASE_ORIGIN): Record<string, unknown> {
  const pageUrl = `${origin}/devices/${device.slug}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(origin),
      {
        '@type': 'HowTo',
        '@id': `${pageUrl}#howto`,
        name: device.headline,
        description: device.metaDesc,
        totalTime: 'PT5M',
        image: `${origin}/whatsapp_order_preview.png`,
        tool: device.recommendedApps.map(appName => ({ '@type': 'HowToTool', name: appName })),
        step: device.steps.map((step, index) => ({
          '@type': 'HowToStep',
          position: index + 1,
          name: step.name,
          text: step.text,
          url: `${pageUrl}#step-${index + 1}`,
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        mainEntity: device.faqs.map(faq => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      },
      buildBreadcrumbNode(
        [
          { name: 'Home', url: `${origin}/` },
          { name: device.name, url: pageUrl },
        ],
        pageUrl
      ),
    ],
  };
}

export function extractFaqsFromMarkdown(markdown: string): Array<{ question: string; answer: string }> {
  const faqs: Array<{ question: string; answer: string }> = [];
  if (!markdown) return faqs;

  // Match headings ending in ? / ؟ followed by non-heading answer paragraph(s)
  const blocks = markdown.split(/\r?\n(?=#{2,4}\s+)/);
  for (const block of blocks) {
    const lines = block.trim().split(/\r?\n/);
    const headerMatch = lines[0]?.match(/^#{2,4}\s+(.+[?؟])$/);
    if (headerMatch && lines.length > 1) {
      const question = headerMatch[1].replace(/\*\*/g, '').trim();
      const keptLines: string[] = [];
      for (const rawLine of lines.slice(1)) {
        const trimmed = rawLine.trim();
        // Stop before horizontal dividers or WhatsApp CTA blockquotes
        if (trimmed === '---' || trimmed === '***' || trimmed.startsWith('>') || trimmed.startsWith('👉')) {
          break;
        }
        if (trimmed.startsWith('#') || trimmed.startsWith('![')) {
          continue;
        }
        if (trimmed) keptLines.push(trimmed);
      }

      const answerLines = keptLines
        .join(' ')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[*_`]/g, '')
        .replace(/\s{2,}/g, ' ')
        .trim();
      if (question.length >= 12 && answerLines.length >= 25) {
        faqs.push({ question, answer: answerLines.slice(0, 400) });
      }
    }
  }

  return faqs.slice(0, 6);
}

export function extractHowToStepsFromMarkdown(markdown: string): Array<{ name: string; text: string }> {
  const steps: Array<{ name: string; text: string }> = [];
  if (!markdown) return steps;
  const regex = /^\d+\.\s+(?:\*\*([^*]+)\*\*[:\s-]*)?(.+)$/gm;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(markdown)) !== null) {
    const stepName = (match[1] || `Step ${steps.length + 1}`).replace(/[:\s]+$/, '').trim();
    const stepText = (match[2] || '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`]/g, '').trim();
    if (stepText.length >= 15) {
      steps.push({ name: stepName, text: stepText });
    }
    if (steps.length >= 8) break;
  }
  return steps;
}

export function buildBlogPostSchema(
  post: {
    title: string;
    slug: string;
    lang?: string;
    description?: string;
    content?: string;
    date?: string;
    created_at?: string;
    author?: string;
    cover_image?: string;
  },
  origin = BASE_ORIGIN
): Record<string, unknown> {
  const lang = (post.lang || 'en') as Language;
  const postUrl = `${origin}/${lang}/blog/${post.slug}`;
  const image = resolveStructuredImageUrl(post.cover_image, post.slug, origin, true);
  const datePublished = post.date || post.created_at || new Date().toISOString().split('T')[0];

  const graph: Array<Record<string, unknown>> = [
    buildOrganizationNode(origin),
    {
      '@type': 'BlogPosting',
      '@id': `${postUrl}#article`,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': postUrl,
      },
      headline: post.title,
      description: post.description || post.title,
      inLanguage: lang,
      image: [
        {
          '@type': 'ImageObject',
          url: image,
          width: 1200,
          height: 630,
        },
      ],
      datePublished,
      dateModified: datePublished,
      author: {
        '@type': 'Organization',
        name: post.author || 'RedStream Engineering Team',
        url: origin,
      },
      publisher: { '@id': `${origin}/#organization` },
    },
    buildBreadcrumbNode(
      [
        { name: 'Home', url: lang === 'en' ? `${origin}/` : `${origin}/${lang}/home` },
        { name: `Blog (${lang.toUpperCase()})`, url: `${origin}/${lang}/blog` },
        { name: post.title, url: postUrl },
      ],
      postUrl
    ),
  ];

  const faqs = extractFaqsFromMarkdown(post.content || '');
  if (faqs.length >= 2) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${postUrl}#faq`,
      mainEntity: faqs.map(f => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    });
  }

  const steps = extractHowToStepsFromMarkdown(post.content || '');
  if (steps.length >= 3) {
    graph.push({
      '@type': 'HowTo',
      '@id': `${postUrl}#howto`,
      name: post.title,
      description: post.description || post.title,
      image,
      step: steps.map((s, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        name: s.name,
        text: s.text,
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

export function buildBlogListSchema(lang: Language, origin = BASE_ORIGIN): Record<string, unknown> {
  const meta = BLOG_INDEX_META_BY_LANG[lang] || BLOG_INDEX_META_BY_LANG.en;
  const pageUrl = `${origin}/${lang}/blog`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(origin),
      {
        '@type': 'CollectionPage',
        '@id': `${pageUrl}#collection`,
        name: meta.title,
        description: meta.description,
        inLanguage: lang,
        url: pageUrl,
        isPartOf: { '@id': `${origin}/#website` },
      },
      buildBreadcrumbNode(
        [
          { name: 'Home', url: lang === 'en' ? `${origin}/` : `${origin}/${lang}/home` },
          { name: `Blog (${lang.toUpperCase()})`, url: pageUrl },
        ],
        pageUrl
      ),
    ],
  };
}

export function buildHomeHreflangs(origin = BASE_ORIGIN): HreflangEntry[] {
  return [
    ...SUPPORTED_LANGUAGES.map(l => ({
      lang: l,
      href: l === 'en' ? `${origin}/` : `${origin}/${l}/home`,
    })),
    { lang: 'x-default', href: `${origin}/` },
  ];
}

export function buildBlogIndexHreflangs(origin = BASE_ORIGIN): HreflangEntry[] {
  return [
    ...SUPPORTED_LANGUAGES.map(l => ({
      lang: l,
      href: `${origin}/${l}/blog`,
    })),
    { lang: 'x-default', href: `${origin}/en/blog` },
  ];
}

/**
 * Resolves metadata, canonical URL, hreflang rules, and single non-duplicated JSON-LD
 * for static / parameterized routes (shared identically between Express SSR and client SPA).
 */
export function resolveStaticRouteSeo(rawPathname: string, origin = BASE_ORIGIN): RouteSeoPayload | null {
  const pathname = normalizeCanonicalPath(rawPathname);

  if (pathname === '/admin' || pathname === '/secret-seo-admin') {
    return {
      title: 'RedStream™ SEO & AI Content Studio',
      description: 'Internal SEO operations console.',
      canonicalUrl: `${origin}/admin`,
      ogImage: `${origin}/whatsapp_order_preview.png`,
      ogType: 'website',
      lang: 'en',
      dir: 'ltr',
      robots: 'noindex, nofollow',
      hreflangs: [],
      schemaGraph: { '@context': 'https://schema.org', '@graph': [buildOrganizationNode(origin)] },
    };
  }

  if (pathname === '/') {
    const meta = HOME_META_BY_LANG.en;
    return {
      title: meta.title,
      description: meta.description,
      canonicalUrl: `${origin}/`,
      ogImage: `${origin}/whatsapp_order_preview.png`,
      ogType: 'website',
      lang: 'en',
      dir: 'ltr',
      robots: 'index, follow',
      hreflangs: buildHomeHreflangs(origin),
      schemaGraph: buildHomeSchema('en', origin),
    };
  }

  const langHomeMatch = pathname.match(/^\/(en|fr|ar|es|de|nl|ru)\/home$/);
  if (langHomeMatch) {
    const lang = langHomeMatch[1] as Language;
    const meta = HOME_META_BY_LANG[lang] || HOME_META_BY_LANG.en;
    const canonicalUrl = lang === 'en' ? `${origin}/` : `${origin}/${lang}/home`;
    return {
      title: meta.title,
      description: meta.description,
      canonicalUrl,
      ogImage: `${origin}/whatsapp_order_preview.png`,
      ogType: 'website',
      lang,
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      robots: 'index, follow',
      hreflangs: buildHomeHreflangs(origin),
      schemaGraph: buildHomeSchema(lang, origin),
    };
  }

  const blogIndexMatch = pathname.match(/^\/(en|fr|ar|es|de|nl|ru)\/blog$/);
  if (blogIndexMatch) {
    const lang = blogIndexMatch[1] as Language;
    const meta = BLOG_INDEX_META_BY_LANG[lang] || BLOG_INDEX_META_BY_LANG.en;
    return {
      title: meta.title,
      description: meta.description,
      canonicalUrl: `${origin}/${lang}/blog`,
      ogImage: `${origin}/redstream_blog_cover.png`,
      ogType: 'website',
      lang,
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      robots: 'index, follow',
      hreflangs: buildBlogIndexHreflangs(origin),
      schemaGraph: buildBlogListSchema(lang, origin),
    };
  }

  const geoMatch = pathname.match(/^\/iptv-([^/]+)$/i);
  if (geoMatch) {
    const config = COUNTRIES_DATA[geoMatch[1].toLowerCase()];
    if (config) {
      return {
        title: config.metaTitle,
        description: config.metaDesc,
        canonicalUrl: `${origin}/iptv-${config.slug}`,
        ogImage: `${origin}/whatsapp_order_preview.png`,
        ogType: 'website',
        lang: config.lang,
        dir: config.lang === 'ar' ? 'rtl' : 'ltr',
        robots: 'index, follow',
        hreflangs: [{ lang: config.lang, href: `${origin}/iptv-${config.slug}` }],
        schemaGraph: buildGeoSchema(config, origin),
      };
    }
  }

  const deviceMatch = pathname.match(/^\/devices\/([^/]+)$/i);
  if (deviceMatch) {
    const device = DEVICE_GUIDES[deviceMatch[1].toLowerCase()];
    if (device) {
      return {
        title: device.metaTitle,
        description: device.metaDesc,
        canonicalUrl: `${origin}/devices/${device.slug}`,
        ogImage: `${origin}/whatsapp_order_preview.png`,
        ogType: 'article',
        lang: 'en',
        dir: 'ltr',
        robots: 'index, follow',
        hreflangs: [{ lang: 'en', href: `${origin}/devices/${device.slug}` }],
        schemaGraph: buildDeviceSchema(device, origin),
      };
    }
  }

  if (pathname === '/matches') {
    return {
      title: 'Live Sports & Match Broadcasts 4K UHD — RedStream™',
      description:
        'Stream upcoming European football, UEFA Champions League, Premier League, La Liga, and UFC fights in 4K 60FPS without buffering.',
      canonicalUrl: `${origin}/matches`,
      ogImage: `${origin}/whatsapp_order_preview.png`,
      ogType: 'website',
      lang: 'en',
      dir: 'ltr',
      robots: 'index, follow',
      hreflangs: [{ lang: 'en', href: `${origin}/matches` }],
      schemaGraph: buildMatchesHubSchema(origin),
    };
  }

  const matchDetailMatch = pathname.match(/^\/matches\/([^/]+)$/);
  if (matchDetailMatch) {
    const match = MATCHES_MAP[matchDetailMatch[1]];
    if (match) {
      return {
        title: match.metaTitle,
        description: match.metaDesc,
        canonicalUrl: `${origin}/matches/${match.slug}`,
        ogImage: `${origin}/whatsapp_order_preview.png`,
        ogType: 'website',
        lang: 'en',
        dir: 'ltr',
        robots: 'index, follow',
        hreflangs: [{ lang: 'en', href: `${origin}/matches/${match.slug}` }],
        schemaGraph: buildMatchSchema(match, origin),
      };
    }
  }

  if (pathname === '/sitemap') {
    return {
      title: 'HTML Sitemap | RedStream™',
      description: 'Complete directory of RedStream 4K streaming portals, live match schedules, device setup guides, and blog tutorials.',
      canonicalUrl: `${origin}/sitemap`,
      ogImage: `${origin}/whatsapp_order_preview.png`,
      ogType: 'website',
      lang: 'en',
      dir: 'ltr',
      robots: 'index, follow',
      hreflangs: [],
      schemaGraph: {
        '@context': 'https://schema.org',
        '@graph': [
          buildOrganizationNode(origin),
          buildBreadcrumbNode(
            [
              { name: 'Home', url: `${origin}/` },
              { name: 'HTML Sitemap', url: `${origin}/sitemap` },
            ],
            `${origin}/sitemap`
          ),
        ],
      },
    };
  }

  return null;
}

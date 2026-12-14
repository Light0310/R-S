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
    title: 'RedStream™ Official | Live Sports, Cinema & 4K TV Without Buffering',
    description:
      'Watch 20,000+ live channels and 60,000+ 4K VOD titles on Smart TV, Firestick & Apple TV with Anti-Freeze 9.0 routing. Instant 24h test on WhatsApp.',
  },
  fr: {
    title: 'RedStream™ | Sport en Direct, Cinéma & TV 4K Sans Coupure',
    description:
      'Regardez 20 000+ chaînes en direct et 60 000 VOD en 4K 60 FPS sur Smart TV, Firestick et Apple TV sans blocage FAI. Test gratuit 24h via WhatsApp.',
  },
  ar: {
    title: 'RedStream™ | بث مباشر للمباريات وأفلام 4K بدون تقطيع',
    description:
      'شاهد أكثر من 20,000 قناة مباشرة و60,000 فيلم ومسلسل بجودة 4K مع خوادم Anti-Freeze 9.0 على الشاشات الذكية والهواتف. اطلب تجربة 24 ساعة عبر واتساب.',
  },
  es: {
    title: 'RedStream™ | Deportes en Vivo, Cine y TV 4K Sin Cortes',
    description:
      'Disfruta de más de 20.000 canales en directo y 60.000 VOD en 4K 60FPS en Smart TV, Firestick y Apple TV con Anti-Freeze 9.0. Prueba 24h por WhatsApp.',
  },
  de: {
    title: 'RedStream™ | Live-Sport, Kino & 4K TV Ohne Ruckeln',
    description:
      'Über 20.000 Live-Sender und 60.000 VOD-Titel in nativem 4K 60 FPS für Smart TV, Firestick und Apple TV. 24h-Testzugang direkt per WhatsApp.',
  },
  nl: {
    title: 'RedStream™ | Live Sport, Cinema & 4K TV Zonder Haperingen',
    description:
      'Bekijk 20.000+ live zenders en 60.000+ films in 4K 60 FPS op Smart TV, Firestick en Apple TV met Anti-Freeze 9.0. Vraag een 24-uurs test aan via WhatsApp.',
  },
  ru: {
    title: 'RedStream™ | Прямой спорт, кино и 4K ТВ без буферизации',
    description:
      'Более 20 000 прямых каналов и 60 000 фильмов в 4K 60 FPS для Smart TV, Firestick и Apple TV с серверами Anti-Freeze 9.0. Тест 24 часа в WhatsApp.',
  },
};

const BLOG_INDEX_META_BY_LANG: Record<Language, { title: string; description: string }> = {
  en: {
    title: 'Streaming Guides, Setup Tutorials & 4K Benchmarks | RedStream™ Blog',
    description:
      'Engineering tutorials for Firestick 4K, TiviMate, Samsung Tizen, LG webOS, and zero-buffering live sports optimization.',
  },
  fr: {
    title: 'Guides Streaming, Tutoriels Smart TV & 4K | Blog RedStream™',
    description:
      'Tutoriels pratiques pour configurer TiviMate, IBO Player, IPTV Smarters, Samsung Tizen et Firestick 4K sans coupure.',
  },
  ar: {
    title: 'أدلة البث وشروحات الشاشات الذكية 4K | مدونة RedStream™',
    description:
      'شروحات عملية لضبط تطبيقات البث على شاشات سامسونج و LG وأجهزة Firestick ومشاهدة المباريات بدون تقطيع.',
  },
  es: {
    title: 'Guías de Streaming y Tutoriales Smart TV 4K | Blog RedStream™',
    description:
      'Tutoriales prácticos para configurar TiviMate, IPTV Smarters y Smart TVs para ver fútbol y cine en 4K sin cortes.',
  },
  de: {
    title: 'Streaming-Guides & Smart-TV-Anleitungen 4K | RedStream™ Blog',
    description:
      'Schritt-für-Schritt-Anleitungen für Firestick 4K Max, Samsung Tizen, LG webOS, TiviMate und ruckelfreien Live-Sport.',
  },
  nl: {
    title: 'Streaming Gidsen & Smart TV Handleidingen 4K | RedStream™ Blog',
    description:
      'Praktische handleidingen voor TiviMate, IBO Player, Smart TV en 4K live sport zonder haperingen.',
  },
  ru: {
    title: 'Гайды по настройке 4K стриминга и Smart TV | Блог RedStream™',
    description:
      'Подробные инструкции по настройке TiviMate, Firestick 4K, Samsung Smart TV и оптимизации 4K-трансляций.',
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
    },
    image: `${origin}/whatsapp_order_preview.png`,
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
  items: Array<{ name: string; url: string }>
): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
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
  const faqData = faqTranslations[lang] || faqTranslations.en;
  const homeUrl = lang === 'en' ? `${origin}/` : `${origin}/${lang}/home`;

  const graph: Array<Record<string, unknown>> = [
    buildWebsiteNode(origin),
    buildOrganizationNode(origin),
    {
      '@type': 'SoftwareApplication',
      '@id': `${origin}/#app`,
      name: 'RedStream™ 4K Streaming Platform',
      applicationCategory: 'EntertainmentApplication',
      operatingSystem: 'Samsung Tizen, LG webOS, Amazon Fire OS, Android TV, Apple tvOS, iOS, Windows, macOS',
      url: homeUrl,
      image: `${origin}/whatsapp_order_preview.png`,
      publisher: { '@id': `${origin}/#organization` },
      offers: {
        '@type': 'AggregateOffer',
        priceCurrency: 'EUR',
        lowPrice: '12.00',
        highPrice: '49.00',
        offerCount: '3',
        offers: [
          {
            '@type': 'Offer',
            name: '1 Month 4K Pass',
            price: '12.00',
            priceCurrency: 'EUR',
            availability: 'https://schema.org/InStock',
            url: `${homeUrl}#pricing`,
          },
          {
            '@type': 'Offer',
            name: '6 Months 4K Pass',
            price: '39.00',
            priceCurrency: 'EUR',
            availability: 'https://schema.org/InStock',
            url: `${homeUrl}#pricing`,
          },
          {
            '@type': 'Offer',
            name: '12 Months VIP 4K Pass',
            price: '49.00',
            priceCurrency: 'EUR',
            availability: 'https://schema.org/InStock',
            url: `${homeUrl}#pricing`,
          },
        ],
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
  ];

  if (lang !== 'en') {
    graph.push(
      buildBreadcrumbNode([
        { name: 'Home', url: `${origin}/` },
        { name: `RedStream ${lang.toUpperCase()}`, url: homeUrl },
      ])
    );
  }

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
      answer: `Yes, we offer an instant 24-hour test pass so you can test ${config.localChannels.slice(0, 3).join(', ')} on your Smart TV or Firestick before committing.`,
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
        offers: {
          '@type': 'Offer',
          name: `12 Months ${config.name} VIP 4K Pass`,
          price: '49.00',
          priceCurrency: config.currency,
          availability: 'https://schema.org/InStock',
          url: `${pageUrl}#pricing`,
        },
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${pageUrl}#app`,
        name: `RedStream™ 4K ${config.name}`,
        applicationCategory: 'EntertainmentApplication',
        operatingSystem: 'Samsung Tizen, LG webOS, Firestick, Apple TV, Android TV',
        url: pageUrl,
        offers: {
          '@type': 'AggregateOffer',
          priceCurrency: config.currency,
          lowPrice: '12.00',
          highPrice: '49.00',
          offerCount: '3',
          availability: 'https://schema.org/InStock',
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
      buildBreadcrumbNode([
        { name: 'Home', url: `${origin}/` },
        { name: `${config.name} 4K Portal`, url: pageUrl },
      ]),
    ],
  };
}

export function buildMatchSchema(match: MatchEvent, origin = BASE_ORIGIN): Record<string, unknown> {
  const matchUrl = `${origin}/matches/${match.slug}`;
  const { startDate, endDate } = getUpcomingKickoffWindow(match.kickoffTime);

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
            },
          },
          {
            '@type': 'VirtualLocation',
            url: matchUrl,
          },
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
      buildBreadcrumbNode([
        { name: 'Home', url: `${origin}/` },
        { name: 'Live Sports & Matches', url: `${origin}/matches` },
        { name: match.title, url: matchUrl },
      ]),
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
      buildBreadcrumbNode([
        { name: 'Home', url: `${origin}/` },
        { name: 'Live Sports & Matches', url: hubUrl },
      ]),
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
      buildBreadcrumbNode([
        { name: 'Home', url: `${origin}/` },
        { name: device.name, url: pageUrl },
      ]),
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
      const answerLines = lines
        .slice(1)
        .filter(l => !l.trim().startsWith('👉') && !l.trim().startsWith('#'))
        .join(' ')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[*_`]/g, '')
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
    const stepName = (match[1] || `Step ${steps.length + 1}`).trim();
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
  const image = post.cover_image
    ? post.cover_image.startsWith('http')
      ? post.cover_image
      : post.cover_image.startsWith('data:image')
      ? `${origin}/api/seo/images/${post.slug}.svg`
      : `${origin}${post.cover_image}`
    : `${origin}/redstream_blog_cover.svg`;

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
      image: [image],
      datePublished,
      dateModified: datePublished,
      author: {
        '@type': 'Organization',
        name: post.author || 'RedStream Engineering Team',
        url: origin,
      },
      publisher: { '@id': `${origin}/#organization` },
    },
    buildBreadcrumbNode([
      { name: 'Home', url: lang === 'en' ? `${origin}/` : `${origin}/${lang}/home` },
      { name: `Blog (${lang.toUpperCase()})`, url: `${origin}/${lang}/blog` },
      { name: post.title, url: postUrl },
    ]),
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
      buildBreadcrumbNode([
        { name: 'Home', url: lang === 'en' ? `${origin}/` : `${origin}/${lang}/home` },
        { name: `Blog (${lang.toUpperCase()})`, url: pageUrl },
      ]),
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
      ogImage: `${origin}/redstream_blog_cover.svg`,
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
          buildBreadcrumbNode([
            { name: 'Home', url: `${origin}/` },
            { name: 'HTML Sitemap', url: `${origin}/sitemap` },
          ]),
        ],
      },
    };
  }

  return null;
}

import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Tv,
  Smartphone,
  Monitor,
  Cast,
  Server,
  MessageCircle,
  Zap,
  ShieldCheck,
  Sparkles,
  ArrowDown,
  ArrowRight,
  Play,
  Radio,
} from 'lucide-react';
import { Language } from '../types';
import { homeCopyByLang } from './HomeTranslations';
import { useCheckout } from '../context/CheckoutContext';
import { useGeoLocation } from '../hooks/useGeoLocation';
import { apiUrl } from '../utils/api';
import { COUNTRIES_DATA } from '../data/geoCountries';
import { DEVICE_GUIDES } from '../data/deviceGuides';
import LiveMatchesBanner from './LiveMatchesBanner';
import TrendingShowcase from './sections/TrendingShowcase';
import PricingSection from './sections/PricingSection';
import TestimonialsSection from './sections/TestimonialsSection';
import DownloaderCodes from './DownloaderCodes';

const FAQSection = lazy(() => import('./FAQSection'));

const HERO_POSTER_WALL = [
  { title: 'Shogun', src: '/1000148219-streaming-france.webp' },
  { title: 'Dune', src: '/1000148220-streaming-france.webp' },
  { title: 'Killers of the Flower Moon', src: '/1000148230-streaming-france.webp' },
  { title: 'Alien: Romulus', src: '/1000148215-streaming-france.webp' },
  { title: 'Past Lives', src: '/1000148213-streaming-france.webp' },
  { title: 'Breaking Bad', src: '/1000148214-streaming-france.webp' },
];

interface HomeLatestGuide {
  slug: string;
  title: string;
  date?: string;
  lang?: string;
}

const DEFAULT_LATEST_GUIDES_BY_LANG: Partial<Record<Language, HomeLatestGuide[]>> = {
  en: [
    { slug: 'best-streaming-devices-for-4k-iptv-2026', title: 'Best Streaming Devices for 4K IPTV in 2026: Hardware Benchmark', date: '2026-12-14', lang: 'en' },
    { slug: 'ibo-player', title: 'IBO Player & IBO Player Pro Setup Guide (2026): Samsung, LG & MAC', date: '2026-12-14', lang: 'en' },
    { slug: 'iptv-vs-cable-tv-cost-and-quality-comparison-2026', title: 'IPTV vs Cable TV in 2026: Real Annual Cost & Sports Breakdown', date: '2026-12-14', lang: 'en' },
    { slug: 'smarter-iptv', title: 'IPTV Smarters Pro Setup Guide (2026): Xtream Codes & Multi-Screen', date: '2026-12-14', lang: 'en' },
  ],
  fr: [
    { slug: 'comment-configurer-tivimate-iptv-smarters-pro-firestick', title: 'Configurer TiviMate & IPTV Smarters Pro sur Firestick & Smart TV', date: '2026-09-23', lang: 'fr' },
    { slug: 'meilleures-alternatives-canal-plus-dazn-bein-economiser', title: 'Meilleures Alternatives à Canal+, RMC & beIN Sports (Guide 2026)', date: '2026-09-20', lang: 'fr' },
    { slug: 'regarder-ligue-des-champions-4k-sans-coupure', title: 'Regarder la Ligue des Champions & le Football en 4K Sans Coupure', date: '2026-09-20', lang: 'fr' },
    { slug: 'samsung-iptv', title: 'Configurer l’IPTV sur Samsung Smart TV (Tutoriel Complet 2026)', date: '2026-07-05', lang: 'fr' },
  ],
  ar: [
    { slug: 'dalil-tashghil-iptv-4k-bedoun-taqtee-2026', title: 'دليل تشغيل واشتراك IPTV بدون تقطيع 4K: أفضل التطبيقات والإعدادات', date: '2026-09-23', lang: 'ar' },
    { slug: 'samsung-iptv', title: 'كيفية تشغيل وإعداد اشتراك IPTV على شاشات سامسونج الذكية بدون تقطيع', date: '2026-07-05', lang: 'ar' },
    { slug: 'setup-guide', title: 'الدليل الشامل لإعداد IPTV على جميع الأجهزة الذكية 2026', date: '2026-07-01', lang: 'ar' },
    { slug: 'future-of-streaming', title: 'مستقبل البث التلفزيوني وأبرز اتجاهات IPTV في عام 2026', date: '2026-07-04', lang: 'ar' },
  ],
};

function getInitialLatestGuides(lang: Language): HomeLatestGuide[] {
  return (
    DEFAULT_LATEST_GUIDES_BY_LANG[lang] || [
      { slug: 'samsung-iptv', title: 'Samsung Smart TV IPTV Setup Guide (2026)', date: '2026-07-05', lang },
      { slug: 'setup-guide', title: 'Complete IPTV Setup Guide for All Devices (2026)', date: '2026-07-01', lang },
      { slug: 'future-of-streaming', title: '4K Streaming & IPTV Performance Trends 2026', date: '2026-07-04', lang },
    ]
  );
}

const LATEST_GUIDES_TITLE_BY_LANG: Record<Language, string> = {
  en: 'Latest 4K IPTV Guides & Setup Tutorials',
  fr: 'Derniers Guides IPTV 4K & Tutoriels',
  ar: 'أحدث أدلة وشروحات IPTV 4K',
  es: 'Últimas Guías IPTV 4K y Tutoriales',
  de: 'Neueste 4K IPTV Anleitungen & Guides',
  nl: 'Laatste 4K IPTV Gidsen & Handleidingen',
  ru: 'Новые 4K IPTV инструкции и гайды',
};

interface HomeProps {
  currentLang?: Language;
  onChangeLanguage?: (lang: Language) => void;
  onNavigate?: (path: string) => void;
}

export default function Home({ currentLang = 'en' }: HomeProps) {
  useGeoLocation();
  const { openCheckout } = useCheckout();
  const location = useLocation();
  const [scrollProgress, setScrollProgress] = useState(0);
  const [latestGuides, setLatestGuides] = useState<HomeLatestGuide[]>(() => getInitialLatestGuides(currentLang));
  const copy = homeCopyByLang[currentLang] || homeCopyByLang.en;

  useEffect(() => {
    if (location.hash === '#pricing') {
      const timer = setTimeout(() => {
        document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [location.hash, currentLang]);

  useEffect(() => {
    setLatestGuides(getInitialLatestGuides(currentLang));
    let active = true;
    fetch(apiUrl(`/api/seo/blog-posts?lang=${encodeURIComponent(currentLang)}`), { credentials: 'include' })
      .then(r => (r.ok ? r.json() : null))
      .then((data: { success?: boolean; posts?: HomeLatestGuide[] } | null) => {
        if (active && data?.success && Array.isArray(data.posts) && data.posts.length > 0) {
          setLatestGuides(data.posts.slice(0, 4));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [currentLang]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const featureIcons = [
    <Zap key="zap" className="w-6 h-6 text-[#FF1E27]" />,
    <Sparkles key="spark" className="w-6 h-6 text-[#FF1E27]" />,
    <Tv key="tv" className="w-6 h-6 text-[#FF1E27]" />,
    <MessageCircle key="msg" className="w-6 h-6 text-[#FF1E27]" />,
  ];

  const devices = [
    { name: 'Samsung Smart TV', icon: <Tv className="w-7 h-7" />, to: '/devices/samsung-smart-tv' },
    { name: 'LG webOS TV', icon: <Tv className="w-7 h-7" />, to: '/devices/lg-webos-tv' },
    { name: 'Amazon Firestick 4K', icon: <Cast className="w-7 h-7" />, to: '/devices/firestick-4k-max' },
    { name: 'Apple TV 4K & iOS', icon: <Monitor className="w-7 h-7" />, to: '/devices/apple-tv-4k' },
    { name: 'Android & Google TV', icon: <Smartphone className="w-7 h-7" />, to: '/devices/android-tv-box' },
    { name: 'Nvidia Shield / Formuler', icon: <Server className="w-7 h-7" />, to: '/devices/nvidia-shield-pro' },
  ];

  return (
    <div className="bg-[#060608] text-white">
      {/* Subtle Top Scroll Progress Indicator */}
      <div
        className="fixed top-0 left-0 h-[2px] bg-[#FF1E27] z-50 transition-all duration-100"
        style={{ width: `${scrollProgress}%` }}
      />

      {/* 1. CINEMATIC HERO (Above the Fold — Netflix / Apple TV+ Aesthetic) */}
      <section className="relative overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-24">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,30,39,0.16),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(255,30,39,0.08),transparent_50%)] pointer-events-none"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Copy */}
            <div className="lg:col-span-6 text-center lg:text-start space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/10 text-xs font-bold text-zinc-200 tracking-wide">
                <span className="w-2 h-2 rounded-full bg-[#FF1E27] animate-pulse" />
                <span>{copy.badge}</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.06] text-white">
                {copy.heroTitleLine1}{' '}
                <span className="text-[#FF1E27] block sm:inline">{copy.heroTitleHighlight}</span>
              </h1>

              <p className="text-base sm:text-lg text-zinc-300 leading-relaxed max-w-xl mx-auto lg:mx-0">
                {copy.heroSubtitle}
              </p>

              {/* Primary + Secondary Actions */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-[#FF1E27] hover:bg-[#e0151e] active:scale-[0.98] text-white font-extrabold text-sm sm:text-base px-7 py-4 rounded-xl transition-all shadow-[0_12px_36px_rgba(255,30,39,0.35)] cursor-pointer"
                >
                  <span>{copy.heroPrimaryCta}</span>
                  <ArrowDown className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => openCheckout({ planId: '12months', contextNote: 'Hero VIP Pack' })}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/[0.07] hover:bg-white/[0.12] border border-white/15 text-white font-bold text-sm sm:text-base px-6 py-4 rounded-xl transition-all cursor-pointer tabular-nums"
                >
                  <Play className="w-4 h-4 text-[#FF1E27] fill-[#FF1E27]" />
                  <span>{copy.heroSecondaryCta}</span>
                </button>
              </div>

              {/* Above-the-Fold Quick Packs Strip (stops 1-month-only bias right in the hero) */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-1">
                {[
                  { id: '12months' as const, label: `${copy.pricing.plans.m12Name} • €49`, badge: '-66%', highlight: true },
                  { id: '6months' as const, label: `${copy.pricing.plans.m6Name} • €39`, badge: '-46%', highlight: false },
                  { id: '1month' as const, label: `${copy.pricing.plans.m1Name} • €12`, badge: null, highlight: false },
                ].map(pack => (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => openCheckout({ planId: pack.id, contextNote: 'Hero Pack Quick-Select' })}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer tabular-nums ${
                      pack.highlight
                        ? 'bg-[#FF1E27]/20 hover:bg-[#FF1E27]/30 border border-[#FF1E27]/50 text-white'
                        : 'bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-zinc-200'
                    }`}
                  >
                    <span>{pack.label}</span>
                    {pack.badge && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-extrabold">
                        {pack.badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Specs Line */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 pt-2 text-xs font-medium text-zinc-400">
                {copy.heroSpecs.map(spec => (
                  <span key={spec} className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{spec}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Right Apple TV+ Grid Arts Showcase Mosaic */}
            <div className="lg:col-span-6">
              <div className="relative rounded-3xl bg-[#0d0d12]/90 border border-white/10 p-3 sm:p-4 shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
                {/* Live Broadcast Pill Overlay */}
                <div className="flex items-center justify-between px-2 pb-3 text-[11px] font-semibold text-zinc-300">
                  <span className="flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 text-[#FF1E27]" />
                    <span>4K UHD Cinema &amp; Live Sports Wall</span>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-bold text-[10px]">
                    60 FPS HDR
                  </span>
                </div>

                {/* 3x2 Poster Grid Arts */}
                <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                  {HERO_POSTER_WALL.map(poster => (
                    <div
                      key={poster.title}
                      className="group relative aspect-[2/3] rounded-xl overflow-hidden bg-[#16161d] border border-white/[0.08]"
                    >
                      <img
                        src={poster.src}
                        alt={poster.title}
                        width={220}
                        height={330}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent pt-6 pb-2 px-2">
                        <div className="text-[11px] font-bold text-white truncate">{poster.title}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. METRICS BAR */}
      <section className="border-y border-white/[0.06] bg-[#09090d] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center sm:divide-x divide-white/[0.08]">
            {copy.stats.map((stat, idx) => (
              <div key={idx} className="flex flex-col items-center">
                <span
                  className={`text-3xl sm:text-4xl font-black tracking-tight tabular-nums ${
                    idx === 1 ? 'text-[#FF1E27]' : 'text-white'
                  }`}
                >
                  {stat.value}
                </span>
                <span className="text-xs text-zinc-400 font-semibold uppercase tracking-wider mt-1">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. PACKS & PRICING RIGHT AT THE BEGINNING */}
      <PricingSection copy={copy.pricing} lang={currentLang} />

      {/* 4. LIVE MATCHES 4K RAIL */}
      <LiveMatchesBanner currentLang={currentLang} />

      {/* 5. TRENDING ENTERTAINMENT GRID ARTS */}
      <TrendingShowcase title={copy.showcaseTitle} subtitle={copy.showcaseSubtitle} />

      {/* 6. INFRASTRUCTURE & CAPABILITIES */}
      <section id="features" className="py-20 bg-[#07070a] border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-3">
              {copy.featuresTitle}
            </h2>
            <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">{copy.featuresSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {copy.features.map((feat, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-[#0e0e13] border border-white/[0.08] hover:border-[#FF1E27]/40 p-6 transition-all duration-200"
              >
                <div className="w-12 h-12 rounded-xl bg-[#FF1E27]/10 border border-[#FF1E27]/25 flex items-center justify-center mb-5">
                  {featureIcons[idx]}
                </div>
                <h3 className="text-base font-bold text-white mb-2">{feat.title}</h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. DEVICE COMPATIBILITY + DOWNLOADER CODES */}
      <section id="compatibility" className="py-16 bg-[#060608] border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-3">
              {copy.devicesTitle}
            </h2>
            <p className="text-zinc-400 text-sm sm:text-base">{copy.devicesSubtitle}</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {devices.map(device => (
              <Link
                key={device.name}
                to={device.to}
                className="rounded-2xl bg-[#0e0e13] border border-white/[0.08] hover:border-[#FF1E27]/40 p-5 flex flex-col items-center text-center gap-3 transition-colors"
              >
                <div className="text-zinc-300">{device.icon}</div>
                <span className="text-xs font-semibold text-zinc-200 leading-snug">{device.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <DownloaderCodes currentLang={currentLang} />

      {/* 8. RESTORED VERIFIED TESTIMONIALS */}
      <TestimonialsSection title={copy.testimonialsTitle} subtitle={copy.testimonialsSubtitle} />

      {/* 8.5 PROGRAMMATIC INTERNAL SEO DIRECTORY (Regional IPTV Servers + Device Guides) */}
      <section aria-label="4K IPTV Portals and Setup Directory" className="py-14 bg-[#08080c] border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl bg-[#0e0e14] border border-white/[0.08] p-6 space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-extrabold text-white tracking-tight">
                Dedicated Regional 4K IPTV Servers
              </h2>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Low-latency Anti-Freeze 9.0 nodes tuned per country to eliminate peak-hour ISP throttling across local sports and national channels.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.values(COUNTRIES_DATA).map(country => (
                <Link
                  key={country.slug}
                  to={`/iptv-${country.slug}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-[#FF1E27]/15 border border-white/[0.08] hover:border-[#FF1E27]/40 text-xs font-semibold text-zinc-200 hover:text-white transition-colors"
                >
                  <span>{country.flag}</span>
                  <span>IPTV {country.name}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-[#0e0e14] border border-white/[0.08] p-6 space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-extrabold text-white tracking-tight">
                IPTV Player &amp; Device Setup Guides
              </h2>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Official Downloader codes, Xtream Codes setup, and buffer-free configuration benchmarks for 2026.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.values(DEVICE_GUIDES).map(device => (
                <Link
                  key={device.slug}
                  to={`/devices/${device.slug}`}
                  className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-semibold text-zinc-200 hover:text-white transition-colors"
                >
                  {device.name} IPTV
                </Link>
              ))}
              <Link
                to="/en/blog/best-iptv-players-firestick-codes-2026"
                className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-semibold text-zinc-200 hover:text-white transition-colors"
              >
                Firestick Downloader Codes
              </Link>
              <Link
                to="/en/blog/ibo-player"
                className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-semibold text-zinc-200 hover:text-white transition-colors"
              >
                IBO Player Pro Setup
              </Link>
              <Link
                to="/en/blog/iptv-vs-cable-tv-cost-and-quality-comparison-2026"
                className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-semibold text-zinc-200 hover:text-white transition-colors"
              >
                IPTV vs Cable Cost 2026
              </Link>
              <Link
                to="/matches"
                className="px-3 py-1.5 rounded-xl bg-[#FF1E27]/15 hover:bg-[#FF1E27]/25 border border-[#FF1E27]/30 text-xs font-semibold text-white transition-colors"
              >
                Live 4K Sports Schedule
              </Link>
            </div>
          </div>

          {/* Fresh Crawl Rail: Latest 4 Published Guides (links directly from / for fast Googlebot discovery) */}
          <div className="lg:col-span-12 rounded-2xl bg-[#0e0e14] border border-white/[0.08] p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-extrabold text-white tracking-tight">
                {LATEST_GUIDES_TITLE_BY_LANG[currentLang] || LATEST_GUIDES_TITLE_BY_LANG.en}
              </h2>
              <Link
                to={`/${currentLang}/blog`}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#FF1E27] hover:text-white transition-colors shrink-0"
              >
                <span>All Guides</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {latestGuides.slice(0, 4).map(guide => (
                <Link
                  key={`${guide.lang || currentLang}-${guide.slug}`}
                  to={`/${guide.lang || currentLang}/blog/${guide.slug}`}
                  className="group min-h-[104px] rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] hover:border-[#FF1E27]/40 p-4 flex flex-col justify-between gap-2 transition-colors"
                >
                  <span className="text-xs font-bold text-zinc-100 group-hover:text-white line-clamp-2 leading-snug">
                    {guide.title}
                  </span>
                  <div className="flex items-center justify-between text-[11px] text-zinc-500">
                    <span className="font-mono tabular-nums">{guide.date || '2026'}</span>
                    <span className="text-[#FF1E27] font-semibold">Read Guide →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. FAQ ACCORDION */}
      <Suspense fallback={<div className="py-16 text-center text-zinc-500 min-h-[280px]">Loading FAQ...</div>}>
        <FAQSection currentLang={currentLang} />
      </Suspense>
    </div>
  );
}

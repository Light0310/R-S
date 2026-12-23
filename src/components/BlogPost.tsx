import React, { useEffect, useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Link } from 'react-router-dom';
import { BlogPost, Language, TranslationDictionary } from '../types';
import {
  ArrowLeft,
  Calendar,
  User,
  Clock,
  ChevronRight,
  List,
  Share2,
  Check,
  ShieldCheck,
  Zap,
  Sparkles,
} from 'lucide-react';
import { resolvePostCover } from './BlogList';
import { useCheckout } from '../context/CheckoutContext';
import { BASE_ORIGIN, buildBlogPostSchema, resolveStructuredImageUrl } from '../utils/schemaBuilder';
import { applySeoHead } from '../utils/seoHead';

interface BlogPostProps {
  post: BlogPost;
  relatedPosts?: BlogPost[];
  lang: Language;
  t: TranslationDictionary;
  onBack?: () => void;
}

export default function BlogPostComponent({ post, relatedPosts = [], lang, t }: BlogPostProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const { openCheckout } = useCheckout();
  const isRtl = lang === 'ar';

  const coverImage = resolvePostCover(post);

  useEffect(() => {
    const postLang = post.lang || lang;
    const postUrl = `${BASE_ORIGIN}/${postLang}/blog/${post.slug}`;
    const ogImageSrc = resolveStructuredImageUrl(post.cover_image, post.slug, BASE_ORIGIN, true);

    applySeoHead({
      title: `${post.title} | RedStream™`,
      description: post.description || post.title,
      canonicalUrl: postUrl,
      ogType: 'article',
      ogImage: ogImageSrc,
      lang: postLang,
      dir: postLang === 'ar' ? 'rtl' : 'ltr',
      robots: 'index, follow',
      hreflangs: [{ lang: postLang, href: postUrl }],
      schemaGraph: buildBlogPostSchema(post, BASE_ORIGIN),
    });
  }, [post, coverImage, lang]);

  const tableOfContents = useMemo(() => {
    if (!post.content) return [];
    const headerRegex = /^(#{2,3})\s+(.*)$/gm;
    const toc: { level: number; text: string; id: string }[] = [];
    let match: RegExpExecArray | null;
    while ((match = headerRegex.exec(post.content)) !== null) {
      const level = match[1].length;
      const text = match[2].trim();
      const id = text
        .toLowerCase()
        .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
        .replace(/(^-|-$)/g, '');
      toc.push({ level, text, id });
    }
    return toc;
  }, [post.content]);

  const generateId = (children: React.ReactNode) => {
    const text = React.Children.toArray(children).join('').replace(/<[^>]+>/g, '');
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const handleShare = () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({ title: post.title, url }).catch(() => {});
      return;
    }
    navigator.clipboard.writeText(url).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  const otherArticles = relatedPosts.filter(p => p.slug !== post.slug).slice(0, 3);

  return (
    <div className="min-h-screen bg-[#060608] text-white py-10 sm:py-14 px-4 sm:px-6" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="max-w-7xl mx-auto">
        {/* Back Breadcrumb */}
        <div className="flex items-center justify-between gap-4 mb-8">
          <Link
            to={`/${lang}/blog`}
            className="inline-flex items-center gap-2 text-zinc-400 hover:text-white group transition-colors text-xs sm:text-sm font-semibold"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-0.5 rtl:rotate-180 transition-transform" />
            <span>{t.backToBlog}</span>
          </Link>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-zinc-200 transition-colors cursor-pointer"
          >
            {copiedLink ? <Check size={14} className="text-emerald-400" /> : <Share2 size={14} />}
            <span>{copiedLink ? 'Link Copied' : 'Share Guide'}</span>
          </button>
        </div>

        {/* Article Header */}
        <header className="max-w-4xl mb-8">
          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {post.tags.slice(0, 4).map(tag => (
                <span
                  key={tag}
                  className="bg-[#FF1E27]/15 border border-[#FF1E27]/30 text-[#FF4D54] text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-[1.12] tracking-tight mb-5">
            {post.title}
          </h1>

          {post.description && (
            <p className="text-base sm:text-lg text-zinc-400 leading-relaxed mb-6">{post.description}</p>
          )}

          <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-xs sm:text-sm text-zinc-400 pb-6 border-b border-white/[0.08]">
            <div className="flex items-center gap-2">
              <User size={15} className="text-[#FF1E27]" />
              <span className="font-semibold text-zinc-200">{post.author}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar size={15} className="text-[#FF1E27]" />
              <span>
                {t.publishedOn} {post.date}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={15} className="text-[#FF1E27]" />
              <span>
                {post.readingTime} {t.minutesRead}
              </span>
            </div>
          </div>
        </header>

        {/* Main Grid: Article Body + Sticky Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <article className="lg:col-span-8">
            {/* Editorial 16:9 Cover Artwork */}
            <div className="aspect-video rounded-2xl overflow-hidden bg-[#0e0e13] border border-white/[0.08] mb-8 shadow-2xl">
              <img
                src={coverImage}
                alt={post.title}
                onError={e => {
                  (e.currentTarget as HTMLImageElement).src = '/redstream_blog_cover.svg';
                }}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Clean Long-Form Markdown Body */}
            <div className="rounded-2xl bg-[#0b0b0f] border border-white/[0.07] p-6 sm:p-10">
              <div className="markdown-container max-w-[68ch]">
                <ReactMarkdown
                  components={{
                    h1: ({ node: _node, ...props }) => <h2 {...props} />,
                    h2: ({ node: _node, children, ...props }) => (
                      <h2 id={generateId(children)} style={{ scrollMarginTop: '96px' }} {...props}>
                        {children}
                      </h2>
                    ),
                    h3: ({ node: _node, children, ...props }) => (
                      <h3 id={generateId(children)} style={{ scrollMarginTop: '96px' }} {...props}>
                        {children}
                      </h3>
                    ),
                    a: ({ node: _node, href, children, ...props }) => {
                      if (href && href.startsWith('/')) {
                        const normalizedHref = href.startsWith('/blog/') ? `/${lang}${href}` : href;
                        return (
                          <Link to={normalizedHref} className="text-[#FF4D54] hover:text-white underline">
                            {children}
                          </Link>
                        );
                      }
                      return (
                        <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
                          {children}
                        </a>
                      );
                    },
                  }}
                >
                  {post.content || ''}
                </ReactMarkdown>
              </div>
            </div>
          </article>

          {/* Sticky Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-6">
              {tableOfContents.length > 0 && (
                <div className="bg-[#0e0e13] border border-white/[0.08] rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/[0.08]">
                    <List size={17} className="text-[#FF1E27]" />
                    <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">
                      {lang === 'fr' ? 'Sommaire' : lang === 'ar' ? 'فهرس المحتويات' : 'Table of Contents'}
                    </h4>
                  </div>
                  <nav className="flex flex-col gap-2.5 max-h-[38vh] overflow-y-auto pe-1">
                    {tableOfContents.map((item, idx) => (
                      <a
                        key={idx}
                        href={`#${item.id}`}
                        onClick={e => {
                          e.preventDefault();
                          document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className={`text-xs sm:text-sm text-zinc-400 hover:text-[#FF4D54] transition-colors leading-snug ${
                          item.level === 3 ? 'ps-4 opacity-80' : 'font-semibold text-zinc-300'
                        }`}
                      >
                        {item.text}
                      </a>
                    ))}
                  </nav>
                </div>
              )}

              {/* Quick Packs Conversion Card (shows clear 12m/6m/1m packs right beside article) */}
              <div className="bg-gradient-to-b from-[#17090d] to-[#0e0e13] border border-[#FF1E27]/35 rounded-2xl p-6 space-y-4 shadow-xl">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#FF4D54]">
                  <Sparkles size={14} />
                  <span>
                    {lang === 'fr' ? 'Packs Streaming 4K' : lang === 'ar' ? 'باقات 4K الفورية' : '4K Streaming Packs'}
                  </span>
                </div>
                <h4 className="text-lg font-black text-white leading-snug">
                  {lang === 'fr'
                    ? '60 000+ Films, Séries VOD & 20 000+ Chaînes'
                    : lang === 'ar'
                    ? '+60,000 فيلم ومسلسل و+20,000 قناة 4K'
                    : '60,000+ Movies, Series & 20,000+ Live Channels'}
                </h4>
                <div className="space-y-2">
                  {[
                    {
                      id: '12months' as const,
                      label: lang === 'fr' ? '12 Mois VIP' : lang === 'ar' ? '12 شهراً VIP' : '12 Months VIP',
                      sub: lang === 'fr' ? '4,08€/mois • -66%' : '€4.08/mo • -66%',
                      price: '€49',
                      best: true,
                    },
                    {
                      id: '6months' as const,
                      label: lang === 'fr' ? '6 Mois' : lang === 'ar' ? '6 أشهر' : '6 Months',
                      sub: lang === 'fr' ? '6,50€/mois • -46%' : '€6.50/mo • -46%',
                      price: '€39',
                      best: false,
                    },
                    {
                      id: '1month' as const,
                      label: lang === 'fr' ? '1 Mois' : lang === 'ar' ? 'شهر واحد' : '1 Month',
                      sub: lang === 'fr' ? 'Sans engagement' : 'Flexible',
                      price: '€12',
                      best: false,
                    },
                  ].map(pack => (
                    <button
                      key={pack.id}
                      type="button"
                      onClick={() => openCheckout({ planId: pack.id, contextNote: `Guide: ${post.title}` })}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-start transition-all cursor-pointer tabular-nums ${
                        pack.best
                          ? 'bg-[#FF1E27]/20 hover:bg-[#FF1E27]/30 border-[#FF1E27] text-white'
                          : 'bg-white/[0.04] hover:bg-white/[0.09] border-white/10 text-zinc-200'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-extrabold">{pack.label}</div>
                        <div className="text-[11px] text-zinc-400">{pack.sub}</div>
                      </div>
                      <span className="text-sm font-black text-white">{pack.price} →</span>
                    </button>
                  ))}
                </div>
                <Link
                  to={`${lang === 'en' ? '/' : `/${lang}/home`}#pricing`}
                  className="w-full py-3 px-4 rounded-xl bg-[#FF1E27] hover:bg-[#e0151e] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-[#FF1E27]/25 flex items-center justify-center gap-1.5"
                >
                  <span>
                    {lang === 'fr'
                      ? 'Voir tous les Packs & Paiement'
                      : lang === 'ar'
                      ? 'عرض الباقات وإتمام الدفع'
                      : 'View All Packs & Pay'}
                  </span>
                </Link>
              </div>

              {/* Device Support Card */}
              <div className="bg-[#0e0e13] border border-white/[0.08] rounded-2xl p-6 space-y-3">
                <h4 className="text-xs font-extrabold text-white uppercase tracking-wider pb-2 border-b border-white/[0.08]">
                  Supported Apps &amp; Screens
                </h4>
                <ul className="space-y-2.5 text-xs text-zinc-400">
                  {[
                    'Samsung Tizen & LG webOS TVs',
                    'Amazon Fire TV Stick 4K & Cube',
                    'TiviMate, IBO Player & Smarters Pro',
                    'Apple TV 4K, iOS, macOS & Windows',
                  ].map(item => (
                    <li key={item} className="flex items-center gap-2">
                      <ChevronRight size={13} className="text-[#FF1E27] shrink-0 rtl:rotate-180" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Quality Guarantees */}
              <div className="bg-[#0e0e13] border border-white/[0.08] rounded-2xl p-6 space-y-3">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-white">99.9% Uptime SLA</div>
                    <p className="text-[11px] text-zinc-400">Load-balanced European &amp; global nodes.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Zap className="w-4 h-4 text-[#FF1E27] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-white">5–10 Min Activation</div>
                    <p className="text-[11px] text-zinc-400">Ping us on WhatsApp for instant onboarding.</p>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Related Guides Section */}
        {otherArticles.length > 0 && (
          <section className="mt-16 pt-12 border-t border-white/[0.08]">
            <h2 className="text-2xl font-black text-white mb-6">Related Setup Guides</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {otherArticles.map(item => (
                <Link
                  key={item.slug}
                  to={`/${lang}/blog/${item.slug}`}
                  className="group rounded-2xl overflow-hidden bg-[#0e0e13] border border-white/[0.08] hover:border-[#FF1E27]/50 transition-all"
                >
                  <div className="aspect-video bg-[#09090d] overflow-hidden border-b border-white/[0.06]">
                    <img
                      src={resolvePostCover(item)}
                      alt={item.title}
                      loading="lazy"
                      onError={e => {
                        (e.currentTarget as HTMLImageElement).src = '/redstream_blog_cover.svg';
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="text-sm font-bold text-white group-hover:text-[#FF4D54] transition-colors line-clamp-2 mb-1.5">
                      {item.title}
                    </h3>
                    <span className="text-[11px] text-zinc-400">
                      {item.readingTime} {t.minutesRead}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

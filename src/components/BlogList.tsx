import { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BlogPost, Language, TranslationDictionary } from '../types';
import { Search, Clock, ArrowRight, Sparkles, BookOpen, Calendar } from 'lucide-react';
import { useCheckout } from '../context/CheckoutContext';

interface BlogListProps {
  posts: BlogPost[];
  lang: Language;
  t: TranslationDictionary;
  onNavigate?: (view: 'home' | 'blog' | 'post', slug?: string) => void;
}

export function resolvePostCover(post: BlogPost): string {
  if (post.cover_image) {
    return post.cover_image
      .replace('/ultimate_streaming_setup_guide.svg', '/ultimate_iptv_setup_guide.svg')
      .replace('/samsung_streaming_guide.svg', '/samsung_iptv_guide.svg')
      .replace('/1000148211-iptv-france.webp', '/1000148211-streaming-france.webp');
  }
  if (post.slug.includes('samsung')) return '/samsung_iptv_guide.svg';
  if (post.slug.includes('setup') || post.slug.includes('tivimate') || post.slug.includes('firestick')) {
    return '/ultimate_iptv_setup_guide.svg';
  }
  if (post.slug.includes('future')) return '/future_streaming_trends_2026.svg';
  return '/redstream_blog_cover.svg';
}

export default function BlogList({ posts, lang, t }: BlogListProps) {
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('s') || '');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const { openCheckout } = useCheckout();

  const allTags = useMemo(() => {
    const tagsSet = new Set<string>();
    posts.forEach(post => {
      post.tags?.forEach(tag => {
        if (tag) tagsSet.add(tag);
      });
    });
    return Array.from(tagsSet).slice(0, 10);
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter(post => {
      const matchesSearch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.description.toLowerCase().includes(q) ||
        post.content.toLowerCase().includes(q);

      const matchesTag = !selectedTag || (post.tags && post.tags.includes(selectedTag));
      return matchesSearch && matchesTag;
    });
  }, [posts, searchQuery, selectedTag]);

  const featuredPost = filteredPosts[0];
  const gridPosts = filteredPosts.slice(1);

  return (
    <div className="min-h-screen bg-[#060608] text-white py-12 sm:py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        {/* Editorial Hub Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF1E27]/10 border border-[#FF1E27]/25 text-[#FF4D54] text-xs font-bold uppercase tracking-wider mb-3">
              <BookOpen className="w-3.5 h-3.5" />
              <span>RedStream Editorial &amp; Setup Guides</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white mb-3">
              {t.blogTitle}
            </h1>
            <p className="text-zinc-400 text-base sm:text-lg leading-relaxed">{t.blogSubtitle}</p>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-80 shrink-0">
            <span className="absolute inset-y-0 start-0 ps-3.5 flex items-center pointer-events-none text-zinc-500">
              <Search size={17} />
            </span>
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full ps-10 pe-4 py-3 bg-[#0e0e13] border border-white/10 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FF1E27] transition-colors"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-10">
            <button
              type="button"
              onClick={() => setSelectedTag(null)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                selectedTag === null
                  ? 'bg-white text-black'
                  : 'bg-[#0e0e13] text-zinc-300 border border-white/[0.08] hover:border-white/25'
              }`}
            >
              {t.allTags}
            </button>
            {allTags.map(tag => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  selectedTag === tag
                    ? 'bg-[#FF1E27] text-white'
                    : 'bg-[#0e0e13] text-zinc-300 border border-white/[0.08] hover:border-white/25'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        {/* Empty State */}
        {filteredPosts.length === 0 && (
          <div className="text-center py-20 bg-[#0e0e13] rounded-2xl border border-white/[0.08]">
            <p className="text-zinc-400 text-base font-medium mb-4">{t.noPosts}</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedTag(null);
              }}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Featured Spotlight Article (Apple TV+ Hero Card) */}
        {featuredPost && (
          <Link
            to={`/${lang}/blog/${featuredPost.slug}`}
            className="group grid grid-cols-1 lg:grid-cols-12 gap-0 rounded-3xl overflow-hidden bg-[#0e0e13] border border-white/[0.08] hover:border-[#FF1E27]/50 transition-all duration-300 mb-10 shadow-2xl"
          >
            <div className="lg:col-span-7 aspect-video bg-[#09090d] overflow-hidden relative">
              <img
                src={resolvePostCover(featuredPost)}
                alt={featuredPost.title}
                onError={e => {
                  (e.currentTarget as HTMLImageElement).src = '/redstream_blog_cover.svg';
                }}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
            </div>

            <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span className="px-3 py-1 rounded-full bg-[#FF1E27] text-white text-[10px] font-extrabold uppercase tracking-widest">
                    Featured Guide
                  </span>
                  {featuredPost.tags?.slice(0, 2).map(tag => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 rounded-md bg-white/[0.06] border border-white/[0.08] text-[11px] font-semibold text-zinc-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight group-hover:text-[#FF4D54] transition-colors mb-4">
                  {featuredPost.title}
                </h2>

                <p className="text-sm sm:text-base text-zinc-400 leading-relaxed line-clamp-3">
                  {featuredPost.description}
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-white/[0.08] flex items-center justify-between text-xs text-zinc-400">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5">
                    <Calendar size={13} className="text-[#FF1E27]" />
                    {featuredPost.date}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock size={13} className="text-[#FF1E27]" />
                    {featuredPost.readingTime} {t.minutesRead}
                  </span>
                </div>

                <span className="inline-flex items-center gap-1 font-bold text-white group-hover:text-[#FF4D54] transition-colors">
                  <span>{t.readMore}</span>
                  <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </div>
          </Link>
        )}

        {/* Editorial Grid Arts (16:9 Cards) */}
        {gridPosts.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
            {gridPosts.map(post => (
              <Link
                key={`${post.lang}-${post.slug}`}
                to={`/${lang}/blog/${post.slug}`}
                className="group rounded-2xl overflow-hidden bg-[#0e0e13] border border-white/[0.08] hover:border-[#FF1E27]/50 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-video bg-[#09090d] overflow-hidden relative border-b border-white/[0.06]">
                    <img
                      src={resolvePostCover(post)}
                      alt={post.title}
                      loading="lazy"
                      onError={e => {
                        (e.currentTarget as HTMLImageElement).src = '/redstream_blog_cover.svg';
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {post.tags && post.tags[0] && (
                      <span className="absolute top-3 start-3 px-2.5 py-0.5 rounded-md bg-black/75 backdrop-blur-md border border-white/10 text-[10px] font-bold uppercase tracking-wider text-white">
                        {post.tags[0]}
                      </span>
                    )}
                  </div>

                  <div className="p-5">
                    <h2 className="text-lg font-extrabold text-white leading-snug group-hover:text-[#FF4D54] transition-colors line-clamp-2 mb-2.5">
                      {post.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed line-clamp-2">
                      {post.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3.5 border-t border-white/[0.06] flex items-center justify-between text-xs text-zinc-400">
                  <span className="truncate max-w-[150px] text-zinc-300 font-medium">{post.author}</span>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="flex items-center gap-1 tabular-nums">
                      <Clock size={12} className="text-[#FF1E27]" />
                      {post.readingTime} {t.minutesRead}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Unified Conversion Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-[#14090c] via-[#101015] to-[#0e0e13] border border-[#FF1E27]/25 p-8 sm:p-12 text-center relative overflow-hidden">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#FF4D54] mb-3">
            <Sparkles className="w-4 h-4" />
            <span>Ready to Stream in 4K</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-black text-white mb-3 tracking-tight">
            Test RedStream Anti-Freeze 9.0 Today
          </h3>
          <p className="text-zinc-400 text-sm sm:text-base max-w-xl mx-auto mb-7">
            Unlock 20,000+ live channels and 60,000+ movies &amp; series on Smart TV, Firestick, or Apple TV with instant WhatsApp setup.
          </p>
          <button
            type="button"
            onClick={() => openCheckout({ planId: 'trial', contextNote: 'Blog Hub CTA' })}
            className="inline-flex items-center gap-2 bg-[#FF1E27] hover:bg-[#e0151e] active:scale-[0.98] text-white px-7 py-3.5 rounded-xl font-bold text-sm transition-all shadow-[0_8px_24px_rgba(255,30,39,0.3)] cursor-pointer"
          >
            <span>Start 24h Trial or View Plans</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

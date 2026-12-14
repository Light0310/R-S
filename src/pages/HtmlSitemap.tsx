import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { loadBlogPosts } from '../blog';
import { Language } from '../types';
import { apiUrl } from '../utils/api';
import { COUNTRIES_DATA } from '../data/geoCountries';
import { DEVICE_GUIDES } from '../data/deviceGuides';
import { LIVE_MATCHES } from '../data/liveMatches';
import { resolveStaticRouteSeo } from '../utils/schemaBuilder';
import { applySeoHead } from '../utils/seoHead';

const validLanguages: Language[] = ['en', 'ar', 'es', 'nl', 'fr', 'ru', 'de'];

interface SitemapPostItem {
  title: string;
  slug: string;
  lang?: string;
}

export default function HtmlSitemap() {
  const [dynamicPosts, setDynamicPosts] = useState<SitemapPostItem[]>([]);

  useEffect(() => {
    const seo = resolveStaticRouteSeo('/sitemap');
    if (seo) applySeoHead(seo);

    const fetchDynamicPosts = async () => {
      try {
        const endpoint = apiUrl('/api/seo/blog-posts?lang=all');
        const response = await fetch(endpoint, { credentials: 'include' });
        if (response.ok) {
          const data = await response.json();
          setDynamicPosts(data.posts || []);
        }
      } catch (err) {
        console.error('[HtmlSitemap] Error loading dynamic posts:', err);
      }
    };
    fetchDynamicPosts();
  }, []);

  const allDeduplicatedPosts = useMemo(() => {
    const map = new Map<string, { title: string; slug: string; lang: string }>();
    for (const post of loadBlogPosts()) {
      const lang = post.lang || 'en';
      map.set(`${lang}:${post.slug}`, { title: post.title, slug: post.slug, lang });
    }
    for (const post of dynamicPosts) {
      const lang = post.lang || 'en';
      if (!map.has(`${lang}:${post.slug}`)) {
        map.set(`${lang}:${post.slug}`, { title: post.title, slug: post.slug, lang });
      }
    }
    return Array.from(map.values());
  }, [dynamicPosts]);

  return (
    <div className="min-h-screen bg-[#060608] text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-4xl font-black mb-8 text-white">HTML Sitemap</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div>
            <h2 className="text-2xl font-bold mb-4 text-[#FF1E27] border-b border-white/10 pb-2">Main Pages</h2>
            <ul className="space-y-2 text-zinc-300 text-sm">
              {validLanguages.map(lang => (
                <li key={lang}>
                  <Link to={lang === 'en' ? '/' : `/${lang}/home`} className="hover:text-white transition-colors">
                    Home ({lang.toUpperCase()})
                  </Link>
                </li>
              ))}
              {validLanguages.map(lang => (
                <li key={`blog-${lang}`}>
                  <Link to={`/${lang}/blog`} className="hover:text-white transition-colors">
                    Blog Index ({lang.toUpperCase()})
                  </Link>
                </li>
              ))}
            </ul>

            <h2 className="text-2xl font-bold mt-8 mb-4 text-[#FF1E27] border-b border-white/10 pb-2">
              Device Setup Guides
            </h2>
            <ul className="space-y-2 text-zinc-300 text-sm">
              {Object.values(DEVICE_GUIDES).map(device => (
                <li key={device.slug}>
                  <Link to={`/devices/${device.slug}`} className="hover:text-white transition-colors">
                    {device.name}
                  </Link>
                </li>
              ))}
            </ul>

            <h2 className="text-2xl font-bold mt-8 mb-4 text-[#FF1E27] border-b border-white/10 pb-2">
              Country Portals ({Object.keys(COUNTRIES_DATA).length})
            </h2>
            <ul className="space-y-2 text-zinc-300 text-sm">
              {Object.values(COUNTRIES_DATA).map(country => (
                <li key={country.slug}>
                  <Link to={`/iptv-${country.slug}`} className="hover:text-white transition-colors">
                    {country.flag} IPTV {country.name} 4K
                  </Link>
                </li>
              ))}
            </ul>

            <h2 className="text-2xl font-bold mt-8 mb-4 text-[#FF1E27] border-b border-white/10 pb-2">
              Live Sports &amp; Match Broadcasts
            </h2>
            <ul className="space-y-2 text-zinc-300 text-sm">
              <li>
                <Link to="/matches" className="hover:text-white transition-colors font-bold text-white">
                  Live Sports Match Schedule Hub
                </Link>
              </li>
              {LIVE_MATCHES.map(match => (
                <li key={match.slug}>
                  <Link to={`/matches/${match.slug}`} className="hover:text-white transition-colors">
                    {match.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-4 text-[#FF1E27] border-b border-white/10 pb-2">
              Blog Articles ({allDeduplicatedPosts.length})
            </h2>
            <ul className="space-y-2 text-zinc-300 text-sm">
              {allDeduplicatedPosts.map(post => (
                <li key={`${post.lang}-${post.slug}`}>
                  <Link to={`/${post.lang}/blog/${post.slug}`} className="hover:text-white transition-colors">
                    <span className="text-[10px] font-mono uppercase text-zinc-500 me-2">[{post.lang}]</span>
                    {post.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { loadBlogPosts } from '../blog';
import { Language } from '../types';
import { apiUrl } from '../utils/api';

const validLanguages: Language[] = ['en', 'ar', 'es', 'nl', 'fr', 'ru', 'de'];

export default function HtmlSitemap() {
  const [dynamicPosts, setDynamicPosts] = useState<any[]>([]);

  useEffect(() => {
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

  const staticPosts = loadBlogPosts();

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-black mb-8 text-white">HTML Sitemap</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Main Pages */}
          <div>
            <h2 className="text-2xl font-bold mb-4 text-[#FF1E27] border-b border-white/10 pb-2">Main Pages</h2>
            <ul className="space-y-2 text-gray-300">
              {validLanguages.map((lang) => (
                <li key={lang}>
                  <Link to={lang === 'en' ? '/' : `/${lang}`} className="hover:text-white transition-colors">
                    Home ({lang.toUpperCase()})
                  </Link>
                </li>
              ))}
              {validLanguages.map((lang) => (
                <li key={`blog-${lang}`}>
                  <Link to={`/${lang}/blog`} className="hover:text-white transition-colors">
                    Blog Index ({lang.toUpperCase()})
                  </Link>
                </li>
              ))}
            </ul>

            <h2 className="text-2xl font-bold mt-8 mb-4 text-[#FF1E27] border-b border-white/10 pb-2">Country Portals</h2>
            <ul className="space-y-2 text-gray-300">
              <li><Link to="/iptv-france" className="hover:text-white transition-colors">🇫🇷 IPTV France 4K</Link></li>
              <li><Link to="/iptv-uk" className="hover:text-white transition-colors">🇬🇧 IPTV United Kingdom 4K</Link></li>
              <li><Link to="/iptv-belgique" className="hover:text-white transition-colors">🇧🇪 IPTV Belgique 4K</Link></li>
              <li><Link to="/iptv-suisse" className="hover:text-white transition-colors">🇨🇭 IPTV Suisse 4K</Link></li>
              <li><Link to="/iptv-espana" className="hover:text-white transition-colors">🇪🇸 IPTV España 4K</Link></li>
              <li><Link to="/iptv-germany" className="hover:text-white transition-colors">🇩🇪 IPTV Deutschland 4K</Link></li>
              <li><Link to="/iptv-netherlands" className="hover:text-white transition-colors">🇳🇱 IPTV Nederland 4K</Link></li>
            </ul>

            <h2 className="text-2xl font-bold mt-8 mb-4 text-[#FF1E27] border-b border-white/10 pb-2">Live Sports & Match Broadcasts (4K)</h2>
            <ul className="space-y-2 text-gray-300">
              <li><Link to="/matches" className="hover:text-white transition-colors font-bold text-white">⭐ Live Sports Match Schedule Hub</Link></li>
              <li><Link to="/matches/el-clasico-real-madrid-vs-barcelona" className="hover:text-white transition-colors">⚽ Real Madrid vs FC Barcelona (El Clásico) 4K Stream</Link></li>
              <li><Link to="/matches/psg-vs-marseille-le-classique" className="hover:text-white transition-colors">⚽ PSG vs Marseille (Le Classique) Direct 4K</Link></li>
              <li><Link to="/matches/arsenal-vs-man-city-premier-league" className="hover:text-white transition-colors">⚽ Arsenal vs Manchester City 4K Stream</Link></li>
              <li><Link to="/matches/champions-league-live-streaming-4k" className="hover:text-white transition-colors">⭐ UEFA Champions League 4K Live Feeds</Link></li>
              <li><Link to="/matches/ufc-mega-championship-live-stream" className="hover:text-white transition-colors">🥊 UFC PPV Championship Main Card 4K</Link></li>
              <li><Link to="/matches/liverpool-vs-chelsea-stream" className="hover:text-white transition-colors">⚽ Liverpool vs Chelsea Super Sunday 4K</Link></li>
            </ul>
          </div>

          {/* Blog Posts */}
          <div>
            <h2 className="text-2xl font-bold mb-4 text-[#FF1E27] border-b border-white/10 pb-2">Blog Posts</h2>
            <ul className="space-y-2 text-gray-300">
              {staticPosts.map((post) => (
                <li key={`${post.lang}-${post.slug}`}>
                  <Link to={`/${post.lang}/blog/${post.slug}`} className="hover:text-white transition-colors">
                    {post.title}
                  </Link>
                </li>
              ))}
              {dynamicPosts.map((post) => (
                <li key={`dyn-${post.slug}`}>
                  <Link to={`/en/blog/${post.slug}`} className="hover:text-white transition-colors">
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

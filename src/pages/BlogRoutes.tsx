/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { BlogPost, Language } from '../types';
import { loadBlogPosts } from '../blog';
import { translations } from '../translations';
import { apiUrl } from '../utils/api';
import BlogList from '../components/BlogList';
import BlogPostComponent from '../components/BlogPost';

const validLanguages: Language[] = ['en', 'ar', 'es', 'nl', 'fr', 'ru', 'de'];

interface ApiBlogPostRecord {
  slug: string;
  lang?: string;
  title: string;
  date?: string;
  created_at?: string;
  author?: string;
  tags?: string[];
  description?: string;
  content?: string;
  cover_image?: string;
}

function mapApiPost(dp: ApiBlogPostRecord, fallbackLang: Language): BlogPost {
  const content = dp.content || '';
  return {
    slug: dp.slug,
    lang: (validLanguages.includes(dp.lang as Language) ? dp.lang : fallbackLang) as Language,
    title: dp.title,
    date:
      dp.date ||
      (dp.created_at ? new Date(dp.created_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]),
    author: dp.author || 'RedStream Engineering Team',
    tags: Array.isArray(dp.tags) ? dp.tags : [],
    description: dp.description || '',
    content,
    cover_image: dp.cover_image,
    readingTime: Math.max(1, Math.ceil(content.trim().split(/\s+/).length / 200)),
  };
}

let globalDynamicPostsCache: Record<string, ApiBlogPostRecord[]> = {};
let globalDynamicPostsPromise: Record<string, Promise<ApiBlogPostRecord[]>> = {};

export const prefetchDynamicPosts = (lang: Language = 'en', forceRefresh = false) => {
  if (!forceRefresh && globalDynamicPostsPromise[lang]) {
    return globalDynamicPostsPromise[lang];
  }

  const endpoint = apiUrl(`/api/seo/blog-posts?lang=${encodeURIComponent(lang)}`);
  const req = fetch(endpoint, { credentials: 'include' })
    .then(r => {
      if (!r.ok) throw new Error('Network response was not ok');
      return r.json();
    })
    .then((data: { posts?: ApiBlogPostRecord[] }) => {
      const list = data.posts || [];
      globalDynamicPostsCache[lang] = list;
      return list;
    })
    .catch(err => {
      console.error('[Prefetch] Error loading dynamic posts:', err);
      delete globalDynamicPostsPromise[lang];
      return [];
    });

  globalDynamicPostsPromise[lang] = req;
  return req;
};

export function BlogListRoute() {
  const { lang } = useParams<{ lang: string }>();
  const currentLang = (validLanguages.includes(lang as Language) ? lang : 'en') as Language;
  const t = useMemo(() => translations[currentLang], [currentLang]);
  const navigate = useNavigate();
  const [dynamicPosts, setDynamicPosts] = useState<ApiBlogPostRecord[]>(
    () => globalDynamicPostsCache[currentLang] || []
  );

  useEffect(() => {
    prefetchDynamicPosts(currentLang, true).then(posts => {
      setDynamicPosts(posts);
    });
  }, [currentLang]);

  const combinedPosts = useMemo(() => {
    const rawStaticPosts = loadBlogPosts().filter(post => post.lang === currentLang);
    const convertedDynamic = dynamicPosts.map(dp => mapApiPost(dp, currentLang));
    const dynamicSlugs = new Set(convertedDynamic.map(p => p.slug));
    const remainingStatic = rawStaticPosts.filter(p => !dynamicSlugs.has(p.slug));

    return [...convertedDynamic, ...remainingStatic].sort(
      (a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
    );
  }, [currentLang, dynamicPosts]);

  const onNavigate = (view: string, slug?: string) => {
    if (view === 'post' && slug) {
      navigate(`/${currentLang}/blog/${slug}`);
    } else {
      navigate(`/${currentLang}/${view}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return <BlogList posts={combinedPosts} lang={currentLang} t={t} onNavigate={onNavigate} />;
}

export function BlogPostRoute() {
  const { lang, slug } = useParams<{ lang: string; slug: string }>();
  const currentLang = (validLanguages.includes(lang as Language) ? lang : 'en') as Language;
  const t = useMemo(() => translations[currentLang], [currentLang]);
  const navigate = useNavigate();
  const [dynamicPost, setDynamicPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  const staticPostsForLang = useMemo(
    () => loadBlogPosts().filter(p => p.lang === currentLang),
    [currentLang]
  );

  useEffect(() => {
    let active = true;
    const fetchSingleDynamicPost = async () => {
      setLoading(true);
      setDynamicPost(null);
      try {
        const endpoint = apiUrl(`/api/seo/blog-posts/${encodeURIComponent(slug || '')}?lang=${encodeURIComponent(currentLang)}`);
        const response = await fetch(endpoint, { credentials: 'include' });
        if (response.ok && active) {
          const data = (await response.json()) as { success?: boolean; post?: ApiBlogPostRecord };
          if (data.success && data.post) {
            setDynamicPost(mapApiPost(data.post, currentLang));
          }
        }
      } catch (err) {
        console.error('[BlogPost] Error fetching dynamic post:', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchSingleDynamicPost();
    return () => {
      active = false;
    };
  }, [slug, currentLang]);

  const activePost = useMemo(() => {
    const staticPost = staticPostsForLang.find(p => p.slug === slug);
    if (dynamicPost && (dynamicPost.lang === currentLang || !staticPost)) {
      return dynamicPost;
    }
    return staticPost || dynamicPost;
  }, [slug, currentLang, dynamicPost, staticPostsForLang]);

  if (loading && !staticPostsForLang.some(p => p.slug === slug)) {
    return (
      <div className="min-h-screen bg-[#060608] flex items-center justify-center text-white">
        <Loader2 className="w-8 h-8 text-[#FF1E27] animate-spin" />
      </div>
    );
  }

  if (currentLang === 'en' && slug === 'iptv-buffering-fix-free') {
    return <Navigate to="/en/blog/how-to-fix-iptv-buffering-freezing-in-2026" replace />;
  }

  if (!activePost) {
    return <Navigate to={`/${currentLang}/blog`} replace />;
  }

  if (activePost.lang !== currentLang) {
    return <Navigate to={`/${activePost.lang}/blog/${activePost.slug}`} replace />;
  }

  return (
    <BlogPostComponent
      post={activePost}
      relatedPosts={staticPostsForLang}
      lang={currentLang}
      t={t}
      onBack={() => navigate(`/${currentLang}/blog`)}
    />
  );
}

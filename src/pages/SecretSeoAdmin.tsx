import React, { useState, useEffect, useRef } from 'react';
import { apiUrl } from '../utils/api';
import { Language } from '../types';
import { 
  Play, 
  Loader2, 
  CheckCircle, 
  AlertCircle, 
  Lock, 
  Database, 
  Search, 
  ExternalLink, 
  Clock, 
  RefreshCw, 
  ChevronRight, 
  Globe, 
  TrendingUp, 
  LogOut,
  ListFilter,
  FileText,
  Sparkles,
  Edit,
  Trash2,
  X,
  Save,
  ImagePlus,
  Eye,
  PlusCircle,
  Zap
} from 'lucide-react';

interface LinkTarget {
  id: string | number;
  url: string;
  title: string | null;
  snippet: string | null;
  created_at: string;
  source_query: string | null;
  lang?: Language;
  related_questions?: string[];
}

interface SearchQuery {
  id: string | number;
  query_string: string;
  lang?: Language;
  pillar?: string;
  status: string;
  created_at: string;
  last_error?: string;
}

interface BacklinkOpportunity {
  id: string;
  url: string;
  domain: string;
  title: string;
  snippet: string;
  dork_query: string;
  category: string;
  status: 'new' | 'contacted' | 'placed' | 'ignored';
  created_at: string;
}

const ADMIN_DORK_PRESETS = [
  { key: 'listicles', label: 'Tech Listicles' },
  { key: 'forums', label: 'Reddit & Forums' },
  { key: 'comparisons', label: 'Cord-Cutting Guides' },
  { key: 'french_hubs', label: 'FR Forums & Guides' },
  { key: 'guest_resources', label: 'Guest Post Pages' },
] as const;

export default function SecretSeoAdmin() {
  const [adminToken, setAdminToken] = useState(() => {
    return localStorage.getItem('redstream_admin_token') || '';
  });
  const [isTokenSaved, setIsTokenSaved] = useState(() => {
    return !!localStorage.getItem('redstream_admin_token');
  });

  // Action / Execution States
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [lastGeneratedSlug, setLastGeneratedSlug] = useState<string | null>(null);
  const [lastGeneratedLang, setLastGeneratedLang] = useState<Language>('en');
  const [lastGeneratedStatus, setLastGeneratedStatus] = useState<'published' | 'draft'>('published');

  // Data Loading States
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState('');
  const [links, setLinks] = useState<LinkTarget[]>([]);
  const [queries, setQueries] = useState<SearchQuery[]>([]);
  const [backlinks, setBacklinks] = useState<BacklinkOpportunity[]>([]);
  const [blogPosts, setBlogPosts] = useState<any[]>([]);
  const [generationLoading, setGenerationLoading] = useState(false);

  // Google Dorks Scanner States
  const [customDork, setCustomDork] = useState('');
  const [dorkLoading, setDorkLoading] = useState(false);

  // Custom AI Topic, Language & Status Controls
  const [customTopic, setCustomTopic] = useState('');
  const [selectedLang, setSelectedLang] = useState<Language>('en');
  const [selectedStatus, setSelectedStatus] = useState<'published' | 'draft'>('published');

  // Add Query State
  const [newQuery, setNewQuery] = useState('');
  const [newQueryLang, setNewQueryLang] = useState<Language>('en');
  const [addQueryLoading, setAddQueryLoading] = useState(false);

  // Tab control
  const [activeTab, setActiveTab] = useState<'articles' | 'queries' | 'links' | 'backlinks'>('articles');
  const [queryFilter, setQueryFilter] = useState<string>('all');
  const [blogSearch, setBlogSearch] = useState('');
  const [blogLangFilter, setBlogLangFilter] = useState<'all' | Language>('all');
  const [blogStatusFilter, setBlogStatusFilter] = useState<'all' | 'published' | 'draft'>('all');

  // Edit/Delete Article States
  const [editingPost, setEditingPost] = useState<any>(null);
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');
  const [previewMode, setPreviewMode] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const adminLanguages: { code: Language; label: string }[] = [
    { code: 'en', label: 'EN — English' },
    { code: 'fr', label: 'FR — Français' },
    { code: 'ar', label: 'AR — العربية' },
    { code: 'es', label: 'ES — Español' },
    { code: 'de', label: 'DE — Deutsch' },
    { code: 'nl', label: 'NL — Nederlands' },
    { code: 'ru', label: 'RU — Русский' },
  ];

  const topicSuggestionsByLang: Record<Language, string[]> = {
    en: [
      'How to Fix IPTV Buffering & Freezing in 2026',
      'TiviMate Premium Setup and Optimization Guide',
      'Best Streaming Devices for 4K Live Sports (2026)',
      'Complete Setup Guide for Samsung Smart TV & LG webOS',
    ],
    fr: [
      'Comment configurer IPTV Smarters Pro sur Samsung Smart TV 2026',
      'Meilleurs réglages TiviMate anti-coupure sur Firestick 4K Max',
      'Regarder la Ligue des Champions en 4K HDR sans mise en mémoire tampon',
    ],
    ar: [
      'أفضل إعدادات تشغيل 4K بدون تقطيع على شاشات سامسونج و LG',
      'شرح ضبط تطبيق TiviMate و IBO Player على أجهزة Android TV',
      'مقارنة أفضل أجهزة البث 4K لمشاهدة المباريات المباشرة 2026',
    ],
    es: [
      'Cómo configurar TiviMate e IPTV Smarters en Smart TV Samsung y LG',
      'Solucionar cortes y buffering en Firestick 4K durante fútbol en directo',
    ],
    de: [
      'TiviMate & IBO Player optimal auf Fire TV Stick 4K Max einrichten (2026)',
      '4K Live-Sport ohne Ruckeln auf Samsung Tizen und LG webOS',
    ],
    nl: [
      'TiviMate en IBO Player instellen op Smart TV voor 4K live sport (2026)',
      'Buffering oplossen op Firestick 4K en Android TV',
    ],
    ru: [
      'Настройка TiviMate и IPTV Smarters Pro на Samsung Smart TV в 2026 году',
      'Как убрать буферизацию при просмотре 4K спорта на Firestick 4K',
    ],
  };

  const topicSuggestions = topicSuggestionsByLang[selectedLang] || topicSuggestionsByLang.en;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingPost) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const defaultAlt = file.name.split('.')[0].replace(/[-_]/g, ' ');
      const seoAltText = window.prompt("Enter SEO Alt Text for this image (Important for Google indexing):", defaultAlt);
      
      if (seoAltText === null) {
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
      
      const imageMarkdown = `\n![${seoAltText || defaultAlt}](${base64String})\n`;

      const textarea = textareaRef.current;
      if (textarea) {
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const currentContent = editingPost.content || '';
        const newContent = currentContent.substring(0, start) + imageMarkdown + currentContent.substring(end);
        setEditingPost({ ...editingPost, content: newContent });
        
        setTimeout(() => {
          textarea.focus();
          textarea.selectionStart = start + imageMarkdown.length;
          textarea.selectionEnd = start + imageMarkdown.length;
        }, 0);
      } else {
        setEditingPost({ ...editingPost, content: (editingPost.content || '') + imageMarkdown });
      }
    };
    reader.readAsDataURL(file);
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingPost) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setEditingPost({ ...editingPost, cover_image: base64String });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleGenerateCover = async () => {
    if (!editingPost || !editingPost.title) {
      alert("Please provide a title first.");
      return;
    }
    const oldCover = editingPost.cover_image;
    setEditingPost({ ...editingPost, cover_image: 'generating' });
    try {
      const res = await fetch(apiUrl('/api/seo/generate-image'), { credentials: 'include',
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-token': adminToken },
        body: JSON.stringify({ title: editingPost.title })
      });
      const data = await res.json();
      if (data.success && data.image) {
        setEditingPost({ ...editingPost, cover_image: data.image });
      } else {
        alert(data.message || 'Failed to generate cover image');
        setEditingPost({ ...editingPost, cover_image: oldCover });
      }
    } catch (err) {
      console.error(err);
      alert('Error generating cover image');
      setEditingPost({ ...editingPost, cover_image: oldCover });
    }
  };

  // Fetch all SEO and blog records
  const fetchSeoData = async (tokenToUse = adminToken) => {
    setDataLoading(true);
    setDataError('');
    try {
      // 1. Fetch queries & link targets
      const resultsResponse = await fetch(apiUrl('/api/seo/results'), {
        credentials: 'include',
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': tokenToUse,
        },
      });

      if (resultsResponse.status === 403 || resultsResponse.status === 503) {
        const errBody = await resultsResponse.json().catch(() => ({}));
        localStorage.removeItem('redstream_admin_token');
        setIsTokenSaved(false);
        setStatus('error');
        setMessage(errBody.message || 'Invalid or expired Admin Secret Token. Please sign in again.');
        return;
      }

      if (resultsResponse.ok) {
        const data = await resultsResponse.json();
        setLinks(data.links || []);
        setQueries(data.queries || []);
        setBacklinks(data.backlinks || []);
      }

      // 2. Fetch all published + draft blog posts across all languages
      const blogResponse = await fetch(apiUrl('/api/seo/admin/posts?lang=all'), {
        credentials: 'include',
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': tokenToUse,
        },
      });

      if (blogResponse.ok) {
        const blogData = await blogResponse.json();
        setBlogPosts(blogData.posts || []);
      }
    } catch (err: any) {
      console.error('[Admin] Fetch error:', err);
      setDataError(err.message || 'Failed to fetch SEO results.');
    } finally {
      setDataLoading(false);
    }
  };

  // Automated Content Generator click handler
  const handleGenerateContent = async (
    overrideTopic?: string,
    overrideLang?: Language,
    overrideQueryId?: string | number
  ) => {
    const topicToUse = overrideTopic || customTopic;
    const langToUse = overrideLang || selectedLang;
    setGenerationLoading(true);
    setStatus('idle');
    setMessage('');
    setLastGeneratedSlug(null);

    try {
      const response = await fetch(apiUrl('/api/seo/generate-content'), {
        credentials: 'include',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': adminToken,
        },
        body: JSON.stringify({
          topic: topicToUse?.trim() || undefined,
          query: topicToUse?.trim() || undefined,
          lang: langToUse,
          status: selectedStatus,
          queryId: overrideQueryId ? String(overrideQueryId) : undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `Error ${response.status}: ${response.statusText}`);
      }

      setStatus('success');
      setMessage(data.message || 'AI Blog article generated successfully!');
      if (data.post?.slug) {
        setLastGeneratedSlug(data.post.slug);
        setLastGeneratedLang((data.post.lang as Language) || langToUse);
        setLastGeneratedStatus(data.post.status === 'draft' ? 'draft' : 'published');
      }
      setCustomTopic('');
      setActiveTab('articles');
      fetchSeoData();
    } catch (error: any) {
      setStatus('error');
      setMessage(error.message || 'An error occurred while generating content.');
    } finally {
      setGenerationLoading(false);
    }
  };

  // Update existing article
  const handleUpdatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;
    setLoading(true);
    setActionError('');
    try {
      const response = await fetch(apiUrl(`/api/seo/blog-posts/${editingPost.id || editingPost.slug}`), { credentials: 'include',
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': adminToken,
        },
        body: JSON.stringify(editingPost),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to update post');
      
      setBlogPosts(prev =>
        prev.map(p =>
          ((p.slug === editingPost.slug && (p.lang || 'en') === (editingPost.lang || 'en')) ||
            (editingPost.id && p.id === editingPost.id))
            ? (data.post || editingPost)
            : p
        )
      );
      setEditingPost(null);
      setStatus('success');
      setMessage(`Post "${editingPost.title}" updated successfully!`);
      fetchSeoData();
    } catch (err: any) {
      setActionError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 1-click Publish / Move to Draft toggle
  const handleTogglePublish = async (post: any) => {
    const nextStatus: 'published' | 'draft' = post.status === 'draft' ? 'published' : 'draft';
    setActionError('');
    try {
      const response = await fetch(apiUrl(`/api/seo/blog-posts/${post.id || post.slug}`), {
        credentials: 'include',
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': adminToken,
        },
        body: JSON.stringify({
          title: post.title,
          slug: post.slug,
          lang: post.lang || 'en',
          content: post.content,
          description: post.description || '',
          tags: Array.isArray(post.tags) ? post.tags : ['iptv'],
          status: nextStatus,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to update status');
      setStatus('success');
      setMessage(
        nextStatus === 'published'
          ? `Published "${post.title}" live!`
          : `Moved "${post.title}" back to Draft.`
      );
      fetchSeoData();
    } catch (err: any) {
      setStatus('error');
      setMessage(err.message || 'Failed to toggle publish status.');
    }
  };

  // Delete an article
  const handleDeletePost = async (idOrSlug: string | number) => {
    if (!window.confirm('Are you sure you want to permanently delete this blog post from disk and database?')) return;
    setDeletingPostId(String(idOrSlug));
    setActionError('');
    try {
      const response = await fetch(apiUrl(`/api/seo/blog-posts/${idOrSlug}`), { credentials: 'include',
        method: 'DELETE',
        headers: {
          'x-admin-token': adminToken,
        },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to delete post');
      
      setBlogPosts(prev => prev.filter(p => p.id !== idOrSlug && p.slug !== idOrSlug));
      setStatus('success');
      setMessage('Blog post deleted successfully.');
    } catch (err: any) {
      setActionError(err.message);
    } finally {
      setDeletingPostId(null);
    }
  };

  // Run SEO SerpApi search
  const handleRunSearch = async (queryId?: string | number) => {
    setLoading(true);
    setStatus('idle');
    setMessage('');

    try {
      const response = await fetch(apiUrl('/api/seo/run-search'), {
        credentials: 'include',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': adminToken,
        },
        body: JSON.stringify({ queryId: queryId ? String(queryId) : undefined }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `Error ${response.status}: ${response.statusText}`);
      }

      setStatus('success');
      setMessage(
        data.message ||
          `Search executed for "${data.query || ''}" (${data.resultsParsed || 0} competitors extracted).`
      );
      fetchSeoData();
    } catch (error: any) {
      setStatus('error');
      setMessage(error.message || 'An error occurred while executing the search.');
    } finally {
      setLoading(false);
    }
  };

  // Delete keyword from queue
  const handleDeleteQuery = async (queryId: string | number) => {
    try {
      const response = await fetch(apiUrl(`/api/seo/queries/${encodeURIComponent(String(queryId))}`), {
        credentials: 'include',
        method: 'DELETE',
        headers: {
          'x-admin-token': adminToken,
        },
      });
      if (response.ok) {
        setQueries(prev => prev.filter(q => String(q.id) !== String(queryId)));
      }
    } catch (err) {
      console.error('[Admin] Delete query error:', err);
    }
  };

  // Add query to queue
  const handleAddQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuery.trim()) return;

    setAddQueryLoading(true);
    setStatus('idle');
    setMessage('');

    try {
      const response = await fetch(apiUrl('/api/seo/add-query'), {
        credentials: 'include',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': adminToken,
        },
        body: JSON.stringify({ searchQuery: newQuery, lang: newQueryLang }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `Error ${response.status}: ${response.statusText}`);
      }

      setStatus('success');
      setMessage(data.message || 'Query added to queue successfully!');
      setNewQuery('');
      fetchSeoData();
    } catch (error: any) {
      setStatus('error');
      setMessage(error.message || 'An error occurred while adding the query.');
    } finally {
      setAddQueryLoading(false);
    }
  };

  // Google Dorks Backlink Scan
  const handleRunDorkScan = async (presetKey?: string, overrideDork?: string) => {
    setDorkLoading(true);
    setStatus('idle');
    setMessage('');
    try {
      const response = await fetch(apiUrl('/api/seo/dorks-scan'), {
        credentials: 'include',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': adminToken,
        },
        body: JSON.stringify({
          preset: presetKey,
          customDork: overrideDork?.trim() || undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Dork scan failed');
      setStatus('success');
      setMessage(data.message);
      fetchSeoData();
    } catch (err: any) {
      setStatus('error');
      setMessage(err.message || 'Failed to run Google Dork scan.');
    } finally {
      setDorkLoading(false);
    }
  };

  const handleUpdateBacklinkStatus = async (id: string, nextStatus: BacklinkOpportunity['status']) => {
    try {
      const res = await fetch(apiUrl(`/api/seo/backlinks/${encodeURIComponent(id)}`), {
        credentials: 'include',
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': adminToken,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setBacklinks(prev => prev.map(b => (b.id === id ? { ...b, status: nextStatus } : b)));
      }
    } catch (err) {
      console.error('[Admin] Backlink status error:', err);
    }
  };

  const handleDeleteBacklink = async (id: string) => {
    try {
      const res = await fetch(apiUrl(`/api/seo/backlinks/${encodeURIComponent(id)}`), {
        credentials: 'include',
        method: 'DELETE',
        headers: {
          'x-admin-token': adminToken,
        },
      });
      if (res.ok) {
        setBacklinks(prev => prev.filter(b => b.id !== id));
      }
    } catch (err) {
      console.error('[Admin] Delete backlink error:', err);
    }
  };

  // Auto-fetch data on load if token is available
  useEffect(() => {
    if (isTokenSaved && adminToken) {
      fetchSeoData(adminToken);
    }
  }, [isTokenSaved]);

  const handleSaveToken = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken.trim()) {
      setStatus('error');
      setMessage('Please enter a valid Admin Secret Token.');
      return;
    }
    localStorage.setItem('redstream_admin_token', adminToken);
    setIsTokenSaved(true);
    setStatus('success');
    setMessage('Admin token saved and authenticated.');
    fetchSeoData(adminToken);
  };

  const handleClearToken = () => {
    localStorage.removeItem('redstream_admin_token');
    setAdminToken('');
    setIsTokenSaved(false);
    setLinks([]);
    setQueries([]);
    setStatus('idle');
    setMessage('');
    setDataError('');
  };

  // Quick stats calculation
  const stats = React.useMemo(() => {
    const publishedArticles = blogPosts.filter(p => p.status !== 'draft').length;
    const draftArticles = blogPosts.filter(p => p.status === 'draft').length;
    const pendingQueries = queries.filter(q => q.status === 'pending' || q.status === 'researched').length;
    const totalLinks = links.length;
    return { publishedArticles, draftArticles, pendingQueries, totalLinks, totalArticles: blogPosts.length };
  }, [queries, links, blogPosts]);

  // Filtered queries based on status selector
  const filteredQueries = React.useMemo(() => {
    if (queryFilter === 'all') return queries;
    return queries.filter(q => q.status === queryFilter);
  }, [queries, queryFilter]);

  // Filtered blog posts
  const filteredBlogPosts = React.useMemo(() => {
    const s = blogSearch.trim().toLowerCase();
    return blogPosts.filter(p => {
      const postLang = (p.lang || 'en') as Language;
      const postStatus = p.status === 'draft' ? 'draft' : 'published';
      if (blogLangFilter !== 'all' && postLang !== blogLangFilter) return false;
      if (blogStatusFilter !== 'all' && postStatus !== blogStatusFilter) return false;
      if (!s) return true;
      return (
        (p.title || '').toLowerCase().includes(s) ||
        (p.slug || '').toLowerCase().includes(s) ||
        (p.description || '').toLowerCase().includes(s) ||
        postLang.includes(s)
      );
    });
  }, [blogPosts, blogSearch, blogLangFilter, blogStatusFilter]);

  return (
    <div className="min-h-screen bg-[#070707] text-white font-sans selection:bg-[#FF1E27] selection:text-white">
      {/* Header */}
      <header className="bg-[#0a0a0a] border-b border-white/5 py-4 px-4 sm:px-8 sticky top-0 z-30 backdrop-blur-md bg-opacity-95">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <svg className="w-8 h-8 filter drop-shadow(0 0 5px rgba(255,30,39,0.5))" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
              <g transform="translate(16, 16) scale(0.93)">
                <path d="M 120 140 L 340 140 A 75 75 0 0 1 415 215 A 75 75 0 0 1 340 290 L 280 290 L 400 380 L 330 380 L 225 300 L 150 380 L 105 380 L 205 300 L 245 250 L 340 250 A 35 35 0 0 0 375 215 A 35 35 0 0 0 340 180 L 160 180 Z" fill="#FF1E27" />
                <polygon points="120,200 200,245 120,290" fill="#FFFFFF" />
              </g>
            </svg>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight">
                RedStream <span className="text-[#FF1E27]">SEO & AI Content Studio</span>
              </h1>
              <p className="text-xs text-gray-500 font-medium flex items-center gap-2">
                Automated Programmatic SEO & Persistent Blog Publisher
                <span className="text-gray-700">|</span>
                <a href="/en/blog" target="_blank" className="text-gray-400 hover:text-white transition-colors flex items-center gap-1">
                  View Live Blog <ExternalLink size={11} />
                </a>
              </p>
            </div>
          </div>

          {isTokenSaved ? (
            <div className="flex items-center gap-3">
              <span className="text-xs bg-green-500/10 text-green-400 px-3 py-1 rounded-full font-semibold flex items-center gap-1.5 border border-green-500/20">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                Connected
              </span>
              <button
                onClick={() => fetchSeoData()}
                disabled={dataLoading}
                className="flex items-center gap-1.5 text-xs text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors cursor-pointer border border-white/10"
              >
                <RefreshCw size={13} className={dataLoading ? 'animate-spin' : ''} />
                Refresh
              </button>
              <button
                onClick={handleClearToken}
                className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut size={13} />
                Disconnect
              </button>
            </div>
          ) : (
            <span className="text-xs text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 px-3 py-1 rounded-full font-medium">
              Authentication Required
            </span>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto p-4 sm:p-8 space-y-8">
        
        {/* Step 1: Token Setup if not connected */}
        {!isTokenSaved ? (
          <div className="max-w-md mx-auto bg-[#0f0f0f] border border-white/5 rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl mt-12">
            <div className="flex justify-center">
              <div className="w-12 h-12 rounded-2xl bg-[#FF1E27]/10 flex items-center justify-center border border-[#FF1E27]/20">
                <Lock className="w-6 h-6 text-[#FF1E27]" />
              </div>
            </div>
            
            <div className="text-center space-y-2">
              <h2 className="text-xl font-bold tracking-tight">Admin Authentication</h2>
              <p className="text-xs text-gray-400 max-w-sm mx-auto">
                Enter your secret administrator token to unlock the SEO database controller and AI generation engine.
              </p>
            </div>

            <form onSubmit={handleSaveToken} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="admin-token" className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Admin Secret Token
                </label>
                <input
                  id="admin-token"
                  type="password"
                  value={adminToken}
                  onChange={(e) => setAdminToken(e.target.value)}
                  placeholder="Enter ADMIN_SECRET"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:border-[#FF1E27]/50 focus:ring-1 focus:ring-[#FF1E27]/30 outline-none text-sm transition-all placeholder-gray-600"
                />
                <p className="text-[10px] text-gray-500">
                  Matches the <code className="text-gray-400 font-mono bg-white/5 px-1 py-0.5 rounded">ADMIN_SECRET</code> server environment variable.
                </p>
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#FF1E27] hover:bg-[#e0141d] text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-[#FF1E27]/15 cursor-pointer"
              >
                Unlock Dashboard
              </button>
            </form>

            {status === 'error' && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl flex items-start gap-2 text-xs font-medium">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{message}</span>
              </div>
            )}
          </div>
        ) : (
          /* Full Dashboard view when connected */
          <div className="space-y-8">
            
            {/* Quick Stats Banner */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                type="button"
                onClick={() => { setActiveTab('articles'); setBlogStatusFilter('published'); }}
                className="text-left bg-[#0f0f0f] hover:border-[#FF1E27]/40 border border-white/5 rounded-2xl p-4 sm:p-5 flex items-center gap-4 transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-[#FF1E27]/10 flex items-center justify-center border border-[#FF1E27]/20 text-[#FF1E27]">
                  <FileText size={18} />
                </div>
                <div>
                  <div className="text-xs text-gray-500 font-bold uppercase tracking-wider">Published Live</div>
                  <div className="text-2xl font-black text-white tabular-nums">{stats.publishedArticles}</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => { setActiveTab('articles'); setBlogStatusFilter(stats.draftArticles > 0 ? 'draft' : 'all'); }}
                className={`text-left bg-[#0f0f0f] border rounded-2xl p-4 sm:p-5 flex items-center gap-4 transition-colors cursor-pointer ${
                  stats.draftArticles > 0 ? 'border-yellow-500/30 hover:border-yellow-400/50' : 'border-white/5 hover:border-white/15'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-yellow-500/10 flex items-center justify-center border border-yellow-500/20 text-yellow-400">
                  <Clock size={18} />
                </div>
                <div>
                  <div className="text-xs text-gray-500 font-bold uppercase tracking-wider">Drafts To Review</div>
                  <div className="text-2xl font-black text-white tabular-nums">{stats.draftArticles}</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('queries')}
                className="text-left bg-[#0f0f0f] hover:border-green-500/30 border border-white/5 rounded-2xl p-4 sm:p-5 flex items-center gap-4 transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center border border-green-500/20 text-green-400">
                  <Search size={18} />
                </div>
                <div>
                  <div className="text-xs text-gray-500 font-bold uppercase tracking-wider">Queued Keywords</div>
                  <div className="text-2xl font-black text-white tabular-nums">{stats.pendingQueries}</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('links')}
                className="text-left bg-[#0f0f0f] hover:border-blue-500/30 border border-white/5 rounded-2xl p-4 sm:p-5 flex items-center gap-4 transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20 text-blue-400">
                  <Database size={18} />
                </div>
                <div>
                  <div className="text-xs text-gray-500 font-bold uppercase tracking-wider">SERP Insights</div>
                  <div className="text-2xl font-black text-white tabular-nums">{stats.totalLinks}</div>
                </div>
              </button>
            </div>

            {/* AI Generator Hero Box */}
            <div className="bg-gradient-to-br from-[#120a0b] via-[#0f0f0f] to-[#0a1012] border border-[#FF1E27]/20 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#FF1E27] animate-pulse" />
                    <h2 className="text-lg font-black tracking-tight text-white uppercase">
                      AI Content Studio & Persistent Publisher
                    </h2>
                  </div>
                  <p className="text-xs text-gray-400 font-light max-w-2xl">
                    Generate in-depth, human-like SEO guides using Gemini AI. Every generated post is automatically saved as a permanent Markdown file on disk and synchronized to the database, ensuring zero data loss.
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => handleGenerateContent()}
                    disabled={generationLoading && !customTopic}
                    className="flex items-center gap-2 px-6 py-4 bg-gradient-to-r from-[#FF1E27] to-[#D01018] hover:from-[#e0141d] hover:to-[#B00D13] text-white rounded-xl text-sm font-black transition-all shadow-xl shadow-[#FF1E27]/30 disabled:opacity-50 cursor-pointer"
                  >
                    {generationLoading && !customTopic ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Sparkles className="w-5 h-5" />
                    )}
                    {generationLoading && !customTopic ? 'Synthesizing Unique Topic...' : 'Auto-Generate Unique SEO Article'}
                  </button>
                  <p className="text-[11px] text-green-400 font-medium">✨ Automatically avoids duplicate topics & optimizes for Google Search.</p>
                </div>
              </div>

              {/* Custom Topic Generator Form */}
              <div className="space-y-3 pt-4 border-t border-white/5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="text-xs font-bold text-gray-300 uppercase tracking-wider block">
                    Generate Article on Any Custom Keyword / Topic:
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <label htmlFor="admin-target-lang" className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                        <Globe size={12} className="text-[#FF1E27]" />
                        Language:
                      </label>
                      <select
                        id="admin-target-lang"
                        value={selectedLang}
                        onChange={(e) => setSelectedLang(e.target.value as Language)}
                        disabled={generationLoading}
                        className="bg-[#0a0a0a] border border-white/15 rounded-lg px-3 py-1.5 text-xs font-semibold text-white focus:outline-none focus:border-[#FF1E27]"
                      >
                        {adminLanguages.map((langOpt) => (
                          <option key={langOpt.code} value={langOpt.code}>
                            {langOpt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center gap-2">
                      <label htmlFor="admin-target-status" className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                        Mode:
                      </label>
                      <select
                        id="admin-target-status"
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value as 'published' | 'draft')}
                        disabled={generationLoading}
                        className="bg-[#0a0a0a] border border-white/15 rounded-lg px-3 py-1.5 text-xs font-semibold text-white focus:outline-none focus:border-[#FF1E27]"
                      >
                        <option value="published">Publish Immediately</option>
                        <option value="draft">Save as Draft (Review First)</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={customTopic}
                      onChange={(e) => setCustomTopic(e.target.value)}
                      placeholder="e.g. Best IPTV for Samsung Smart TV, Fix Buffering on Firestick 4K, TiviMate Setup Guide..."
                      className="w-full pl-4 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:border-[#FF1E27]/60 focus:ring-1 focus:ring-[#FF1E27]/30 outline-none text-sm transition-all text-white placeholder-gray-500"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && customTopic.trim() && !generationLoading) {
                          handleGenerateContent(customTopic);
                        }
                      }}
                    />
                  </div>
                  <button
                    onClick={() => handleGenerateContent(customTopic)}
                    disabled={generationLoading || !customTopic.trim()}
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black transition-all shadow-md shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                  >
                    {generationLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    {generationLoading ? 'Generating...' : 'Generate AI Article'}
                  </button>
                </div>

                {/* Instant Topic Suggestions */}
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <span className="text-[11px] text-gray-500 font-medium">Quick Suggestions:</span>
                  {topicSuggestions.map((topic, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setCustomTopic(topic);
                        handleGenerateContent(topic);
                      }}
                      disabled={generationLoading}
                      className="text-[11px] bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white px-2.5 py-1 rounded-lg border border-white/5 transition-all cursor-pointer disabled:opacity-50"
                    >
                      + {topic}
                    </button>
                  ))}
                </div>
              </div>

              {/* Status Alert Notification */}
              {status !== 'idle' && (
                <div
                  className={`p-4 rounded-xl border flex items-start gap-3 transition-all ${
                    status === 'success'
                      ? 'bg-green-500/10 border-green-500/20 text-green-400'
                      : 'bg-red-500/10 border-red-500/20 text-red-400'
                  }`}
                >
                  {status === 'success' ? (
                    <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold uppercase tracking-wider">
                      {status === 'success' ? 'Execution Success' : 'Execution Error'}
                    </h4>
                    <p className="text-sm font-medium">{message}</p>
                    {lastGeneratedSlug && lastGeneratedStatus === 'published' && (
                      <div className="pt-2">
                        <a
                          href={`/${lastGeneratedLang}/blog/${lastGeneratedSlug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs bg-green-500/20 hover:bg-green-500/30 text-green-300 font-bold px-3 py-1.5 rounded-lg transition-colors border border-green-500/30"
                        >
                          <Eye size={13} /> View Published Article Live ({`/${lastGeneratedLang}/blog/${lastGeneratedSlug}`})
                        </a>
                      </div>
                    )}
                    {lastGeneratedSlug && lastGeneratedStatus === 'draft' && (
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => setBlogStatusFilter('draft')}
                          className="inline-flex items-center gap-1.5 text-xs bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-300 font-bold px-3 py-1.5 rounded-lg transition-colors border border-yellow-500/30 cursor-pointer"
                        >
                          <Clock size={13} /> Saved as Draft — Review &amp; Publish Below
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setActiveTab('articles')}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
                    activeTab === 'articles'
                      ? 'bg-[#FF1E27] text-white shadow-lg shadow-[#FF1E27]/25'
                      : 'text-gray-400 hover:text-white bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <FileText size={14} />
                  Published Blog Articles ({blogPosts.length})
                </button>
                <button
                  onClick={() => setActiveTab('queries')}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
                    activeTab === 'queries'
                      ? 'bg-[#FF1E27] text-white shadow-lg shadow-[#FF1E27]/25'
                      : 'text-gray-400 hover:text-white bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <Search size={14} />
                  Search Keywords Queue ({queries.length})
                </button>
                <button
                  onClick={() => setActiveTab('links')}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
                    activeTab === 'links'
                      ? 'bg-[#FF1E27] text-white shadow-lg shadow-[#FF1E27]/25'
                      : 'text-gray-400 hover:text-white bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <Database size={14} />
                  SERP Insights ({links.length})
                </button>
                <button
                  onClick={() => setActiveTab('backlinks')}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
                    activeTab === 'backlinks'
                      ? 'bg-[#FF1E27] text-white shadow-lg shadow-[#FF1E27]/25'
                      : 'text-gray-400 hover:text-white bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <Globe size={14} />
                  Backlink Dorks ({backlinks.length})
                </button>
              </div>

              {activeTab === 'articles' && (
                <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                  <select
                    aria-label="Filter articles by status"
                    value={blogStatusFilter}
                    onChange={(e) => setBlogStatusFilter(e.target.value as 'all' | 'published' | 'draft')}
                    className="px-3 py-1.5 bg-[#0a0a0a] border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-[#FF1E27]"
                  >
                    <option value="all">All Status ({stats.totalArticles})</option>
                    <option value="published">Published ({stats.publishedArticles})</option>
                    <option value="draft">Drafts ({stats.draftArticles})</option>
                  </select>
                  <select
                    aria-label="Filter articles by language"
                    value={blogLangFilter}
                    onChange={(e) => setBlogLangFilter(e.target.value as 'all' | Language)}
                    className="px-3 py-1.5 bg-[#0a0a0a] border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-[#FF1E27]"
                  >
                    <option value="all">All Languages</option>
                    {adminLanguages.map((langOpt) => (
                      <option key={langOpt.code} value={langOpt.code}>
                        {langOpt.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={blogSearch}
                    onChange={(e) => setBlogSearch(e.target.value)}
                    placeholder="Search articles..."
                    className="w-full sm:w-56 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#FF1E27]"
                  />
                </div>
              )}
            </div>

            {/* TAB 1: BLOG ARTICLES LIST */}
            {activeTab === 'articles' && (
              <div className="space-y-4">
                {dataLoading && blogPosts.length === 0 ? (
                  <div className="bg-[#0f0f0f] border border-white/5 rounded-2xl p-12 text-center flex flex-col items-center justify-center gap-3">
                    <Loader2 className="w-8 h-8 text-[#FF1E27] animate-spin" />
                    <p className="text-xs text-gray-500 font-medium">Loading published articles...</p>
                  </div>
                ) : filteredBlogPosts.length === 0 ? (
                  <div className="bg-[#0f0f0f] border border-white/5 rounded-2xl p-12 text-center text-gray-500 space-y-3">
                    <FileText className="w-10 h-10 mx-auto text-gray-600" />
                    <h4 className="text-sm font-bold text-gray-300">No blog articles match your criteria</h4>
                    <p className="text-xs text-gray-500 max-w-sm mx-auto">
                      Use the AI Content Generator box above to generate and permanently publish new high-ranking articles!
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {filteredBlogPosts.map((post) => {
                      const postLang = post.lang || 'en';
                      const isDraft = post.status === 'draft';
                      const isThinContent =
                        (post.content || '').trim().length < 900 ||
                        (post.title || '').startsWith('How to Optimize ') ||
                        (post.content || '').includes('Streaming entertainment has undergone a massive evolution');
                      return (
                      <div 
                        key={`${postLang}-${post.id || post.slug}`} 
                        className="bg-[#0f0f0f] border border-white/5 hover:border-white/15 rounded-2xl p-5 space-y-3 transition-all hover:bg-[#121212]"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <div className="space-y-1.5 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[10px] font-extrabold uppercase bg-white/5 border border-white/15 text-gray-200 px-2 py-0.5 rounded-md">
                                {postLang.toUpperCase()}
                              </span>
                              <h3 className="text-base font-bold text-gray-100 leading-snug">
                                {post.title}
                              </h3>
                              <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${
                                isDraft
                                  ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400'
                                  : 'bg-green-500/10 border-green-500/20 text-green-400'
                              }`}>
                                {isDraft ? 'draft' : 'published'}
                              </span>
                              {isThinContent && (
                                <span className="text-[10px] font-bold bg-orange-500/10 border border-orange-500/30 text-orange-300 px-2 py-0.5 rounded-full">
                                  Thin SEO — Consider Rewrite
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-3 text-xs text-gray-500 font-mono">
                              <a
                                href={`/${postLang}/blog/${post.slug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#FF1E27] hover:underline flex items-center gap-1"
                              >
                                /{postLang}/blog/{post.slug}
                                <ExternalLink size={12} />
                              </a>
                              {post.date && <span>• {post.date}</span>}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                            <button
                              type="button"
                              onClick={() => handleTogglePublish(post)}
                              className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-colors cursor-pointer font-bold ${
                                isDraft
                                  ? 'bg-green-500/15 hover:bg-green-500/25 text-green-300 border-green-500/30'
                                  : 'bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-300 border-yellow-500/25'
                              }`}
                            >
                              <CheckCircle size={13} />
                              {isDraft ? 'Publish' : 'Set Draft'}
                            </button>
                            {!isDraft && (
                              <a
                                href={`/${postLang}/blog/${post.slug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1.5 text-xs bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white px-3 py-1.5 rounded-lg border border-white/5 transition-colors"
                              >
                                <Eye size={13} />
                                View
                              </a>
                            )}
                            <button
                              onClick={() => {
                                setEditingPost({
                                  ...post,
                                  tags: Array.isArray(post.tags) ? post.tags : (post.tags ? [post.tags] : ['iptv'])
                                });
                                setPreviewMode(false);
                              }}
                              className="flex items-center gap-1.5 text-xs bg-white/5 hover:bg-white/10 text-blue-400 hover:text-blue-300 px-3 py-1.5 rounded-lg border border-white/5 transition-colors cursor-pointer"
                            >
                              <Edit size={13} />
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeletePost(post.id || post.slug)}
                              disabled={deletingPostId === String(post.id || post.slug)}
                              className="flex items-center gap-1.5 text-xs bg-red-500/10 hover:bg-red-500/20 text-red-400 px-3 py-1.5 rounded-lg border border-red-500/20 transition-colors cursor-pointer"
                            >
                              {deletingPostId === String(post.id || post.slug) ? (
                                <Loader2 size={13} className="animate-spin" />
                              ) : (
                                <Trash2 size={13} />
                              )}
                              Delete
                            </button>
                          </div>
                        </div>

                        {post.description && (
                          <p className="text-xs text-gray-400 font-light leading-relaxed">
                            {post.description}
                          </p>
                        )}

                        {post.tags && (Array.isArray(post.tags) ? post.tags : [post.tags]).length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1 border-t border-white/5">
                            {(Array.isArray(post.tags) ? post.tags : [post.tags]).map((tag: string, i: number) => (
                              <span key={i} className="text-[10px] font-bold text-gray-400 bg-white/5 px-2 py-0.5 rounded border border-white/5">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: SEARCH QUEUE */}
            {activeTab === 'queries' && (
              <div className="space-y-6">
                <div className="bg-[#0f0f0f] border border-white/5 rounded-2xl p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-bold text-gray-200 uppercase tracking-wide">
                        Search Keywords & Extraction Queue
                      </h3>
                      <p className="text-xs text-gray-500">
                        Add target search terms to extract top ranking link targets via SerpApi and seed new blog articles.
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleRunSearch()}
                        disabled={loading || queries.filter(q => q.status === 'pending').length === 0}
                        className="flex items-center gap-2 px-4 py-2 bg-[#FF1E27] hover:bg-[#e0141d] text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50 cursor-pointer shadow-md shadow-[#FF1E27]/20"
                      >
                        {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                        {loading ? 'Running SerpApi...' : 'Research Next Pending'}
                      </button>
                    </div>
                  </div>

                  <form onSubmit={handleAddQuery} className="flex flex-col sm:flex-row gap-2">
                    <select
                      aria-label="New keyword language"
                      value={newQueryLang}
                      onChange={(e) => setNewQueryLang(e.target.value as Language)}
                      className="px-3 py-2.5 bg-[#0a0a0a] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-yellow-500/50"
                    >
                      {adminLanguages.map((langOpt) => (
                        <option key={langOpt.code} value={langOpt.code}>
                          {langOpt.code.toUpperCase()}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={newQuery}
                      onChange={(e) => setNewQuery(e.target.value)}
                      placeholder="Add keyword to Firestore queue (e.g. best iptv player samsung tizen 2026)..."
                      className="flex-1 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl focus:border-yellow-500/50 outline-none text-xs text-white"
                    />
                    <button
                      type="submit"
                      disabled={addQueryLoading || !newQuery.trim()}
                      className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 rounded-xl text-xs font-bold transition-all border border-yellow-500/20 disabled:opacity-50 cursor-pointer"
                    >
                      {addQueryLoading ? <Loader2 size={13} className="animate-spin" /> : <PlusCircle size={13} />}
                      Add Keyword
                    </button>
                  </form>
                </div>

                <div className="bg-[#0f0f0f] border border-white/5 rounded-2xl overflow-hidden divide-y divide-white/5">
                  {filteredQueries.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">
                      <Search className="w-8 h-8 mx-auto mb-2 text-gray-600" />
                      <p className="text-xs">No queries in queue.</p>
                    </div>
                  ) : (
                    filteredQueries.map((q) => (
                      <div key={q.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.01]">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-extrabold uppercase bg-white/5 border border-white/15 text-gray-200 px-2 py-0.5 rounded">
                              {(q.lang || 'en').toUpperCase()}
                            </span>
                            {q.pillar && (
                              <span className="text-[10px] font-semibold uppercase bg-blue-500/10 border border-blue-500/20 text-blue-300 px-2 py-0.5 rounded">
                                {q.pillar}
                              </span>
                            )}
                            <span className="text-xs font-bold text-gray-200">{q.query_string}</span>
                          </div>
                          <div className="text-[10px] text-gray-500">Created: {new Date(q.created_at).toLocaleDateString()}</div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border ${
                            q.status === 'completed' 
                              ? 'bg-green-500/10 border-green-500/20 text-green-400' 
                              : q.status === 'researched'
                              ? 'bg-blue-500/10 border-blue-500/20 text-blue-300'
                              : q.status === 'failed'
                              ? 'bg-red-500/10 border-red-500/20 text-red-400'
                              : 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400'
                          }`}>
                            {q.status}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRunSearch(q.id)}
                            disabled={loading}
                            className="flex items-center gap-1 text-[11px] bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 px-2.5 py-1 rounded-lg border border-blue-500/20 transition-colors cursor-pointer"
                          >
                            <Search size={11} />
                            SERP
                          </button>
                          <button
                            type="button"
                            onClick={() => handleGenerateContent(q.query_string, q.lang || 'en', q.id)}
                            disabled={generationLoading}
                            className="flex items-center gap-1 text-[11px] bg-[#FF1E27]/10 hover:bg-[#FF1E27]/20 text-[#FF1E27] px-2.5 py-1 rounded-lg border border-[#FF1E27]/20 transition-colors cursor-pointer"
                          >
                            <Sparkles size={11} />
                            Generate
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteQuery(q.id)}
                            className="p-1.5 text-gray-500 hover:text-red-400 bg-white/5 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                            aria-label="Delete keyword"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: LINK TARGETS */}
            {activeTab === 'links' && (
              <div className="space-y-4">
                {links.length === 0 ? (
                  <div className="bg-[#0f0f0f] border border-white/5 rounded-2xl p-12 text-center text-gray-500">
                    <Database className="w-8 h-8 mx-auto mb-3 text-gray-600" />
                    <h4 className="text-sm font-semibold">No extracted SERP insights yet</h4>
                    <p className="text-xs text-gray-600 mt-1">Click &ldquo;SERP&rdquo; in Search Keywords Queue to extract competitor snippets and Google People Also Ask questions.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {links.map((link) => (
                      <div 
                        key={link.id} 
                        className="bg-[#0f0f0f] border border-white/5 hover:border-white/10 rounded-2xl p-5 space-y-3 transition-all"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-1">
                            <h4 className="text-sm font-bold text-gray-100 hover:text-[#FF1E27] transition-colors leading-snug">
                              <a href={link.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5">
                                {link.title || 'Untitled Result'}
                                <ExternalLink size={14} className="flex-shrink-0 text-gray-500" />
                              </a>
                            </h4>
                            <p className="text-[11px] font-mono text-gray-500 break-all">
                              {link.url}
                            </p>
                          </div>

                          {link.source_query && (
                            <span className="text-[10px] font-extrabold uppercase bg-white/5 border border-white/10 text-gray-400 px-2.5 py-1 rounded-full whitespace-nowrap">
                              {link.source_query}
                            </span>
                          )}
                        </div>

                        {link.snippet && (
                          <p className="text-xs text-gray-400 font-light leading-relaxed">
                            {link.snippet}
                          </p>
                        )}
                        {Array.isArray(link.related_questions) && link.related_questions.length > 0 && (
                          <div className="pt-2 border-t border-white/5 flex flex-wrap gap-1.5">
                            {link.related_questions.map((question, idx) => (
                              <span key={idx} className="text-[10px] bg-blue-500/10 border border-blue-500/20 text-blue-300 px-2 py-0.5 rounded-md">
                                ? {question}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: BACKLINK DORKS FINDER */}
            {activeTab === 'backlinks' && (
              <div className="space-y-6">
                <div className="bg-[#0f0f0f] border border-white/5 rounded-2xl p-6 space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-gray-200 uppercase tracking-wide flex items-center gap-2">
                      <Globe size={15} className="text-[#FF1E27]" />
                      Google Dorks &amp; Backlink Discovery (SerpAPI)
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Discover high-authority roundup listicles, Reddit/forum discussions, and guest post hubs to earn clean, niche-relevant backlinks.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {ADMIN_DORK_PRESETS.map(preset => (
                      <button
                        key={preset.key}
                        type="button"
                        onClick={() => handleRunDorkScan(preset.key)}
                        disabled={dorkLoading}
                        className="flex items-center gap-1.5 text-xs bg-white/5 hover:bg-[#FF1E27]/15 text-gray-200 hover:text-white px-3 py-2 rounded-xl border border-white/10 hover:border-[#FF1E27]/40 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Search size={12} className="text-[#FF1E27]" />
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={customDork}
                      onChange={e => setCustomDork(e.target.value)}
                      placeholder='Custom Dork e.g. ("best streaming apps" OR "tivimate") "write for us"'
                      className="flex-1 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl focus:border-[#FF1E27]/50 outline-none text-xs text-white font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => handleRunDorkScan(undefined, customDork)}
                      disabled={dorkLoading || !customDork.trim()}
                      className="flex items-center justify-center gap-1.5 px-5 py-2.5 bg-[#FF1E27] hover:bg-[#e0141d] text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
                    >
                      {dorkLoading ? <Loader2 size={13} className="animate-spin" /> : <Play size={13} />}
                      Run Custom Dork
                    </button>
                  </div>
                </div>

                {backlinks.length === 0 ? (
                  <div className="bg-[#0f0f0f] border border-white/5 rounded-2xl p-12 text-center text-gray-500">
                    <Globe className="w-8 h-8 mx-auto mb-3 text-gray-600" />
                    <h4 className="text-sm font-semibold">No backlink opportunities scanned yet</h4>
                    <p className="text-xs text-gray-600 mt-1">
                      Click any preset above (such as &ldquo;Tech Listicles&rdquo; or &ldquo;Reddit &amp; Forums&rdquo;) to scan Google via SerpAPI.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3">
                    {backlinks.map(item => (
                      <div
                        key={item.id}
                        className="bg-[#0f0f0f] border border-white/5 hover:border-white/15 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                      >
                        <div className="space-y-1.5 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-bold uppercase bg-white/5 border border-white/10 text-gray-300 px-2 py-0.5 rounded">
                              {item.domain}
                            </span>
                            <span className="text-[10px] font-bold uppercase bg-blue-500/10 border border-blue-500/20 text-blue-300 px-2 py-0.5 rounded">
                              {item.category}
                            </span>
                          </div>
                          <h4 className="text-sm font-bold text-white leading-snug">
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-[#FF1E27] transition-colors inline-flex items-center gap-1.5"
                            >
                              {item.title}
                              <ExternalLink size={13} className="shrink-0 text-gray-500" />
                            </a>
                          </h4>
                          {item.snippet && <p className="text-xs text-gray-400 leading-relaxed">{item.snippet}</p>}
                          <p className="text-[10px] font-mono text-gray-600 break-all">{item.url}</p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            aria-label="Backlink outreach status"
                            value={item.status}
                            onChange={e =>
                              handleUpdateBacklinkStatus(item.id, e.target.value as BacklinkOpportunity['status'])
                            }
                            className="bg-[#0a0a0a] border border-white/15 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white focus:outline-none focus:border-[#FF1E27]"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="placed">Backlink Placed</option>
                            <option value="ignored">Ignored</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => handleDeleteBacklink(item.id)}
                            className="p-2 text-gray-500 hover:text-red-400 bg-white/5 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                            aria-label="Delete backlink target"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>
        )}

      </main>

      {/* Edit Post Modal */}
      {editingPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-[#121212] border border-white/10 rounded-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl">
            <div className="flex justify-between items-center pb-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Edit className="w-5 h-5 text-[#FF1E27]" />
                <h3 className="text-lg font-bold text-white">
                  Edit Blog Article
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewMode(!previewMode)}
                  className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                    previewMode ? 'bg-[#FF1E27] text-white' : 'bg-white/5 text-gray-300 hover:bg-white/10'
                  }`}
                >
                  <Eye size={13} />
                  {previewMode ? 'Back to Editor' : 'Live Preview'}
                </button>
                <button 
                  onClick={() => setEditingPost(null)}
                  className="text-gray-400 hover:text-white transition-colors p-1"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {actionError && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm flex items-center gap-2">
                <AlertCircle size={16} />
                {actionError}
              </div>
            )}

            <form onSubmit={handleUpdatePost} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Title</label>
                  <input
                    type="text"
                    required
                    value={editingPost.title}
                    onChange={(e) => setEditingPost({...editingPost, title: e.target.value})}
                    className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF1E27] transition-colors font-medium"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Slug (URL)</label>
                  <input
                    type="text"
                    required
                    value={editingPost.slug}
                    onChange={(e) => setEditingPost({...editingPost, slug: e.target.value})}
                    className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF1E27] transition-colors font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Meta Description</label>
                <textarea
                  rows={2}
                  value={editingPost.description || ''}
                  onChange={(e) => setEditingPost({...editingPost, description: e.target.value})}
                  className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF1E27] transition-colors resize-y"
                ></textarea>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Tags (comma separated)</label>
                <input
                  type="text"
                  value={(Array.isArray(editingPost.tags) ? editingPost.tags : [editingPost.tags || 'iptv']).join(', ')}
                  onChange={(e) => setEditingPost({
                    ...editingPost, 
                    tags: e.target.value.split(',').map((t: string) => t.trim()).filter(Boolean)
                  })}
                  className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF1E27] transition-colors font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Cover Image</label>
                <div className="flex items-center gap-4">
                  {editingPost.cover_image === 'generating' ? (
                    <div className="w-24 h-16 bg-[#0a0a0a] border border-white/10 rounded-xl flex items-center justify-center text-gray-500">
                      <Loader2 className="w-6 h-6 animate-spin text-[#FF1E27]" />
                    </div>
                  ) : editingPost.cover_image ? (
                    <img 
                      src={editingPost.cover_image} 
                      alt="Cover" 
                      className="w-24 h-16 object-cover rounded-xl border border-white/10" 
                    />
                  ) : (
                    <div className="w-24 h-16 bg-[#0a0a0a] border border-white/10 rounded-xl flex items-center justify-center text-gray-500">
                      <ImagePlus className="w-6 h-6" />
                    </div>
                  )}
                  
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={handleGenerateCover}
                      disabled={editingPost.cover_image === 'generating'}
                      className="flex items-center gap-2 px-3 py-1.5 bg-[#FF1E27]/10 text-[#FF1E27] rounded-lg text-sm font-bold hover:bg-[#FF1E27]/20 transition-colors disabled:opacity-50"
                    >
                      <Sparkles className="w-4 h-4" />
                      Generate with AI
                    </button>
                    <label className="flex items-center gap-2 px-3 py-1.5 bg-white/5 text-gray-300 rounded-lg text-sm font-bold hover:bg-white/10 transition-colors cursor-pointer w-max">
                      <ImagePlus className="w-4 h-4" />
                      Upload Custom
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleCoverUpload}
                        className="hidden" 
                      />
                    </label>
                  </div>
                </div>
              </div>

              {previewMode ? (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Markdown Preview</label>
                  <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6 text-sm text-gray-300 font-sans max-h-96 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                    {editingPost.content}
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Content (Markdown)</label>
                    <div className="flex items-center gap-3">
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        ref={fileInputRef}
                        onChange={handleImageUpload} 
                      />
                      <button 
                        type="button" 
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center gap-1.5 text-[11px] bg-white/5 hover:bg-white/10 border border-white/10 px-2.5 py-1 rounded text-gray-300 transition-colors cursor-pointer"
                      >
                        <ImagePlus size={12} /> Upload Image
                      </button>
                    </div>
                  </div>
                  <textarea
                    ref={textareaRef}
                    required
                    rows={12}
                    value={editingPost.content}
                    onChange={(e) => setEditingPost({...editingPost, content: e.target.value})}
                    className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl px-4 py-3 text-sm text-gray-300 focus:outline-none focus:border-[#FF1E27] transition-colors font-mono resize-y"
                  ></textarea>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditingPost(null)}
                  className="px-5 py-2.5 rounded-xl font-bold text-xs text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 rounded-xl font-bold text-xs text-white bg-[#FF1E27] hover:bg-[#E01A22] transition-colors flex items-center gap-2 shadow-lg shadow-[#FF1E27]/20 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save & Publish Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

import express from 'express';
import compression from 'compression';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import seoRoutes from './src/routes/seoRoutes';
import { initializeDatabase } from './src/controllers/seoController';
import { initCronScheduler } from './src/utils/cronScheduler';
import { getAllBlogPosts, getBlogPostBySlug } from './src/services/blogStorage';
import { COUNTRIES_DATA } from './src/data/geoCountries';
import { DEVICE_SLUGS } from './src/data/deviceGuides';
import { LIVE_MATCHES } from './src/data/liveMatches';
import { buildRssFeedXml, getIndexNowKey } from './src/services/indexingService';
import {
  BASE_ORIGIN,
  buildBlogPostSchema,
  HreflangEntry,
  normalizeCanonicalPath,
  resolveStaticRouteSeo,
  resolveStructuredImageUrl,
  SUPPORTED_LANGUAGES,
} from './src/utils/schemaBuilder';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function isAllowedOrigin(origin: string | undefined): boolean {
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === 'red-stream.store' ||
      host.endsWith('.red-stream.store') ||
      host.endsWith('.onrender.com') ||
      host.endsWith('.run.app')
    );
  } catch {
    return false;
  }
}

function buildHreflangHtml(entries: HreflangEntry[]): string {
  return entries
    .map(e => `<link rel="alternate" hreflang="${escapeHtmlAttr(e.lang)}" href="${escapeHtmlAttr(e.href)}" />`)
    .join('\n  ');
}

async function startServer() {
  await initializeDatabase();
  initCronScheduler();

  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(compression());

  // SEO Canonical & Anti-Duplication Redirects (HTTPS, WWW, /en -> /, trailing slash strip)
  app.use((req, res, next) => {
    const host = req.get('host') || '';
    if (host === 'red-stream.store' || host === 'redstream-iptv.com') {
      return res.redirect(301, `https://www.red-stream.store${req.url}`);
    }
    const protocol = req.get('x-forwarded-proto') || req.protocol;
    if (protocol === 'http' && host.includes('red-stream.store')) {
      return res.redirect(301, `https://${host}${req.url}`);
    }

    if (req.method === 'GET' && !req.path.startsWith('/api/') && !req.path.includes('.')) {
      if (req.path === '/en' || req.path === '/en/' || req.path === '/en/home' || req.path === '/en/home/') {
        const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
        return res.redirect(301, `/${qs}`);
      }
      if (/^\/(fr|ar|es|de|nl|ru)\/?$/.test(req.path)) {
        const code = req.path.replace(/\//g, '');
        return res.redirect(301, `/${code}/home`);
      }
      if (req.path === '/en/blog/iptv-buffering-fix-free' || req.path === '/en/blog/iptv-buffering-fix-free/') {
        return res.redirect(301, '/en/blog/how-to-fix-iptv-buffering-freezing-in-2026');
      }
      if (req.path.length > 1 && req.path.endsWith('/')) {
        const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
        return res.redirect(301, `${req.path.slice(0, -1)}${qs}`);
      }
    }

    next();
  });

  app.use(
    cors({
      origin: (origin, callback) => {
        callback(null, isAllowedOrigin(origin));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-token'],
    })
  );

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  app.use('/api/seo', seoRoutes);

  // Dynamic XML Sitemap powered by static routes + expanded Geo/Devices + Matches + Firestore/Markdown posts
  app.get('/sitemap.xml', async (req, res) => {
    try {
      const host = req.get('X-Forwarded-Host') || req.get('host') || 'www.red-stream.store';
      const protocol = req.get('X-Forwarded-Proto') || req.protocol || 'https';
      const baseUrl = `${protocol}://${host}`;

      const urlMap = new Map<string, { loc: string; lastmod?: string; changefreq: string; priority: string }>();
      const addUrl = (loc: string, changefreq: string, priority: string, lastmod?: string) => {
        if (!urlMap.has(loc)) {
          urlMap.set(loc, { loc, lastmod, changefreq, priority });
        }
      };

      addUrl(`${baseUrl}/`, 'daily', '1.0');
      addUrl(`${baseUrl}/sitemap`, 'weekly', '0.7');

      SUPPORTED_LANGUAGES.forEach(lang => {
        if (lang !== 'en') {
          addUrl(`${baseUrl}/${lang}/home`, 'daily', '0.9');
        }
        addUrl(`${baseUrl}/${lang}/blog`, 'daily', '0.8');
      });

      Object.keys(COUNTRIES_DATA).forEach(country => {
        addUrl(`${baseUrl}/iptv-${country}`, 'weekly', '0.9');
      });

      DEVICE_SLUGS.forEach(deviceSlug => {
        addUrl(`${baseUrl}/devices/${deviceSlug}`, 'weekly', '0.9');
      });

      addUrl(`${baseUrl}/matches`, 'hourly', '1.0');
      LIVE_MATCHES.forEach(match => {
        addUrl(`${baseUrl}/matches/${match.slug}`, 'hourly', '0.9');
      });

      try {
        const allPosts = await getAllBlogPosts('all', false);
        allPosts
          .filter(p => p.status !== 'draft')
          .forEach(post => {
            const lang = post.lang || 'en';
            const lastmodRaw = post.date || post.created_at;
            const lastmod = lastmodRaw ? new Date(lastmodRaw).toISOString().split('T')[0] : undefined;
            addUrl(`${baseUrl}/${lang}/blog/${post.slug}`, 'weekly', '0.7', lastmod);
          });
      } catch (blogErr: unknown) {
        const msg = blogErr instanceof Error ? blogErr.message : String(blogErr);
        console.error('[Sitemap] Blog aggregation error:', msg);
      }

      const canonicalUrls = Array.from(urlMap.values()).filter(url => {
        try {
          const urlObj = new URL(url.loc);
          const pathname = urlObj.pathname;
          if (pathname === '/en/home' || pathname === '/en' || pathname === '/en/') return false;
          if (pathname.endsWith('/') && pathname.length > 1) return false;
          return true;
        } catch {
          return false;
        }
      });

      let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
      xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
      canonicalUrls.forEach(url => {
        xml += '  <url>\n';
        xml += `    <loc>${url.loc}</loc>\n`;
        if (url.lastmod) xml += `    <lastmod>${url.lastmod}</lastmod>\n`;
        xml += `    <changefreq>${url.changefreq}</changefreq>\n`;
        xml += `    <priority>${url.priority}</priority>\n`;
        xml += '  </url>\n';
      });
      xml += '</urlset>';

      res.type('application/xml');
      res.send(xml);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      console.error('[Sitemap] Critical generation failure:', msg);
      res.status(500).send('Error generating sitemap');
    }
  });

  app.get('/robots.txt', (req, res) => {
    const host = req.get('X-Forwarded-Host') || req.get('host') || 'www.red-stream.store';
    const protocol = req.get('X-Forwarded-Proto') || req.protocol || 'https';
    const baseUrl = `${protocol}://${host}`;

    const content = `User-agent: *
Allow: /
Allow: /api/seo/images/
Disallow: /admin
Disallow: /secret-seo-admin
Disallow: /api/

# Generative Engine Optimization (GEO) AI Crawlers
User-agent: GPTBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: anthropic-ai
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: Meta-ExternalAgent
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
`;
    res.type('text/plain');
    res.send(content);
  });

  app.get('/llms.txt', (_req, res) => {
    const llmsPath = path.join(process.cwd(), 'public', 'llms.txt');
    if (fs.existsSync(llmsPath)) {
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.sendFile(llmsPath);
    }
    res.status(404).send('Not found');
  });

  app.get('/llms-full.txt', (_req, res) => {
    const fullPath = path.join(process.cwd(), 'public', 'llms-full.txt');
    if (fs.existsSync(fullPath)) {
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.sendFile(fullPath);
    }
    res.status(404).send('Not found');
  });

  // Dynamic RSS 2.0 + Google WebSub Feed for rapid crawl discovery
  app.get('/feed.xml', async (req, res) => {
    try {
      const host = req.get('X-Forwarded-Host') || req.get('host') || 'www.red-stream.store';
      const protocol = req.get('X-Forwarded-Proto') || req.protocol || 'https';
      const baseUrl = `${protocol}://${host}`;
      const publishedPosts = await getAllBlogPosts('all', false);
      const xml = buildRssFeedXml(publishedPosts, baseUrl);
      res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=900');
      res.send(xml);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('[Feed] RSS generation failure:', msg);
      res.status(500).send('Error generating RSS feed');
    }
  });

  // IndexNow Ownership Verification Key File
  const indexNowKey = getIndexNowKey();
  app.get(`/${indexNowKey}.txt`, (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(indexNowKey);
  });

  app.get('/api/ping', (_req, res) => {
    res.status(200).send('pong');
  });

  setInterval(() => {
    const host = process.env.RENDER_EXTERNAL_URL || `http://localhost:${PORT}`;
    fetch(`${host}/api/ping`).catch(() => {});
  }, 14 * 60 * 1000);

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');

    app.use(
      express.static(distPath, {
        index: false,
        maxAge: '1y',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
          }
        },
      })
    );

    let cachedBaseIndexHtml: string | null = null;

    const getBaseIndexHtml = (): string => {
      if (!cachedBaseIndexHtml) {
        try {
          cachedBaseIndexHtml = fs.readFileSync(path.join(distPath, 'index.html'), 'utf8');
        } catch (e) {
          console.error('Error reading index.html', e);
        }
      }
      return cachedBaseIndexHtml || '';
    };

    app.get('*', async (req, res) => {
      const normalizedPath = normalizeCanonicalPath(req.path);
      if (normalizedPath === '/admin' || normalizedPath === '/secret-seo-admin') {
        res.setHeader('Cache-Control', 'no-store');
      } else {
        res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
      }

      const data = getBaseIndexHtml();
      if (!data) {
        return res.sendFile(path.join(distPath, 'index.html'));
      }

      let modifiedHtml = data;
      const baseUrl = BASE_ORIGIN;

      const blogMatch = normalizedPath.match(/^\/(en|fr|ar|es|de|nl|ru)\/blog\/([^/]+)$/);
      if (blogMatch) {
        const lang = blogMatch[1];
        const slug = blogMatch[2];
        try {
          const post = await getBlogPostBySlug(slug, lang, false);
          if (!post) {
            // Check if slug belongs to another language; 301 redirect cleanly instead of serving duplicate English content under wrong /lang
            const fallbackLangPost = await getBlogPostBySlug(slug, undefined, false);
            if (fallbackLangPost && fallbackLangPost.lang && fallbackLangPost.lang !== lang) {
              return res.redirect(301, `/${fallbackLangPost.lang}/blog/${fallbackLangPost.slug}`);
            }
          } else if (post.status !== 'draft') {
            const safeTitle = escapeHtmlAttr(`${post.title} | RedStream™`);
            const safeDesc = escapeHtmlAttr(post.description || post.title);
            const postUrl = `${baseUrl}/${lang}/blog/${slug}`;
            const fullImageUrl = resolveStructuredImageUrl(post.cover_image, slug, baseUrl, true);

            // Only emit hreflang alternates for languages that genuinely have a published translation with the same slug
            const allPublished = await getAllBlogPosts('all', false);
            const siblingHreflangs: HreflangEntry[] = allPublished
              .filter(p => p.slug === slug && p.status !== 'draft')
              .map(p => ({ lang: p.lang || 'en', href: `${baseUrl}/${p.lang || 'en'}/blog/${slug}` }));

            const schemaJson = JSON.stringify(buildBlogPostSchema(post, baseUrl));
            modifiedHtml = modifiedHtml
              .replace(/<html([^>]*)>/i, `<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">`)
              .replace(/<title>.*?<\/title>/gi, `<title>${safeTitle}</title>`)
              .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/gi, `<link rel="canonical" href="${postUrl}" />`)
              .replace(/<link\s+[^>]*hreflang="[^"]*"[^>]*>\s*/gi, '')
              .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/gi, `<meta name="description" content="${safeDesc}" />`)
              .replace(/<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/gi, `<meta property="og:type" content="article" />`)
              .replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/gi, `<meta property="og:url" content="${postUrl}" />`)
              .replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/gi, `<meta property="og:title" content="${safeTitle}" />`)
              .replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/gi, `<meta property="og:description" content="${safeDesc}" />`)
              .replace(/<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/gi, `<meta property="og:image" content="${fullImageUrl}" />`)
              .replace(/<meta\s+property="twitter:url"\s+content="[^"]*"\s*\/?>/gi, `<meta property="twitter:url" content="${postUrl}" />`)
              .replace(/<meta\s+property="twitter:title"\s+content="[^"]*"\s*\/?>/gi, `<meta property="twitter:title" content="${safeTitle}" />`)
              .replace(/<meta\s+property="twitter:description"\s+content="[^"]*"\s*\/?>/gi, `<meta property="twitter:description" content="${safeDesc}" />`)
              .replace(/<meta\s+property="twitter:image"\s+content="[^"]*"\s*\/?>/gi, `<meta property="twitter:image" content="${fullImageUrl}" />`)
              .replace(
                /<script[^>]*(?:id="redstream-schema"[^>]*type="application\/ld\+json"|type="application\/ld\+json"[^>]*id="redstream-schema")[^>]*>[\s\S]*?<\/script>/i,
                `<script id="redstream-schema" type="application/ld+json">${schemaJson}</script>`
              );

            if (siblingHreflangs.length > 0) {
              modifiedHtml = modifiedHtml.replace('</head>', `  ${buildHreflangHtml(siblingHreflangs)}\n</head>`);
            }
            return res.send(modifiedHtml);
          }
        } catch (err) {
          console.error('[SSR Meta] Error resolving blog post meta:', err);
        }
      }

      const routeSeo = resolveStaticRouteSeo(normalizedPath, baseUrl);
      if (routeSeo) {
        const safeTitle = escapeHtmlAttr(routeSeo.title);
        const safeDesc = escapeHtmlAttr(routeSeo.description);
        const schemaJson = JSON.stringify(routeSeo.schemaGraph);

        modifiedHtml = modifiedHtml
          .replace(/<html([^>]*)>/i, `<html lang="${routeSeo.lang}" dir="${routeSeo.dir}">`)
          .replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/gi, `<meta name="robots" content="${routeSeo.robots}" />`)
          .replace(/<title>.*?<\/title>/gi, `<title>${safeTitle}</title>`)
          .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/gi, `<link rel="canonical" href="${routeSeo.canonicalUrl}" />`)
          .replace(/<link\s+[^>]*hreflang="[^"]*"[^>]*>\s*/gi, '')
          .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/gi, `<meta name="description" content="${safeDesc}" />`)
          .replace(/<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/gi, `<meta property="og:type" content="${routeSeo.ogType}" />`)
          .replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/gi, `<meta property="og:url" content="${routeSeo.canonicalUrl}" />`)
          .replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/gi, `<meta property="og:title" content="${safeTitle}" />`)
          .replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/gi, `<meta property="og:description" content="${safeDesc}" />`)
          .replace(/<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/gi, `<meta property="og:image" content="${routeSeo.ogImage}" />`)
          .replace(/<meta\s+property="twitter:url"\s+content="[^"]*"\s*\/?>/gi, `<meta property="twitter:url" content="${routeSeo.canonicalUrl}" />`)
          .replace(/<meta\s+property="twitter:title"\s+content="[^"]*"\s*\/?>/gi, `<meta property="twitter:title" content="${safeTitle}" />`)
          .replace(/<meta\s+property="twitter:description"\s+content="[^"]*"\s*\/?>/gi, `<meta property="twitter:description" content="${safeDesc}" />`)
          .replace(/<meta\s+property="twitter:image"\s+content="[^"]*"\s*\/?>/gi, `<meta property="twitter:image" content="${routeSeo.ogImage}" />`)
          .replace(
            /<script[^>]*(?:id="redstream-schema"[^>]*type="application\/ld\+json"|type="application\/ld\+json"[^>]*id="redstream-schema")[^>]*>[\s\S]*?<\/script>/i,
            `<script id="redstream-schema" type="application/ld+json">${schemaJson}</script>`
          );

        if (routeSeo.hreflangs.length > 0) {
          modifiedHtml = modifiedHtml.replace('</head>', `  ${buildHreflangHtml(routeSeo.hreflangs)}\n</head>`);
        }
      } else {
        const canonicalUrl = `${baseUrl}${normalizedPath}`;
        modifiedHtml = modifiedHtml
          .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/gi, `<link rel="canonical" href="${canonicalUrl}" />`)
          .replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/gi, `<meta property="og:url" content="${canonicalUrl}" />`);
      }

      res.send(modifiedHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();

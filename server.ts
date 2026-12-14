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

async function startServer() {
  // Optional Postgres initialization (skipped automatically when SQL_HOST is unset)
  await initializeDatabase();

  // Initialize background scheduler
  initCronScheduler();

  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(compression());

  // SEO Strict Redirection Middleware (Force HTTPS and WWW on production domain)
  app.use((req, res, next) => {
    const host = req.get('host') || '';
    if (host === 'red-stream.store' || host === 'redstream-iptv.com') {
      return res.redirect(301, `https://www.red-stream.store${req.url}`);
    }
    const protocol = req.get('x-forwarded-proto') || req.protocol;
    if (protocol === 'http' && host.includes('red-stream.store')) {
      return res.redirect(301, `https://${host}${req.url}`);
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

  // Mount SEO & Blog API routes
  app.use('/api/seo', seoRoutes);

  // Dynamic XML Sitemap powered by static routes + Firestore + Markdown blog posts
  app.get('/sitemap.xml', async (req, res) => {
    try {
      const host = req.get('X-Forwarded-Host') || req.get('host') || 'www.red-stream.store';
      const protocol = req.get('X-Forwarded-Proto') || req.protocol || 'https';
      const baseUrl = `${protocol}://${host}`;

      const languages = ['en', 'es', 'fr', 'de', 'nl', 'ar', 'ru'];
      const urlMap = new Map<string, { loc: string; lastmod?: string; changefreq: string; priority: string }>();

      const addUrl = (loc: string, changefreq: string, priority: string, lastmod?: string) => {
        if (!urlMap.has(loc)) {
          urlMap.set(loc, { loc, lastmod, changefreq, priority });
        }
      };

      addUrl(`${baseUrl}/`, 'daily', '1.0');
      addUrl(`${baseUrl}/sitemap`, 'weekly', '0.8');

      languages.forEach(lang => {
        if (lang !== 'en') {
          addUrl(`${baseUrl}/${lang}/home`, 'daily', '1.0');
        }
        addUrl(`${baseUrl}/${lang}/blog`, 'daily', '0.8');
      });

      const geoCountries = ['france', 'uk', 'belgique', 'suisse', 'espana', 'germany', 'netherlands'];
      geoCountries.forEach(country => {
        addUrl(`${baseUrl}/iptv-${country}`, 'daily', '0.9');
      });

      addUrl(`${baseUrl}/matches`, 'hourly', '1.0');
      const matchSlugs = [
        'el-clasico-real-madrid-vs-barcelona',
        'psg-vs-marseille-le-classique',
        'arsenal-vs-man-city-premier-league',
        'champions-league-live-streaming-4k',
        'ufc-mega-championship-live-stream',
        'liverpool-vs-chelsea-stream',
      ];
      matchSlugs.forEach(slug => {
        addUrl(`${baseUrl}/matches/${slug}`, 'hourly', '1.0');
      });

      // Merge ALL blog posts (static Markdown across all 7 languages + Firestore posts)
      try {
        const allPosts = await getAllBlogPosts('all');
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

  app.get('/api/ping', (_req, res) => {
    res.status(200).send('pong');
  });

  // Self-ping interval to keep Render free tier awake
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
        maxAge: '1y',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=86400, stale-while-revalidate=2592000');
          }
        },
      })
    );

    let cachedBaseIndexHtml: string | null = null;
    let cachedSeoLinksHtml: string | null = null;
    let lastSeoCacheTime = 0;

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

    const getSeoLinks = async (): Promise<string> => {
      const now = Date.now();
      if (cachedSeoLinksHtml && now - lastSeoCacheTime < 10 * 60 * 1000) {
        return cachedSeoLinksHtml;
      }
      try {
        const languages = ['en', 'es', 'fr', 'de', 'nl', 'ar', 'ru'];
        let allLinks = '';

        languages.forEach(lang => {
          if (lang !== 'en') allLinks += `<a href="/${lang}/home">Home ${lang}</a>`;
          allLinks += `<a href="/${lang}/blog">Blog ${lang}</a>`;
        });

        const allPosts = await getAllBlogPosts('all');
        allPosts
          .filter(p => p.status !== 'draft')
          .forEach(post => {
            const lang = post.lang || 'en';
            allLinks += `<a href="/${lang}/blog/${post.slug}">${escapeHtmlAttr(post.title)}</a>`;
          });

        cachedSeoLinksHtml = `<div id="sitemap-links" style="position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; white-space: nowrap; border: 0; opacity: 0.01;">${allLinks}</div>`;
        lastSeoCacheTime = now;
      } catch (e) {
        console.error('Error generating sitemap HTML links', e);
        cachedSeoLinksHtml = '<!-- SEO ERROR -->';
      }
      return cachedSeoLinksHtml;
    };

    app.get('*', async (req, res) => {
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=86400, stale-while-revalidate=2592000');

      const baseUrl = 'https://www.red-stream.store';
      let normalizedPath = req.path;
      if (normalizedPath === '/en/home' || normalizedPath === '/en' || normalizedPath === '/en/') {
        normalizedPath = '/';
      } else if (normalizedPath.endsWith('/') && normalizedPath.length > 1) {
        normalizedPath = normalizedPath.slice(0, -1);
      }
      const canonicalUrl = `${baseUrl}${normalizedPath}`;

      const data = getBaseIndexHtml();
      if (!data) {
        return res.sendFile(path.join(distPath, 'index.html'));
      }

      const seoLinksHtml = await getSeoLinks();

      let modifiedHtml = data
        .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/gi, `<link rel="canonical" href="${canonicalUrl}" />`)
        .replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/gi, `<meta property="og:url" content="${canonicalUrl}" />`);

      const langRouteMatch = normalizedPath.match(/^\/(en|fr|ar|es|de|nl|ru)(\/|$)/);
      const pageLang = langRouteMatch ? langRouteMatch[1] : 'en';
      const pageDir = pageLang === 'ar' ? 'rtl' : 'ltr';
      modifiedHtml = modifiedHtml.replace(
        /<html([^>]*)>/i,
        `<html lang="${pageLang}" dir="${pageDir}">`
      );

      // Server-side meta & schema injection for Blog Posts (Markdown + Firestore)
      const blogMatch = normalizedPath.match(/^\/([a-z]{2})\/blog\/([^\/]+)$/);
      if (blogMatch) {
        const lang = blogMatch[1];
        const slug = blogMatch[2];
        try {
          const post = await getBlogPostBySlug(slug, lang, false);
          if (post && post.status !== 'draft') {
            const safeTitle = escapeHtmlAttr(post.title);
            const safeDesc = escapeHtmlAttr(post.description || post.title);
            const blogImage = post.cover_image;
            const fullImageUrl = blogImage
              ? blogImage.startsWith('http')
                ? blogImage
                : blogImage.startsWith('data:image')
                ? `${baseUrl}/api/seo/images/${slug}.svg`
                : `${baseUrl}${blogImage}`
              : `${baseUrl}/redstream_blog_cover.svg`;

            modifiedHtml = modifiedHtml
              .replace(/<title>.*?<\/title>/gi, `<title>${safeTitle} | RedStream™</title>`)
              .replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/gi, `<meta property="og:title" content="${safeTitle} | RedStream™" />`)
              .replace(/<meta\s+property="twitter:title"\s+content="[^"]*"\s*\/?>/gi, `<meta property="twitter:title" content="${safeTitle} | RedStream™" />`)
              .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/gi, `<meta name="description" content="${safeDesc}" />`)
              .replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/gi, `<meta property="og:description" content="${safeDesc}" />`)
              .replace(/<meta\s+property="twitter:description"\s+content="[^"]*"\s*\/?>/gi, `<meta property="twitter:description" content="${safeDesc}" />`)
              .replace(/<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/gi, `<meta property="og:image" content="${fullImageUrl}" />`)
              .replace(/<meta\s+property="twitter:image"\s+content="[^"]*"\s*\/?>/gi, `<meta property="twitter:image" content="${fullImageUrl}" />`);

            const articleSchema = {
              '@context': 'https://schema.org',
              '@type': 'BlogPosting',
              mainEntityOfPage: {
                '@type': 'WebPage',
                '@id': canonicalUrl,
              },
              headline: post.title,
              description: post.description || '',
              image: fullImageUrl,
              datePublished: post.date || post.created_at,
              author: {
                '@type': 'Organization',
                name: post.author || 'RedStream Engineering Team',
              },
              publisher: {
                '@type': 'Organization',
                name: 'RedStream™',
                logo: {
                  '@type': 'ImageObject',
                  url: `${baseUrl}/android-chrome-512x512.png`,
                },
              },
            };

            modifiedHtml = modifiedHtml.replace(
              '</head>',
              `\n<script type="application/ld+json">\n${JSON.stringify(articleSchema)}\n</script>\n</head>`
            );
          }
        } catch (err) {
          console.error('[SSR Meta] Error resolving blog post meta:', err);
        }
      }

      modifiedHtml = modifiedHtml.replace('</main>', '</main>' + seoLinksHtml);
      res.send(modifiedHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();

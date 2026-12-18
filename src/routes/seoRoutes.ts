import { generateSvgThumbnail } from '../services/imageGenerator';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { Router, Request, Response, NextFunction } from 'express';
import { executeSearchIntegration, getStoredSeoResults } from '../controllers/seoController';
import { executeAutoContentGeneration, normalizeLanguage } from '../services/contentGenerator';
import { getAllBlogPosts, getBlogPostBySlug, updateBlogPost, deleteBlogPost } from '../services/blogStorage';
import {
  addSeoQuery,
  BacklinkStatus,
  deleteBacklinkOpportunity,
  deleteSeoQuery,
  runGoogleDorkScan,
  updateBacklinkStatus,
} from '../services/seoQueue';
import { collectPrioritySiteUrls, pingRapidIndexing } from '../services/indexingService';
import { BASE_ORIGIN } from '../utils/schemaBuilder';
import { runScheduledSeoPipeline } from '../utils/cronScheduler';

const router = Router();

function safeCompareTokens(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Security Middleware to protect administrative actions.
 * Verifies x-admin-token header against ADMIN_SECRET (no hardcoded secret bypass in production).
 */
const adminAuthMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const rawToken = req.headers['x-admin-token'];
  const token = typeof rawToken === 'string' ? rawToken.trim() : '';
  const configuredSecret = process.env.ADMIN_SECRET?.trim();

  if (!configuredSecret) {
    if (process.env.NODE_ENV === 'production') {
      res.status(503).json({
        success: false,
        message: 'Server misconfigured: ADMIN_SECRET environment variable must be set.',
      });
      return;
    }
    // Local dev convenience only when ADMIN_SECRET is unset outside production
    if (!token) {
      res.status(403).json({ success: false, message: 'Forbidden: Missing x-admin-token header' });
      return;
    }
    next();
    return;
  }

  if (!token || !safeCompareTokens(token, configuredSecret)) {
    res.status(403).json({ success: false, message: 'Forbidden: Invalid or missing admin secret token' });
    return;
  }

  next();
};

// POST /run-search - Protected endpoint to trigger a SerpApi search
router.post('/run-search', adminAuthMiddleware, executeSearchIntegration);

// GET /results - Protected endpoint to retrieve stored SEO results (queries and link targets)
router.get('/results', adminAuthMiddleware, getStoredSeoResults);

// POST /generate-content - Protected endpoint to trigger AI blog content generation
router.post('/generate-content', adminAuthMiddleware, async (req: Request, res: Response) => {
  try {
    const customQuery = req.body?.query || req.body?.topic || req.body?.searchQuery;
    const rawLang = typeof req.body?.lang === 'string' ? req.body.lang : undefined;
    const targetLang = normalizeLanguage(rawLang);
    const targetStatus: 'published' | 'draft' = req.body?.status === 'draft' ? 'draft' : 'published';
    const queryId = typeof req.body?.queryId === 'string' ? req.body.queryId : undefined;
    const preferredModel = typeof req.body?.model === 'string' ? req.body.model : undefined;
    const targetSlug = typeof req.body?.targetSlug === 'string' ? req.body.targetSlug : undefined;
    const overwritePostId =
      typeof req.body?.overwritePostId === 'string' || typeof req.body?.overwritePostId === 'number'
        ? req.body.overwritePostId
        : undefined;
    const result = await executeAutoContentGeneration(customQuery, targetLang, targetStatus, queryId, {
      preferredModel,
      targetSlug,
      overwritePostId,
    });
    if (!result.success) {
      res.status(400).json(result);
      return;
    }
    if (result.post && result.post.status !== 'draft') {
      const postLang = result.post.lang || 'en';
      void pingRapidIndexing([
        `${BASE_ORIGIN}/${postLang}/blog/${result.post.slug}`,
        `${BASE_ORIGIN}/${postLang}/blog`,
        `${BASE_ORIGIN}/`,
      ]);
    }
    res.json(result);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('[SEO Routes] Error in generate-content endpoint:', msg);
    res.status(500).json({ success: false, message: msg });
  }
});

// POST /cron-tick - Protected endpoint to trigger scheduled pipeline cleanly on demand
router.post('/cron-tick', adminAuthMiddleware, async (req: Request, res: Response) => {
  try {
    const force = Boolean(req.body?.force);
    const result = await runScheduledSeoPipeline(force);
    res.json({ success: true, ...result });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    res.status(500).json({ success: false, message: msg });
  }
});

// POST /ping-index - Rapid indexing via Google WebSub (RSS) + IndexNow (Bing/Yandex/ChatGPT Search)
router.post('/ping-index', adminAuthMiddleware, async (req: Request, res: Response) => {
  try {
    const customUrls = Array.isArray(req.body?.urls)
      ? req.body.urls.filter((u: unknown): u is string => typeof u === 'string' && u.trim().length > 0)
      : [];

    let urlsToPing = customUrls;
    if (urlsToPing.length === 0) {
      const posts = await getAllBlogPosts('all', false);
      urlsToPing = collectPrioritySiteUrls(posts, BASE_ORIGIN);
    }

    const report = await pingRapidIndexing(urlsToPing, BASE_ORIGIN);
    res.json({
      success: report.success,
      message: `${report.websub.message} • ${report.indexnow.message}`,
      ...report,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    res.status(500).json({ success: false, message: msg });
  }
});

// POST /generate-image - Protected endpoint to generate an editorial SVG cover image
router.post('/generate-image', adminAuthMiddleware, async (req: Request, res: Response) => {
  try {
    const { title, description, tags } = req.body;
    if (!title) {
      res.status(400).json({ success: false, message: 'Missing title' });
      return;
    }
    const base64Image = generateSvgThumbnail(String(title), description ? String(description) : '', Array.isArray(tags) ? tags : []);
    res.json({ success: true, image: base64Image });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('[SEO Routes] Error in generate-image endpoint:', msg);
    res.status(500).json({ success: false, message: msg });
  }
});

// POST /add-query - Protected endpoint to add a keyword to the Firestore SEO queue
router.post('/add-query', adminAuthMiddleware, async (req: Request, res: Response) => {
  const { searchQuery, lang } = req.body || {};

  if (!searchQuery || typeof searchQuery !== 'string' || !searchQuery.trim()) {
    res.status(400).json({ success: false, message: 'Invalid or missing searchQuery' });
    return;
  }

  try {
    const targetLang = normalizeLanguage(typeof lang === 'string' ? lang : undefined);
    const existingPosts = await getAllBlogPosts(targetLang, true);
    const added = await addSeoQuery(searchQuery, targetLang, existingPosts.map(p => p.title));
    if (!added.created) {
      res.status(409).json({ success: false, message: added.message });
      return;
    }
    res.json({ success: true, message: added.message, query: added.query });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('[SEO Routes] Error adding query:', msg);
    res.status(500).json({ success: false, message: 'Failed to add query' });
  }
});

// POST /dorks-scan - Protected Google Dorks backlink opportunity discovery via SerpAPI
router.post('/dorks-scan', adminAuthMiddleware, async (req: Request, res: Response) => {
  try {
    const preset = typeof req.body?.preset === 'string' ? req.body.preset : undefined;
    const customDork = typeof req.body?.customDork === 'string' ? req.body.customDork : undefined;
    const result = await runGoogleDorkScan(preset, customDork);
    if (!result.success) {
      res.status(result.message.includes('missing') ? 400 : 502).json(result);
      return;
    }
    res.json(result);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    res.status(500).json({ success: false, message: msg });
  }
});

// PATCH /backlinks/:id - Update outreach status on a discovered backlink target
router.patch('/backlinks/:id', adminAuthMiddleware, async (req: Request, res: Response) => {
  try {
    const allowed: readonly BacklinkStatus[] = ['new', 'contacted', 'placed', 'ignored'];
    const rawStatus = req.body?.status;
    if (!allowed.includes(rawStatus)) {
      res.status(400).json({ success: false, message: 'Invalid status value' });
      return;
    }
    await updateBacklinkStatus(req.params.id, rawStatus);
    res.json({ success: true });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    res.status(500).json({ success: false, message: msg });
  }
});

// DELETE /backlinks/:id - Delete a discovered backlink target
router.delete('/backlinks/:id', adminAuthMiddleware, async (req: Request, res: Response) => {
  try {
    await deleteBacklinkOpportunity(req.params.id);
    res.json({ success: true });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    res.status(500).json({ success: false, message: msg });
  }
});

// DELETE /queries/:id - Protected endpoint to remove a keyword from the queue
router.delete('/queries/:id', adminAuthMiddleware, async (req: Request, res: Response) => {
  try {
    await deleteSeoQuery(req.params.id);
    res.json({ success: true, message: 'Keyword removed from queue' });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    res.status(500).json({ success: false, message: msg });
  }
});

// GET /admin/posts - Protected endpoint returning both published & draft posts across languages
router.get('/admin/posts', adminAuthMiddleware, async (req: Request, res: Response) => {
  try {
    const langParam = typeof req.query.lang === 'string' ? req.query.lang : 'all';
    const posts = await getAllBlogPosts(langParam, true);
    res.json({ success: true, posts });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('[SEO Routes] Error fetching admin posts:', msg);
    res.status(500).json({ success: false, message: 'Failed to fetch admin blog posts', posts: [] });
  }
});

// GET /blog-posts - Public endpoint to retrieve published blog posts (optional ?lang=en|all)
router.get('/blog-posts', async (req: Request, res: Response) => {
  try {
    const langParam = typeof req.query.lang === 'string' ? req.query.lang : 'en';
    const posts = await getAllBlogPosts(langParam, false);
    res.json({ success: true, posts });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('[SEO Routes] Error fetching blog posts:', msg);
    res.status(500).json({ success: false, message: 'Failed to fetch blog posts', posts: [] });
  }
});

// GET /blog-posts/:slug - Public endpoint to retrieve a single published blog post
router.get('/blog-posts/:slug', async (req: Request, res: Response) => {
  const { slug } = req.params;
  const langParam = typeof req.query.lang === 'string' ? req.query.lang : undefined;
  try {
    const post = await getBlogPostBySlug(slug, langParam, false);
    if (!post || post.status === 'draft') {
      res.status(404).json({ success: false, message: 'Blog post not found' });
      return;
    }
    res.json({ success: true, post });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('[SEO Routes] Error fetching single blog post:', msg);
    res.status(500).json({ success: false, message: 'Failed to fetch blog post' });
  }
});

// GET /images/:filename - Serves :slug.svg, :slug.jpg, and rasterized :slug.png covers cleanly
router.get('/images/:filename', async (req: Request, res: Response) => {
  const { filename } = req.params;
  const safeFilename = path.basename(filename);
  const slug = safeFilename.replace(/\.(svg|jpg|jpeg|png|webp)$/i, '');
  const wantsPng = /\.png$/i.test(safeFilename);

  const sendPngFromBuffer = async (inputBuf: Buffer): Promise<void> => {
    try {
      const pngBuffer = await sharp(inputBuf)
        .resize(1200, 630, { fit: 'cover' })
        .png({ quality: 90 })
        .toBuffer();
      res.writeHead(200, {
        'Content-Type': 'image/png',
        'Content-Length': pngBuffer.length,
        'Cache-Control': 'public, max-age=31536000',
      });
      res.end(pngBuffer);
    } catch {
      const fallbackPng = path.join(process.cwd(), 'public', 'redstream_blog_cover.png');
      if (fs.existsSync(fallbackPng)) {
        res.setHeader('Content-Type', 'image/png');
        res.setHeader('Cache-Control', 'public, max-age=31536000');
        res.sendFile(fallbackPng);
        return;
      }
      res.status(500).send('Image rasterization error');
    }
  };

  try {
    // 1. Check disk cache in src/content/blog/images first
    const imagesDir = path.join(process.cwd(), 'src', 'content', 'blog', 'images');
    const diskCandidates = [safeFilename, `${slug}.png`, `${slug}.jpg`, `${slug}.webp`, `${slug}.svg`];
    for (const candidate of diskCandidates) {
      const candidatePath = path.join(imagesDir, candidate);
      if (fs.existsSync(candidatePath) && fs.statSync(candidatePath).isFile()) {
        const ext = path.extname(candidate).toLowerCase();
        if (wantsPng && ext !== '.png') {
          const rawBuf = fs.readFileSync(candidatePath);
          await sendPngFromBuffer(rawBuf);
          return;
        }
        const mime =
          ext === '.svg'
            ? 'image/svg+xml'
            : ext === '.webp'
            ? 'image/webp'
            : ext === '.png'
            ? 'image/png'
            : 'image/jpeg';
        res.setHeader('Content-Type', mime);
        res.setHeader('Cache-Control', 'public, max-age=31536000');
        res.sendFile(candidatePath);
        return;
      }
    }

    // 2. Fall back to post metadata or dynamically generate editorial SVG cover
    const post = await getBlogPostBySlug(slug);
    let imgData = post?.cover_image;

    if (!imgData || imgData.includes('/api/seo/images/')) {
      imgData = generateSvgThumbnail(post?.title || slug.replace(/-/g, ' '), post?.description || '', post?.tags || []);
    }

    if (!imgData.startsWith('data:image')) {
      // Handle local /public static SVG paths cleanly when PNG is requested for Rich Results
      if (wantsPng && imgData.startsWith('/')) {
        const publicAssetPath = path.join(process.cwd(), 'public', imgData.replace(/^\/+/, ''));
        if (fs.existsSync(publicAssetPath) && fs.statSync(publicAssetPath).isFile()) {
          await sendPngFromBuffer(fs.readFileSync(publicAssetPath));
          return;
        }
      }
      res.redirect(imgData);
      return;
    }

    const isSvg = imgData.includes('svg+xml');
    const base64Data = imgData.replace(/^data:image\/\w+(\+xml)?;base64,/, '');
    const imgBuffer = Buffer.from(base64Data, 'base64');

    if (wantsPng && isSvg) {
      await sendPngFromBuffer(imgBuffer);
      return;
    }

    const contentType = isSvg ? 'image/svg+xml' : imgData.includes('image/png') ? 'image/png' : 'image/jpeg';
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': imgBuffer.length,
      'Cache-Control': 'public, max-age=31536000',
    });
    res.end(imgBuffer);
  } catch (error) {
    console.error('[SEO Routes] Image route error:', error);
    res.status(500).send('Internal Server Error');
  }
});

// PUT /blog-posts/:id - Protected endpoint to edit a blog post
router.put('/blog-posts/:id', adminAuthMiddleware, async (req: Request, res: Response) => {
  const { id } = req.params;
  const { title, content, slug, lang, description, tags, status, cover_image } = req.body;
  try {
    const updated = await updateBlogPost(id, {
      title,
      content,
      slug,
      lang,
      description,
      tags,
      status,
      cover_image,
    });
    if (!updated) {
      res.status(404).json({ success: false, message: 'Blog post not found' });
      return;
    }
    if (updated.status !== 'draft') {
      const postLang = updated.lang || 'en';
      void pingRapidIndexing([
        `${BASE_ORIGIN}/${postLang}/blog/${updated.slug}`,
        `${BASE_ORIGIN}/${postLang}/blog`,
      ]);
    }
    res.json({ success: true, post: updated, message: 'Post updated successfully' });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('[SEO Routes] Error updating blog post:', msg);
    res.status(500).json({ success: false, message: 'Failed to update blog post' });
  }
});

// DELETE /blog-posts/:id - Protected endpoint to delete a blog post
router.delete('/blog-posts/:id', adminAuthMiddleware, async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const deleted = await deleteBlogPost(id);
    if (!deleted) {
      res.status(404).json({ success: false, message: 'Blog post not found' });
      return;
    }
    res.json({ success: true, message: 'Blog post deleted successfully' });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('[SEO Routes] Error deleting blog post:', msg);
    res.status(500).json({ success: false, message: 'Failed to delete blog post' });
  }
});

export default router;

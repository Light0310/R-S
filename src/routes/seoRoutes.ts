import { generateSvgThumbnail } from '../services/imageGenerator';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { Router, Request, Response, NextFunction } from 'express';
import { executeSearchIntegration, getStoredSeoResults, pool } from '../controllers/seoController';
import { executeAutoContentGeneration, normalizeLanguage } from '../services/contentGenerator';
import { getAllBlogPosts, getBlogPostBySlug, updateBlogPost, deleteBlogPost } from '../services/blogStorage';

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
    const result = await executeAutoContentGeneration(customQuery, targetLang);
    if (!result.success) {
      res.status(400).json(result);
      return;
    }
    res.json(result);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('[SEO Routes] Error in generate-content endpoint:', msg);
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

// POST /add-query - Protected endpoint to manually add a search query to the queue
router.post('/add-query', adminAuthMiddleware, async (req: Request, res: Response) => {
  const { searchQuery } = req.body;

  if (!searchQuery || typeof searchQuery !== 'string' || !searchQuery.trim()) {
    res.status(400).json({ success: false, message: 'Invalid or missing searchQuery' });
    return;
  }

  try {
    if (process.env.SQL_HOST) {
      const insertRes = await pool.query(
        `INSERT INTO search_queries (query_string, status) VALUES ($1, 'pending') RETURNING *`,
        [searchQuery.trim()]
      );

      res.json({ success: true, message: 'Query added successfully', query: insertRes.rows[0] });
      return;
    }

    res.json({
      success: true,
      message: 'Query noted (Postgres SQL_HOST not active; AI generator can still run directly from topic)',
      query: { id: Date.now(), query_string: searchQuery.trim(), status: 'pending', created_at: new Date().toISOString() },
    });
  } catch (error: unknown) {
    const errObj = error as { message?: string; code?: string };
    console.error('[SEO Routes] Error adding query:', errObj.message);
    if (errObj.code === '23505') {
      res.status(409).json({ success: false, message: 'Query already exists in queue' });
      return;
    }
    res.status(500).json({ success: false, message: 'Failed to add query' });
  }
});

// GET /blog-posts - Public endpoint to retrieve blog posts (optional ?lang=en|all)
router.get('/blog-posts', async (req: Request, res: Response) => {
  try {
    const langParam = typeof req.query.lang === 'string' ? req.query.lang : 'en';
    const posts = await getAllBlogPosts(langParam);
    const publishedPosts = posts.filter(p => p.status !== 'draft');
    res.json({ success: true, posts: publishedPosts });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('[SEO Routes] Error fetching blog posts:', msg);
    res.status(500).json({ success: false, message: 'Failed to fetch blog posts', posts: [] });
  }
});

// GET /blog-posts/:slug - Public endpoint to retrieve a single blog post by slug (optional ?lang=en)
router.get('/blog-posts/:slug', async (req: Request, res: Response) => {
  const { slug } = req.params;
  const langParam = typeof req.query.lang === 'string' ? req.query.lang : undefined;
  try {
    const post = await getBlogPostBySlug(slug, langParam);
    if (!post) {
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

// GET /images/:filename - Serves both :slug.svg and :slug.jpg cover images cleanly
router.get('/images/:filename', async (req: Request, res: Response) => {
  const { filename } = req.params;
  const safeFilename = path.basename(filename);
  const slug = safeFilename.replace(/\.(svg|jpg|jpeg|png|webp)$/i, '');

  try {
    // 1. Check disk cache in src/content/blog/images first
    const imagesDir = path.join(process.cwd(), 'src', 'content', 'blog', 'images');
    const diskCandidates = [safeFilename, `${slug}.svg`, `${slug}.jpg`, `${slug}.webp`];
    for (const candidate of diskCandidates) {
      const candidatePath = path.join(imagesDir, candidate);
      if (fs.existsSync(candidatePath) && fs.statSync(candidatePath).isFile()) {
        const ext = path.extname(candidate).toLowerCase();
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
      res.redirect(imgData);
      return;
    }

    const isSvg = imgData.includes('svg+xml');
    const contentType = isSvg ? 'image/svg+xml' : 'image/jpeg';
    const base64Data = imgData.replace(/^data:image\/\w+(\+xml)?;base64,/, '');
    const imgBuffer = Buffer.from(base64Data, 'base64');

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

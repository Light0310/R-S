import { db, getAdminDb } from './firebaseAdmin';
import { collection, doc, getDocs, query, where, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import fs from 'fs';
import path from 'path';

export interface BlogPostItem {
  id?: number | string;
  title: string;
  slug: string;
  lang?: string;
  content: string;
  description: string;
  tags: string[];
  author?: string;
  date?: string;
  status: 'published' | 'draft';
  created_at: string;
  cover_image?: string;
}

const BLOG_ROOT_DIR = path.join(process.cwd(), 'src', 'content', 'blog');
const BLOG_EN_DIR = path.join(BLOG_ROOT_DIR, 'en');
const BLOG_IMAGES_DIR = path.join(BLOG_ROOT_DIR, 'images');
const DYNAMIC_JSON_PATH = path.join(process.cwd(), 'src', 'content', 'dynamic_posts.json');

const SUPPORTED_LANGS = ['en', 'ar', 'es', 'nl', 'fr', 'ru', 'de'] as const;

function ensureDirectories() {
  if (!fs.existsSync(BLOG_IMAGES_DIR)) fs.mkdirSync(BLOG_IMAGES_DIR, { recursive: true });
  if (!fs.existsSync(BLOG_EN_DIR)) fs.mkdirSync(BLOG_EN_DIR, { recursive: true });
  const contentDir = path.join(process.cwd(), 'src', 'content');
  if (!fs.existsSync(contentDir)) fs.mkdirSync(contentDir, { recursive: true });
}

function normalizeCoverImagePath(cover: string | undefined): string | undefined {
  if (!cover) return undefined;
  return cover
    .replace('/ultimate_streaming_setup_guide.svg', '/ultimate_iptv_setup_guide.svg')
    .replace('/samsung_streaming_guide.svg', '/samsung_iptv_guide.svg')
    .replace('/1000148211-iptv-france.webp', '/1000148211-streaming-france.webp');
}

export function formatMarkdownWithFrontmatter(post: {
  title: string;
  date: string;
  author: string;
  tags: string[];
  description: string;
  content: string;
  status?: 'published' | 'draft';
  coverImage?: string;
}): string {
  const cleanTitle = post.title.replace(/"/g, '\\"');
  const cleanDesc = post.description.replace(/"/g, '\\"');
  const tagsFormatted = JSON.stringify(post.tags || ['streaming', '4k']);
  const cover = post.coverImage || '/redstream_blog_cover.svg';
  const statusLine = post.status === 'draft' ? `\nstatus: "draft"` : '';

  return `---
title: "${cleanTitle}"
date: "${post.date}"
author: "${post.author || 'RedStream Expert'}"
tags: ${tagsFormatted}
description: "${cleanDesc}"
cover_image: "${cover}"${statusLine}
---

${post.content.trim()}
`;
}

export function parseMarkdownFile(rawContent: string, slug: string, lang: string = 'en', mtime?: Date): BlogPostItem {
  const frontmatterRegex = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/;
  const match = rawContent.match(frontmatterRegex);

  const defaultDate = mtime ? mtime.toISOString().split('T')[0] : new Date().toISOString().split('T')[0];

  if (!match) {
    return {
      id: slug,
      title: slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      slug,
      lang,
      content: rawContent,
      description: '',
      tags: ['streaming', 'guide'],
      author: 'RedStream Expert',
      date: defaultDate,
      status: 'published',
      created_at: mtime ? mtime.toISOString() : new Date().toISOString(),
    };
  }

  const yamlBlock = match[1];
  const content = match[2].trim();

  let title = 'Untitled Guide';
  let date = defaultDate;
  let author = 'RedStream Expert';
  let description = '';
  let tags: string[] = ['streaming'];
  let cover_image: string | undefined;
  let status: 'published' | 'draft' = 'published';

  yamlBlock.split('\n').forEach((line) => {
    const colonIndex = line.indexOf(':');
    if (colonIndex > -1) {
      const key = line.slice(0, colonIndex).trim();
      let val = line.slice(colonIndex + 1).trim();

      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }

      if (key === 'title') title = val;
      if (key === 'date') date = val;
      if (key === 'author') author = val;
      if (key === 'description') description = val;
      if (key === 'status' && val === 'draft') status = 'draft';
      if (key === 'cover_image' || key === 'coverImage') cover_image = normalizeCoverImagePath(val);
      if (key === 'tags') {
        try {
          if (val.startsWith('[') && val.endsWith(']')) {
            tags = JSON.parse(val);
          } else {
            tags = val.split(',').map(t => t.trim().replace(/['"]/g, '')).filter(Boolean);
          }
        } catch {
          tags = val.replace(/[\[\]"]/g, '').split(',').map(t => t.trim()).filter(Boolean);
        }
      }
    }
  });

  return {
    id: lang === 'en' ? slug : `${lang}-${slug}`,
    title,
    slug,
    lang,
    content,
    description,
    tags,
    author,
    date,
    status,
    created_at: mtime ? mtime.toISOString() : new Date(date).toISOString(),
    cover_image,
  };
}

function readDynamicJson(): BlogPostItem[] {
  try {
    if (fs.existsSync(DYNAMIC_JSON_PATH)) {
      const data = fs.readFileSync(DYNAMIC_JSON_PATH, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('[BlogStorage] Error reading dynamic JSON:', err);
  }
  return [];
}

function writeDynamicJson(posts: BlogPostItem[]) {
  try {
    ensureDirectories();
    fs.writeFileSync(DYNAMIC_JSON_PATH, JSON.stringify(posts, null, 2), 'utf-8');
  } catch (err) {
    console.error('[BlogStorage] Error writing dynamic JSON:', err);
  }
}

function saveDataUriCoverToDisk(slug: string, coverDataUri: string): string {
  const isSvg = coverDataUri.includes('svg+xml');
  const ext = isSvg ? 'svg' : 'jpg';
  const base64Data = coverDataUri.replace(/^data:image\/\w+(\+xml)?;base64,/, '');
  const imgBuffer = Buffer.from(base64Data, 'base64');
  fs.writeFileSync(path.join(BLOG_IMAGES_DIR, `${slug}.${ext}`), imgBuffer);
  return `/api/seo/images/${slug}.${ext}`;
}

/**
 * Retrieve all blog posts by merging:
 * 1. Static Markdown files (all langs when lang='all', or specific lang, defaulting to 'en')
 * 2. Dynamic JSON cache
 * 3. Firestore `blog_posts` (takes precedence for dynamic updates)
 */
export async function getAllBlogPosts(filterLang: string = 'en', includeDrafts: boolean = false): Promise<BlogPostItem[]> {
  ensureDirectories();
  const postsMap = new Map<string, BlogPostItem>();
  const langsToRead = filterLang === 'all' ? [...SUPPORTED_LANGS] : [filterLang];

  // 1. Load static Markdown files
  for (const lang of langsToRead) {
    const langDir = path.join(BLOG_ROOT_DIR, lang);
    try {
      if (fs.existsSync(langDir)) {
        const files = fs.readdirSync(langDir);
        for (const file of files) {
          if (file.endsWith('.md')) {
            const slug = file.replace('.md', '');
            const filePath = path.join(langDir, file);
            const raw = fs.readFileSync(filePath, 'utf-8');
            const stats = fs.statSync(filePath);
            const post = parseMarkdownFile(raw, slug, lang, stats.mtime);
            postsMap.set(`${lang}:${slug}`, post);
          }
        }
      }
    } catch (err) {
      console.error(`[BlogStorage] Error reading ${lang} markdown files:`, err);
    }
  }

  // 2. Load from Dynamic JSON
  const jsonPosts = readDynamicJson();
  for (const post of jsonPosts) {
    const postLang = post.lang || 'en';
    if (filterLang !== 'all' && postLang !== filterLang) continue;
    const key = `${postLang}:${post.slug}`;
    if (!postsMap.has(key)) {
      postsMap.set(key, {
        ...post,
        lang: postLang,
        cover_image: normalizeCoverImagePath(post.cover_image),
      });
    }
  }

  // 3. Load from Firestore (Admin SDK if configured, else Web SDK filtered to status == 'published')
  try {
    const adminDb = getAdminDb();
    if (adminDb) {
      const snapshot = await adminDb.collection('blog_posts').get();
      snapshot.forEach(docSnap => {
        const data = docSnap.data();
        const postLang = (data.lang as string) || 'en';
        if (filterLang !== 'all' && postLang !== filterLang) return;
        const slug = (data.slug as string) || docSnap.id;
        const key = `${postLang}:${slug}`;

        postsMap.set(key, {
          id: docSnap.id,
          title: data.title,
          slug,
          lang: postLang,
          content: data.content,
          description: data.description || '',
          tags: Array.isArray(data.tags) ? data.tags : data.tags ? [String(data.tags)] : ['streaming'],
          author: data.author || 'RedStream Expert',
          date:
            data.date ||
            (data.created_at ? new Date(data.created_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]),
          status: data.status || 'published',
          created_at: data.created_at || new Date().toISOString(),
          cover_image: normalizeCoverImagePath(data.cover_image || undefined),
        });
      });
    } else {
      let snapshot;
      if (includeDrafts) {
        try {
          snapshot = await getDocs(collection(db, 'blog_posts'));
        } catch {
          const q = query(collection(db, 'blog_posts'), where('status', '==', 'published'));
          snapshot = await getDocs(q);
        }
      } else {
        const q = query(collection(db, 'blog_posts'), where('status', '==', 'published'));
        snapshot = await getDocs(q);
      }
      snapshot.forEach(docSnap => {
        const data = docSnap.data();
        const postLang = (data.lang as string) || 'en';
        if (filterLang !== 'all' && postLang !== filterLang) return;
        const slug = (data.slug as string) || docSnap.id;
        const key = `${postLang}:${slug}`;

        postsMap.set(key, {
          id: docSnap.id,
          title: data.title,
          slug,
          lang: postLang,
          content: data.content,
          description: data.description || '',
          tags: Array.isArray(data.tags) ? data.tags : data.tags ? [String(data.tags)] : ['streaming'],
          author: data.author || 'RedStream Expert',
          date:
            data.date ||
            (data.created_at ? new Date(data.created_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]),
          status: data.status || 'published',
          created_at: data.created_at || new Date().toISOString(),
          cover_image: normalizeCoverImagePath(data.cover_image || undefined),
        });
      });
    }
  } catch (err) {
    console.error('[BlogStorage] Error reading from Firestore:', err);
  }

  const allPosts = Array.from(postsMap.values()).filter(p => includeDrafts || p.status !== 'draft');
  return allPosts.sort(
    (a, b) => new Date(b.date || b.created_at || 0).getTime() - new Date(a.date || a.created_at || 0).getTime()
  );
}

export async function getBlogPostBySlug(slug: string, lang?: string, includeDrafts: boolean = false): Promise<BlogPostItem | null> {
  const all = await getAllBlogPosts(lang || 'all', includeDrafts);
  if (lang) {
    const exact = all.find(p => p.slug === slug && (p.lang || 'en') === lang);
    if (exact) return exact;
  }
  return all.find(p => p.slug === slug) || null;
}

export async function saveBlogPost(post: {
  title: string;
  slug: string;
  lang?: string;
  content: string;
  description: string;
  tags: string[];
  author?: string;
  date?: string;
  status?: 'published' | 'draft';
  cover_image?: string;
}): Promise<BlogPostItem> {
  ensureDirectories();

  const lang = post.lang || 'en';
  const date = post.date || new Date().toISOString().split('T')[0];
  const author = post.author || 'RedStream Expert';
  const status = post.status || 'published';
  const cleanSlug = post.slug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const fullPost: BlogPostItem = {
    id: cleanSlug,
    title: post.title,
    slug: cleanSlug,
    lang,
    content: post.content,
    description: post.description,
    tags: post.tags || ['streaming'],
    author,
    date,
    status,
    created_at: new Date().toISOString(),
    cover_image: normalizeCoverImagePath(post.cover_image),
  };

  // 1. Save Cover & Markdown File
  try {
    let finalCoverImage = fullPost.cover_image;
    if (post.cover_image?.startsWith('data:image')) {
      finalCoverImage = saveDataUriCoverToDisk(cleanSlug, post.cover_image);
      fullPost.cover_image = finalCoverImage;
    }

    const langDir = path.join(BLOG_ROOT_DIR, lang);
    if (!fs.existsSync(langDir)) fs.mkdirSync(langDir, { recursive: true });

    const mdContent = formatMarkdownWithFrontmatter({
      title: fullPost.title,
      date: fullPost.date!,
      author: fullPost.author!,
      tags: fullPost.tags,
      description: fullPost.description,
      content: fullPost.content,
      status: fullPost.status,
      coverImage: finalCoverImage,
    });
    const filePath = path.join(langDir, `${cleanSlug}.md`);
    fs.writeFileSync(filePath, mdContent, 'utf-8');
    console.log(`[BlogStorage] Saved markdown file to: ${filePath}`);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[BlogStorage] Failed to save markdown file:', msg);
  }

  // 2. Update Dynamic JSON
  try {
    const currentJson = readDynamicJson().filter(p => !(p.slug === cleanSlug && (p.lang || 'en') === lang));
    currentJson.unshift(fullPost);
    writeDynamicJson(currentJson);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[BlogStorage] Failed to save to dynamic JSON:', msg);
  }

  // 3. Save to Firestore (Admin SDK preferred, Web SDK fallback)
  try {
    const docId = lang === 'en' ? cleanSlug : `${lang}-${cleanSlug}`;
    const payload = {
      title: fullPost.title,
      slug: fullPost.slug,
      lang: fullPost.lang,
      content: fullPost.content,
      description: fullPost.description,
      tags: fullPost.tags,
      status: fullPost.status,
      cover_image: fullPost.cover_image || null,
      created_at: fullPost.created_at,
      author: fullPost.author,
      date: fullPost.date,
    };
    const adminDb = getAdminDb();
    if (adminDb) {
      await adminDb.collection('blog_posts').doc(docId).set(payload, { merge: true });
    } else {
      await setDoc(doc(db, 'blog_posts', docId), payload, { merge: true });
    }
    fullPost.id = docId;
  } catch (err) {
    console.error('[BlogStorage] Firestore insert error:', err);
  }

  return fullPost;
}

export async function updateBlogPost(
  idOrSlug: string | number,
  updates: {
    title: string;
    slug: string;
    lang?: string;
    content: string;
    description: string;
    tags: string[];
    status?: 'published' | 'draft';
    cover_image?: string;
  }
): Promise<BlogPostItem | null> {
  ensureDirectories();
  const all = await getAllBlogPosts('all', true);
  const existing = all.find(p => p.id == idOrSlug || p.slug === String(idOrSlug));

  if (!existing) {
    return saveBlogPost(updates);
  }

  const lang = updates.lang || existing.lang || 'en';
  const oldSlug = existing.slug;
  const newSlug = updates.slug ? updates.slug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : oldSlug;

  existing.title = updates.title || existing.title;
  existing.slug = newSlug;
  existing.lang = lang;
  existing.content = updates.content || existing.content;
  existing.description = updates.description !== undefined ? updates.description : existing.description;
  existing.tags = updates.tags || existing.tags;
  if (updates.status) existing.status = updates.status;
  if (updates.cover_image !== undefined) {
    existing.cover_image = normalizeCoverImagePath(updates.cover_image);
  }

  try {
    const langDir = path.join(BLOG_ROOT_DIR, lang);
    if (!fs.existsSync(langDir)) fs.mkdirSync(langDir, { recursive: true });
    const oldFilePath = path.join(langDir, `${oldSlug}.md`);
    const newFilePath = path.join(langDir, `${newSlug}.md`);

    if (oldSlug !== newSlug && fs.existsSync(oldFilePath)) {
      fs.unlinkSync(oldFilePath);
    }

    if (updates.cover_image?.startsWith('data:image')) {
      existing.cover_image = saveDataUriCoverToDisk(newSlug, updates.cover_image);
    }

    const mdContent = formatMarkdownWithFrontmatter({
      title: existing.title,
      date: existing.date || new Date().toISOString().split('T')[0],
      author: existing.author || 'RedStream Expert',
      tags: existing.tags,
      description: existing.description,
      content: existing.content,
      status: existing.status,
      coverImage: existing.cover_image,
    });
    fs.writeFileSync(newFilePath, mdContent, 'utf-8');
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[BlogStorage] Error updating markdown file:', msg);
  }

  try {
    const jsonList = readDynamicJson().filter(p => p.slug !== oldSlug && p.slug !== newSlug);
    jsonList.unshift(existing);
    writeDynamicJson(jsonList);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[BlogStorage] Error updating JSON:', msg);
  }

  try {
    const docId = String(existing.id || oldSlug);
    const newDocId = lang === 'en' ? newSlug : `${lang}-${newSlug}`;
    const adminDb = getAdminDb();
    if (adminDb) {
      if (docId !== newDocId) {
        await adminDb.collection('blog_posts').doc(newDocId).set({
          title: existing.title,
          slug: existing.slug,
          lang,
          content: existing.content,
          description: existing.description,
          tags: existing.tags,
          status: existing.status,
          cover_image: existing.cover_image || null,
          created_at: existing.created_at,
          author: existing.author,
          date: existing.date,
        });
        await adminDb.collection('blog_posts').doc(docId).delete();
      } else {
        await adminDb.collection('blog_posts').doc(docId).update({
          title: existing.title,
          lang,
          content: existing.content,
          description: existing.description,
          tags: existing.tags,
          status: existing.status,
          cover_image: existing.cover_image || null,
        });
      }
    } else {
      const docRef = doc(db, 'blog_posts', docId);
      if (docId !== newDocId) {
        await setDoc(doc(db, 'blog_posts', newDocId), {
          title: existing.title,
          slug: existing.slug,
          lang,
          content: existing.content,
          description: existing.description,
          tags: existing.tags,
          status: existing.status,
          cover_image: existing.cover_image || null,
          created_at: existing.created_at,
          author: existing.author,
          date: existing.date,
        });
        await deleteDoc(docRef);
      } else {
        await updateDoc(docRef, {
          title: existing.title,
          lang,
          content: existing.content,
          description: existing.description,
          tags: existing.tags,
          status: existing.status,
          cover_image: existing.cover_image || null,
        });
      }
    }
  } catch (err) {
    console.error('[BlogStorage] Firestore update error:', err);
  }

  return existing;
}

export async function deleteBlogPost(idOrSlug: string | number): Promise<boolean> {
  ensureDirectories();
  const all = await getAllBlogPosts('all', true);
  const post = all.find(p => p.id == idOrSlug || p.slug === String(idOrSlug));

  if (!post) {
    return false;
  }

  const slug = post.slug;
  const lang = post.lang || 'en';

  try {
    const filePath = path.join(BLOG_ROOT_DIR, lang, `${slug}.md`);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`[BlogStorage] Deleted file: ${filePath}`);
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[BlogStorage] Error deleting markdown file:', msg);
  }

  try {
    const jsonList = readDynamicJson().filter(p => !(p.slug === slug && (p.lang || 'en') === lang));
    writeDynamicJson(jsonList);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[BlogStorage] Error updating JSON on delete:', msg);
  }

  try {
    const docId = String(post.id || slug);
    const adminDb = getAdminDb();
    if (adminDb) {
      await adminDb.collection('blog_posts').doc(docId).delete();
    } else {
      await deleteDoc(doc(db, 'blog_posts', docId));
    }
  } catch (err) {
    console.error('[BlogStorage] Firestore delete error:', err);
  }

  return true;
}

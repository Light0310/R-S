import cron from 'node-cron';
import axios from 'axios';
import { pool } from '../controllers/seoController';
import {
  executeAutoContentGeneration,
  SUPPORTED_LANGUAGES,
} from '../services/contentGenerator';
import { Language } from '../types';

let isJobRunning = false;

/**
 * Optionally fetches and stores SERP link targets when both SQL_HOST and SERPAPI_KEY are configured.
 */
async function processNextPendingQuery(): Promise<{ processed: boolean; query?: string; insertedCount?: number; error?: string }> {
  if (!process.env.SQL_HOST || !process.env.SERPAPI_KEY) {
    return { processed: false };
  }

  const client = await pool.connect();
  try {
    const queryRes = await client.query(
      'SELECT id, query_string FROM search_queries WHERE status = $1 LIMIT 1',
      ['pending']
    );

    if (queryRes.rows.length === 0) {
      return { processed: false };
    }

    const { id, query_string } = queryRes.rows[0];
    console.log(`[SEO Cron] Executing Google Search via SerpApi for query: "${query_string}"`);

    const serpResponse = await axios.get('https://serpapi.com/search', {
      params: {
        engine: 'google',
        q: query_string,
        api_key: process.env.SERPAPI_KEY,
      },
      timeout: 15000,
    });

    const organicResults = serpResponse.data.organic_results || [];

    if (organicResults.length === 0) {
      await client.query('UPDATE search_queries SET status = $1 WHERE id = $2', ['no_results', id]);
      return { processed: true, query: query_string, insertedCount: 0 };
    }

    let insertedCount = 0;
    await client.query('BEGIN');

    try {
      for (const result of organicResults) {
        const { link, title, snippet } = result;
        if (!link) continue;

        const insertQuery = `
          INSERT INTO link_targets (url, title, snippet, source_query_id)
          VALUES ($1, $2, $3, $4)
          ON CONFLICT (url) DO NOTHING
        `;
        const insertRes = await client.query(insertQuery, [link, title, snippet, id]);
        if (insertRes.rowCount && insertRes.rowCount > 0) {
          insertedCount++;
        }
      }

      await client.query('UPDATE search_queries SET status = $1 WHERE id = $2', ['completed', id]);
      await client.query('COMMIT');
    } catch (transactionError) {
      await client.query('ROLLBACK');
      throw transactionError;
    }

    return { processed: true, query: query_string, insertedCount };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return { processed: false, error: msg };
  } finally {
    client.release();
  }
}

/**
 * Initializes the background cron scheduler:
 * - Every 6 hours: optional SerpAPI query enrichment (if SQL_HOST + SERPAPI_KEY exist)
 * - Every 24 hours (at 03:00 UTC): optional auto-blog generation when AUTO_BLOG_CRON=true & GEMINI_API_KEY is set
 */
export function initCronScheduler() {
  console.log('[SEO Cron] Initializing background SEO & Content scheduler...');

  cron.schedule('0 */6 * * *', async () => {
    if (isJobRunning) {
      console.warn('[SEO Cron] SERP job skipped - previous task still running');
      return;
    }
    if (!process.env.SQL_HOST || !process.env.SERPAPI_KEY) {
      return;
    }

    isJobRunning = true;
    try {
      const result = await processNextPendingQuery();
      if (result.error) {
        console.error(`[SEO Cron] SERP task error: ${result.error}`);
      } else if (result.processed) {
        console.log(
          `[SEO Cron] Processed SERP query "${result.query}" (${result.insertedCount} new links).`
        );
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`[SEO Cron] Unexpected SERP error: ${msg}`);
    } finally {
      isJobRunning = false;
    }
  });

  // Daily automated article generation (enable by setting AUTO_BLOG_CRON=true in environment)
  cron.schedule('0 3 * * *', async () => {
    if (process.env.AUTO_BLOG_CRON !== 'true' || !process.env.GEMINI_API_KEY) {
      return;
    }
    if (isJobRunning) {
      console.warn('[SEO Cron] Auto-blog skipped - previous task still running');
      return;
    }

    isJobRunning = true;
    const configuredLangs = (process.env.AUTO_BLOG_LANGS || 'en,fr')
      .split(',')
      .map(s => s.trim().toLowerCase())
      .filter((s): s is Language => (SUPPORTED_LANGUAGES as readonly string[]).includes(s));
    const activeLangs: readonly Language[] = configuredLangs.length > 0 ? configuredLangs : ['en', 'fr'];
    const dayIndex = Math.floor(Date.now() / 86_400_000);
    const targetLang = activeLangs[dayIndex % activeLangs.length];

    console.log(`[SEO Cron] Daily automated AI article generation started (lang: ${targetLang})...`);
    try {
      const result = await executeAutoContentGeneration(undefined, targetLang);
      console.log(`[SEO Cron] Auto-blog result: ${result.message}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`[SEO Cron] Auto-blog generation error: ${msg}`);
    } finally {
      isJobRunning = false;
    }
  });

  console.log('[SEO Cron] Background scheduler active.');
}

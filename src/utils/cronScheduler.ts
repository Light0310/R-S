import cron from 'node-cron';
import {
  executeAutoContentGeneration,
  SUPPORTED_LANGUAGES,
} from '../services/contentGenerator';
import {
  getCronMetaState,
  researchSeoQuery,
  updateCronMetaState,
} from '../services/seoQueue';
import { pingRapidIndexing } from '../services/indexingService';
import { BASE_ORIGIN } from './schemaBuilder';
import { Language } from '../types';

let isJobRunning = false;
const TWENTY_HOURS_MS = 20 * 60 * 60 * 1000;

export function pickScheduledLanguage(): Language {
  const configuredLangs = (process.env.AUTO_BLOG_LANGS || 'en,fr')
    .split(',')
    .map(s => s.trim().toLowerCase())
    .filter((s): s is Language => (SUPPORTED_LANGUAGES as readonly string[]).includes(s));
  const activeLangs: readonly Language[] = configuredLangs.length > 0 ? configuredLangs : ['en', 'fr'];
  const dayIndex = Math.floor(Date.now() / 86_400_000);
  return activeLangs[dayIndex % activeLangs.length];
}

/**
 * Runs at most one scheduled AI blog generation per ~20 hours when AUTO_BLOG_CRON=true,
 * preventing duplicate daily posts across container restarts or Free-tier wakeups.
 */
export async function runScheduledSeoPipeline(force = false): Promise<{
  executed: boolean;
  message: string;
}> {
  if (!force && process.env.AUTO_BLOG_CRON !== 'true') {
    return { executed: false, message: 'AUTO_BLOG_CRON is disabled.' };
  }
  if (!process.env.GEMINI_API_KEY) {
    return { executed: false, message: 'GEMINI_API_KEY is missing.' };
  }
  if (isJobRunning) {
    return { executed: false, message: 'Previous scheduled SEO job is still running.' };
  }

  isJobRunning = true;
  try {
    if (!force) {
      const meta = await getCronMetaState();
      if (meta.last_auto_run_at) {
        const elapsed = Date.now() - new Date(meta.last_auto_run_at).getTime();
        if (elapsed < TWENTY_HOURS_MS) {
          return {
            executed: false,
            message: `Cooldown active (last run ${(elapsed / 3_600_000).toFixed(1)}h ago).`,
          };
        }
      }
    }

    // Step 1: Optionally enrich next pending keyword via SerpAPI before writing
    if (process.env.SERPAPI_KEY) {
      try {
        const serpRes = await researchSeoQuery();
        if (serpRes.processed) {
          console.log(`[SEO Cron] SerpAPI pre-research: ${serpRes.message}`);
        }
      } catch (serpErr: unknown) {
        const msg = serpErr instanceof Error ? serpErr.message : String(serpErr);
        console.warn('[SEO Cron] SerpAPI enrichment skipped:', msg);
      }
    }

    // Step 2: Generate article (safe 'draft' mode by default unless AUTO_BLOG_STATUS=published)
    const targetLang = pickScheduledLanguage();
    const autoStatus: 'published' | 'draft' =
      process.env.AUTO_BLOG_STATUS === 'published' ? 'published' : 'draft';

    console.log(`[SEO Cron] Running AI generation (lang=${targetLang}, status=${autoStatus})...`);
    const result = await executeAutoContentGeneration(undefined, targetLang, autoStatus);

    if (result.success && result.post && autoStatus === 'published') {
      const pLang = result.post.lang || targetLang;
      void pingRapidIndexing([
        `${BASE_ORIGIN}/${pLang}/blog/${result.post.slug}`,
        `${BASE_ORIGIN}/${pLang}/blog`,
        `${BASE_ORIGIN}/`,
      ]);
    }

    await updateCronMetaState({
      last_auto_run_at: new Date().toISOString(),
      last_lang: (result.post?.lang as Language) || targetLang,
      last_slug: result.post?.slug || '',
      last_status: result.success ? autoStatus : 'failed',
      last_error: result.success ? '' : result.message,
    });

    return {
      executed: true,
      message: result.message,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`[SEO Cron] Pipeline error: ${msg}`);
    return { executed: true, message: msg };
  } finally {
    isJobRunning = false;
  }
}

/**
 * Initializes the background SEO & AI Blog scheduler.
 * Uses 0 3 * * * primary run plus 6-hour catch-up check guarded by 20h Firestore cooldown
 * so Free-tier Render instances that sleep overnight catch up cleanly without double-posting.
 */
export function initCronScheduler(): void {
  console.log('[SEO Cron] Initializing background SEO & Content scheduler...');

  cron.schedule('0 3 * * *', async () => {
    const res = await runScheduledSeoPipeline(false);
    if (res.executed) {
      console.log(`[SEO Cron] Daily 03:00 run: ${res.message}`);
    }
  });

  cron.schedule('0 */6 * * *', async () => {
    const res = await runScheduledSeoPipeline(false);
    if (res.executed) {
      console.log(`[SEO Cron] Catch-up run: ${res.message}`);
    }
  });

  console.log('[SEO Cron] Background scheduler active.');
}

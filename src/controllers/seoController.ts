import { Request, Response } from 'express';
import {
  getSeoQueueData,
  initializeSeoQueue,
  researchSeoQuery,
} from '../services/seoQueue';

/**
 * Initializes the Firestore-backed SEO keyword queue with curated starter topics if empty.
 */
export const initializeDatabase = async (): Promise<void> => {
  await initializeSeoQueue();
};

/**
 * Controller to execute SerpAPI competitor & "People Also Ask" extraction
 * for a queued keyword (or the oldest pending keyword).
 */
export const executeSearchIntegration = async (req: Request, res: Response): Promise<void> => {
  try {
    const queryId = typeof req.body?.queryId === 'string' ? req.body.queryId.trim() : undefined;
    const result = await researchSeoQuery(queryId);

    if (!result.success) {
      res.status(result.message.includes('missing') ? 400 : 502).json(result);
      return;
    }

    res.json(result);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('[SEO Controller] Error executing search integration:', msg);
    res.status(500).json({ success: false, message: msg });
  }
};

/**
 * Controller to fetch all stored SEO keywords & competitor link targets from Firestore.
 */
export const getStoredSeoResults = async (_req: Request, res: Response): Promise<void> => {
  try {
    const data = await getSeoQueueData();
    res.status(200).json(data);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('[SEO Controller] Error fetching stored results:', msg);
    res.status(500).json({
      message: 'Failed to fetch stored SEO results',
      links: [],
      queries: [],
      backlinks: [],
    });
  }
};

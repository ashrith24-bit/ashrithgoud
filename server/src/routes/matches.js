import { Router } from 'express';
import { z } from 'zod';
import { optionalAuth, requireAuth } from '../middleware/authMiddleware.js';
import { runDetectiveMatchingForItem } from '../services/matchRunner.js';
import {
  getItemById,
  getMatchById,
  listItems,
  listMatches,
  updateMatch,
} from '../services/store.js';

const router = Router();

/**
 * Enriches matches with full lostItem & foundItem snapshots for the UI.
 */
async function hydrateMatches(matches) {
  const items = await listItems();
  const byId = new Map(items.map((item) => [item.id, item]));
  return matches
    .map((m) => ({
      ...m,
      lostItem: byId.get(m.lostItemId) || null,
      foundItem: byId.get(m.foundItemId) || null,
    }))
    .filter((m) => m.lostItem && m.foundItem);
}

router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { mine, itemId, status } = req.query;
    const filters = {};
    if (mine === 'true' && req.user?.uid) filters.userId = req.user.uid;
    if (itemId) filters.itemId = String(itemId);
    if (status) filters.status = String(status);

    const rawMatches = await listMatches(filters);
    const matches = await hydrateMatches(rawMatches);
    res.json({ matches });
  } catch (err) {
    next(err);
  }
});

router.post('/run', requireAuth, async (req, res, next) => {
  try {
    const { itemId } = z.object({ itemId: z.string().min(1) }).parse(req.body);
    const item = await getItemById(itemId);
    if (!item) return res.status(404).json({ error: 'Item not found.' });

    const created = await runDetectiveMatchingForItem(item);
    const hydrated = await hydrateMatches(created);
    res.json({ matches: hydrated, count: hydrated.length });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid match request.' });
    }
    next(err);
  }
});

router.post('/:id/dismiss', requireAuth, async (req, res, next) => {
  try {
    const match = await getMatchById(req.params.id);
    if (!match) return res.status(404).json({ error: 'Match not found.' });

    if (
      match.lostReporterId !== req.user.uid &&
      match.foundReporterId !== req.user.uid
    ) {
      return res.status(403).json({ error: 'Not authorized to dismiss this match.' });
    }

    const updated = await updateMatch(match.id, { status: 'dismissed' });
    res.json({ match: updated });
  } catch (err) {
    next(err);
  }
});

export default router;

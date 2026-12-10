import { Router } from 'express';
import { z } from 'zod';
import { optionalAuth, requireAuth } from '../middleware/authMiddleware.js';
import { analyzeItemWithDetective } from '../services/geminiDetective.js';
import { runDetectiveMatchingForItem } from '../services/matchRunner.js';
import { createItem, getItemById, listItems } from '../services/store.js';

const router = Router();

const createItemSchema = z.object({
  type: z.enum(['lost', 'found']),
  title: z.string().trim().min(3).max(120),
  category: z.string().trim().min(2).max(50),
  description: z.string().trim().min(8).max(1500),
  eventDate: z.string().trim().min(4),
  imageUrl: z.string().max(4_000_000).optional().default(''),
  location: z.object({
    label: z.string().trim().min(2).max(160),
    area: z.string().trim().max(100).optional().default(''),
    lat: z.number().min(-90).max(90).optional(),
    lng: z.number().min(-180).max(180).optional(),
  }),
  secretClue: z.string().trim().max(500).optional().default(''),
  challengeQuestions: z.array(z.string().trim().max(200)).max(3).optional().default([]),
});

router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { type, status, mine } = req.query;
    const filters = {};
    if (type === 'lost' || type === 'found') filters.type = type;
    if (status) filters.status = String(status);
    if (mine === 'true' && req.user?.uid) filters.reporterId = req.user.uid;

    const items = await listItems(filters);
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const item = await getItemById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Item report not found.' });
    res.json({ item });
  } catch (err) {
    next(err);
  }
});

router.post('/analyze', requireAuth, async (req, res, next) => {
  try {
    const schema = z.object({
      title: z.string().max(120).optional().default(''),
      category: z.string().max(50).optional().default('Other'),
      description: z.string().max(1500).optional().default(''),
      imageUrl: z.string().max(4_000_000).optional().default(''),
    });
    const parsed = schema.parse(req.body);
    const aiProfile = await analyzeItemWithDetective(parsed);
    res.json({ aiProfile });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid item analysis payload.', details: err.errors });
    }
    next(err);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const payload = createItemSchema.parse(req.body);

    const aiProfile = await analyzeItemWithDetective({
      title: payload.title,
      category: payload.category,
      description: payload.description,
      imageUrl: payload.imageUrl,
    });

    const privateVerification =
      payload.type === 'found'
        ? {
            secretClue: payload.secretClue || '',
            challengeQuestions:
              payload.challengeQuestions.filter(Boolean).length > 0
                ? payload.challengeQuestions.filter(Boolean)
                : aiProfile.suggestedVerificationQuestions || [
                    'Describe a unique detail or marking not mentioned in the public post.',
                  ],
          }
        : null;

    const createdItem = await createItem(
      {
        type: payload.type,
        title: payload.title,
        category: payload.category,
        description: payload.description,
        eventDate: payload.eventDate,
        imageUrl: payload.imageUrl,
        location: payload.location,
        reporterId: req.user.uid,
        reporterName: req.user.displayName,
        aiProfile: {
          detectedCategory: aiProfile.detectedCategory,
          colors: aiProfile.colors,
          brand: aiProfile.brand || '',
          distinctiveFeatures: aiProfile.distinctiveFeatures || [],
          visibleText: aiProfile.visibleText || '',
          tags: aiProfile.tags || [],
          summary: aiProfile.summary || '',
          analysisSource: aiProfile.analysisSource || 'local-heuristic',
        },
      },
      privateVerification
    );

    const newMatches = await runDetectiveMatchingForItem(createdItem);
    const refreshedItem = (await getItemById(createdItem.id)) || createdItem;

    res.status(201).json({
      item: refreshedItem,
      matchesFound: newMatches.length,
      matches: newMatches,
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed.', details: err.errors });
    }
    next(err);
  }
});

export default router;

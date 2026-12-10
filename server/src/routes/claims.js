import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/authMiddleware.js';
import { assessClaimWithDetective } from '../services/geminiDetective.js';
import {
  createClaim,
  createNotification,
  getClaimById,
  getItemById,
  getMatchById,
  getPrivateVerification,
  listClaims,
  resolveClaimAtomic,
  updateItemStatus,
  updateMatch,
} from '../services/store.js';

const router = Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const claims = await listClaims({ userId: req.user.uid });
    res.json({ claims });
  } catch (err) {
    next(err);
  }
});

/**
 * Returns only the challenge questions (NEVER the finder's secretClue) for a match.
 */
router.get('/challenge/:matchId', requireAuth, async (req, res, next) => {
  try {
    const match = await getMatchById(req.params.matchId);
    if (!match) return res.status(404).json({ error: 'Match not found.' });

    const priv = await getPrivateVerification(match.foundItemId);
    const questions =
      priv?.challengeQuestions?.length > 0
        ? priv.challengeQuestions
        : match.suggestedVerificationQuestions?.length > 0
          ? match.suggestedVerificationQuestions
          : ['Describe one distinctive hidden mark or item content not visible in the listing.'];

    res.json({ matchId: match.id, questions });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const schema = z.object({
      matchId: z.string().min(1),
      answers: z.array(z.string().trim().min(2).max(500)).min(1).max(3),
      proofNote: z.string().trim().max(500).optional().default(''),
    });
    const { matchId, answers, proofNote } = schema.parse(req.body);

    const match = await getMatchById(matchId);
    if (!match) return res.status(404).json({ error: 'Match not found.' });
    if (match.status === 'verified') {
      return res.status(409).json({ error: 'This match has already been verified and recovered.' });
    }
    if (match.foundReporterId === req.user.uid) {
      return res.status(400).json({ error: 'The finder cannot submit an ownership claim on their own found report.' });
    }

    const foundItem = await getItemById(match.foundItemId);
    if (!foundItem) return res.status(404).json({ error: 'Found item not found.' });

    const priv = await getPrivateVerification(match.foundItemId);
    const questions =
      priv?.challengeQuestions?.length > 0
        ? priv.challengeQuestions
        : match.suggestedVerificationQuestions || [
            'Describe one distinctive hidden mark or item content.',
          ];

    const aiAssessment = await assessClaimWithDetective({
      foundItem,
      secretClue: priv?.secretClue || '',
      questions,
      answers,
      proofNote,
    });

    const claim = await createClaim({
      matchId: match.id,
      lostItemId: match.lostItemId,
      foundItemId: match.foundItemId,
      claimantId: req.user.uid,
      claimantName: req.user.displayName,
      finderId: match.foundReporterId,
      questions,
      answers,
      proofNote,
      aiAssessment,
    });

    await updateMatch(match.id, { status: 'claimed' });
    await updateItemStatus(match.lostItemId, { status: 'verification_pending' });
    await updateItemStatus(match.foundItemId, { status: 'verification_pending' });

    await createNotification({
      userId: match.foundReporterId,
      type: 'claim_submitted',
      title: 'Ownership Verification Submitted',
      message: `${req.user.displayName} answered your verification challenge for "${foundItem.title}". AI assessment: ${aiAssessment.verdict.replace('_', ' ')}.`,
      relatedItemId: foundItem.id,
      relatedMatchId: match.id,
    });

    res.status(201).json({ claim });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Please answer all verification questions.', details: err.errors });
    }
    next(err);
  }
});

router.post('/:id/resolve', requireAuth, async (req, res, next) => {
  try {
    const { decision } = z.object({ decision: z.enum(['approve', 'reject']) }).parse(req.body);

    const claim = await getClaimById(req.params.id);
    if (!claim) return res.status(404).json({ error: 'Claim not found.' });
    if (claim.finderId !== req.user.uid) {
      return res.status(403).json({ error: 'Only the finder who reported this item can verify ownership.' });
    }
    if (claim.status !== 'pending_review') {
      return res.status(409).json({ error: 'This claim has already been resolved.' });
    }

    const resolved = await resolveClaimAtomic({ claim, decision });
    const foundItem = await getItemById(claim.foundItemId);

    if (decision === 'approve') {
      await Promise.all([
        createNotification({
          userId: claim.claimantId,
          type: 'claim_approved',
          title: 'Ownership Verified — Item Recovered!',
          message: `The finder verified your ownership for "${foundItem?.title || 'matched item'}". Case marked as recovered.`,
          relatedItemId: claim.lostItemId,
          relatedMatchId: claim.matchId,
        }),
        createNotification({
          userId: claim.finderId,
          type: 'claim_approved',
          title: 'Handover Confirmed — Case Closed',
          message: `You approved ownership verification for "${foundItem?.title || 'matched item'}". Thank you for helping reunite it!`,
          relatedItemId: claim.foundItemId,
          relatedMatchId: claim.matchId,
        }),
      ]);
    } else {
      await updateItemStatus(claim.lostItemId, { status: 'matched' });
      await updateItemStatus(claim.foundItemId, { status: 'matched' });
      await createNotification({
        userId: claim.claimantId,
        type: 'claim_rejected',
        title: 'Verification Not Approved',
        message: `Your verification responses for "${foundItem?.title || 'matched item'}" did not match the finder's hidden details.`,
        relatedItemId: claim.lostItemId,
        relatedMatchId: claim.matchId,
      });
    }

    res.json({ claim: resolved });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Decision must be approve or reject.' });
    }
    next(err);
  }
});

export default router;

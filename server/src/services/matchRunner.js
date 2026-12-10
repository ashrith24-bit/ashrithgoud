import { rankMatchCandidates } from './prefilter.js';
import { evaluateMatchesWithDetective } from './geminiDetective.js';
import {
  createNotification,
  listItems,
  updateItemStatus,
  upsertMatch,
} from './store.js';

const MATCH_THRESHOLD = 45;

/**
 * Runs two-stage detective matching for a newly created or requested item,
 * persists matches above threshold, updates item statuses, and notifies both users.
 */
export async function runDetectiveMatchingForItem(targetItem) {
  const allItems = await listItems();
  const ranked = rankMatchCandidates(targetItem, allItems, 6);

  if (!ranked.length) {
    return [];
  }

  const evaluations = await evaluateMatchesWithDetective(targetItem, ranked);
  const savedMatches = [];

  for (const ev of evaluations) {
    if (ev.overallScore < MATCH_THRESHOLD) continue;

    const candidate = ranked.find((r) => r.candidate.id === ev.candidateId)?.candidate;
    if (!candidate) continue;

    const lostItem = targetItem.type === 'lost' ? targetItem : candidate;
    const foundItem = targetItem.type === 'found' ? targetItem : candidate;

    const { match, isNew } = await upsertMatch({
      lostItemId: lostItem.id,
      foundItemId: foundItem.id,
      lostReporterId: lostItem.reporterId,
      foundReporterId: foundItem.reporterId,
      overallScore: ev.overallScore,
      confidence: ev.confidence,
      subScores: ev.subScores,
      reasons: ev.reasons,
      discrepancies: ev.discrepancies,
      suggestedVerificationQuestions: ev.suggestedVerificationQuestions,
      matchedBy: ev.matchedBy,
    });

    if (lostItem.status === 'open') {
      await updateItemStatus(lostItem.id, { status: 'matched' });
    }
    if (foundItem.status === 'open') {
      await updateItemStatus(foundItem.id, { status: 'matched' });
    }

    if (isNew) {
      await Promise.all([
        createNotification({
          userId: lostItem.reporterId,
          type: 'match_found',
          title: `${match.overallScore}% Potential Match Found`,
          message: `"${foundItem.title}" found near ${foundItem.location?.label || 'reported area'} matches your lost "${lostItem.title}".`,
          relatedItemId: lostItem.id,
          relatedMatchId: match.id,
        }),
        createNotification({
          userId: foundItem.reporterId,
          type: 'match_found',
          title: `${match.overallScore}% Possible Owner Report`,
          message: `${lostItem.reporterName || 'A user'} reported losing "${lostItem.title}" matching your found report.`,
          relatedItemId: foundItem.id,
          relatedMatchId: match.id,
        }),
      ]);
    }

    savedMatches.push(match);
  }

  return savedMatches;
}

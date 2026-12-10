const EARTH_RADIUS_KM = 6371;

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'near', 'lost', 'found',
  'item', 'around', 'left', 'missing', 'my', 'have', 'has', 'was', 'were', 'in',
  'on', 'at', 'to', 'of', 'a', 'an', 'it', 'is', 'by', 'or', 'be',
]);

/**
 * Tokenizes free text into lowercase alphanumeric terms without stop words.
 */
export function tokenize(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

/**
 * Calculates great-circle distance in kilometers between two {lat, lng} points.
 */
export function haversineDistanceKm(a, b) {
  if (
    typeof a?.lat !== 'number' ||
    typeof a?.lng !== 'number' ||
    typeof b?.lat !== 'number' ||
    typeof b?.lng !== 'number'
  ) {
    return null;
  }

  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Computes date plausibility score (0..100) and human-readable reason.
 * A found item should occur on or after the lost date (with a 1-day tolerance).
 */
export function computeDateScore(lostDateStr, foundDateStr) {
  const lostMs = Date.parse(lostDateStr);
  const foundMs = Date.parse(foundDateStr);

  if (Number.isNaN(lostMs) || Number.isNaN(foundMs)) {
    return { score: 50, daysDiff: null, plausible: true, note: 'Date could not be strictly compared.' };
  }

  const diffDays = (foundMs - lostMs) / (1000 * 60 * 60 * 24);

  if (diffDays < -2) {
    return {
      score: 0,
      daysDiff: diffDays,
      plausible: false,
      note: `Found date is ${Math.abs(diffDays).toFixed(1)} days before reported loss.`,
    };
  }

  if (diffDays < 0) {
    return {
      score: 78,
      daysDiff: diffDays,
      plausible: true,
      note: 'Dates fall within a 48-hour reporting tolerance window.',
    };
  }

  if (diffDays <= 1) {
    return {
      score: 98,
      daysDiff: diffDays,
      plausible: true,
      note: 'Found within 24 hours of reported loss.',
    };
  }

  if (diffDays <= 7) {
    return {
      score: Math.round(92 - diffDays * 3),
      daysDiff: diffDays,
      plausible: true,
      note: `Found ${Math.round(diffDays)} day(s) after reported loss.`,
    };
  }

  if (diffDays <= 30) {
    return {
      score: Math.round(70 - (diffDays - 7) * 1.3),
      daysDiff: diffDays,
      plausible: true,
      note: `Found ${Math.round(diffDays)} days after reported loss.`,
    };
  }

  if (diffDays <= 90) {
    return {
      score: Math.max(15, Math.round(40 - (diffDays - 30) * 0.4)),
      daysDiff: diffDays,
      plausible: true,
      note: `Found ${Math.round(diffDays)} days after reported loss (long interval).`,
    };
  }

  return {
    score: 5,
    daysDiff: diffDays,
    plausible: false,
    note: `Gap of ${Math.round(diffDays)} days exceeds 90-day matching window.`,
  };
}

/**
 * Computes location similarity score (0..100) using coordinates when available
 * and falling back to area/landmark keyword matching.
 */
export function computeLocationScore(locA = {}, locB = {}) {
  const distanceKm = haversineDistanceKm(locA, locB);
  const tokensA = new Set(tokenize(`${locA.label || ''} ${locA.area || ''}`));
  const tokensB = new Set(tokenize(`${locB.label || ''} ${locB.area || ''}`));

  const sharedTokens = [...tokensA].filter((t) => tokensB.has(t));
  const unionSize = new Set([...tokensA, ...tokensB]).size;
  const lexicalScore = unionSize > 0 ? Math.round((sharedTokens.length / unionSize) * 100) : 0;

  if (distanceKm !== null) {
    let geoScore = 10;
    if (distanceKm <= 0.3) geoScore = 98;
    else if (distanceKm <= 1.0) geoScore = 90;
    else if (distanceKm <= 3.0) geoScore = 76;
    else if (distanceKm <= 10.0) geoScore = 52;
    else if (distanceKm <= 25.0) geoScore = 30;

    const combined = Math.min(100, Math.round(geoScore * 0.8 + lexicalScore * 0.2));
    return {
      score: combined,
      distanceKm: Number(distanceKm.toFixed(2)),
      sharedTokens,
      note: `${distanceKm.toFixed(2)} km apart${sharedTokens.length ? ` (shared area: ${sharedTokens.join(', ')})` : ''}.`,
    };
  }

  if (sharedTokens.length > 0) {
    const score = Math.min(95, 45 + sharedTokens.length * 20);
    return {
      score,
      distanceKm: null,
      sharedTokens,
      note: `Location keywords overlap: ${sharedTokens.join(', ')}.`,
    };
  }

  return {
    score: 25,
    distanceKm: null,
    sharedTokens: [],
    note: 'Different stated landmarks; no GPS coordinates to confirm proximity.',
  };
}

/**
 * Computes text/category/AI-tag overlap score (0..100).
 */
export function computeTextAndTraitScore(itemA, itemB) {
  const catA = (itemA.category || '').toLowerCase();
  const catB = (itemB.category || '').toLowerCase();
  const sameCategory = Boolean(catA && catB && catA === catB);

  const buildTerms = (item) => {
    const profile = item.aiProfile || {};
    const combined = [
      item.title,
      item.description,
      item.category,
      profile.brand,
      profile.summary,
      ...(profile.colors || []),
      ...(profile.distinctiveFeatures || []),
      ...(profile.tags || []),
      profile.visibleText,
    ]
      .filter(Boolean)
      .join(' ');
    return new Set(tokenize(combined));
  };

  const termsA = buildTerms(itemA);
  const termsB = buildTerms(itemB);
  const sharedTerms = [...termsA].filter((t) => termsB.has(t));

  const denom = Math.max(1, Math.min(termsA.size, termsB.size));
  const overlapRatio = sharedTerms.length / denom;

  let score = Math.round(overlapRatio * 75) + (sameCategory ? 25 : 0);
  score = Math.min(98, Math.max(sameCategory ? 30 : 5, score));

  return {
    score,
    sameCategory,
    sharedTerms: sharedTerms.slice(0, 8),
  };
}

/**
 * Filters and ranks candidate opposite-type reports before invoking Gemini.
 */
export function rankMatchCandidates(targetItem, allItems, maxCandidates = 6) {
  const targetType = targetItem.type;
  const oppositeType = targetType === 'lost' ? 'found' : 'lost';
  const activeStatuses = new Set(['open', 'matched']);

  const scored = [];

  for (const candidate of allItems) {
    if (!candidate || candidate.id === targetItem.id) continue;
    if (candidate.type !== oppositeType) continue;
    if (!activeStatuses.has(candidate.status)) continue;

    const lostItem = targetType === 'lost' ? targetItem : candidate;
    const foundItem = targetType === 'found' ? targetItem : candidate;

    const dateCheck = computeDateScore(lostItem.eventDate, foundItem.eventDate);
    if (!dateCheck.plausible) continue;

    const locationCheck = computeLocationScore(lostItem.location, foundItem.location);
    const textCheck = computeTextAndTraitScore(lostItem, foundItem);

    const heuristicScore = Math.round(
      textCheck.score * 0.45 + locationCheck.score * 0.3 + dateCheck.score * 0.25
    );

    if (heuristicScore < 22 && !textCheck.sameCategory) continue;

    scored.push({
      candidate,
      heuristicScore,
      dateCheck,
      locationCheck,
      textCheck,
    });
  }

  return scored
    .sort((a, b) => b.heuristicScore - a.heuristicScore)
    .slice(0, maxCandidates);
}

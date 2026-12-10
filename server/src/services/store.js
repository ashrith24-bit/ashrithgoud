import crypto from 'node:crypto';
import { getFirestoreDb } from '../config/firebaseAdmin.js';

function svgCard(bg, accent, label, iconPath) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 480 320">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="100%" stop-color="${accent}"/>
      </linearGradient>
    </defs>
    <rect width="480" height="320" fill="url(#g)"/>
    <circle cx="240" cy="140" r="68" fill="rgba(255,255,255,0.14)"/>
    <g transform="translate(208,108)" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${iconPath}</g>
    <text x="240" y="255" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-size="18" font-weight="600">${label}</text>
  </svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

export const DEMO_USERS = [
  {
    uid: 'demo-maya',
    displayName: 'Maya Lin',
    email: 'maya.lin@campus.edu',
    roleLabel: 'Lost Item Reporter',
  },
  {
    uid: 'demo-alex',
    displayName: 'Alex Rivera',
    email: 'alex.rivera@campus.edu',
    roleLabel: 'Finder',
  },
  {
    uid: 'demo-samira',
    displayName: 'Samira Patel',
    email: 'samira.patel@campus.edu',
    roleLabel: 'Campus Security / Helpdesk',
  },
];

function createSeedState() {
  const now = Date.now();
  const hoursAgo = (h) => new Date(now - h * 3600 * 1000).toISOString();

  const items = [
    {
      id: 'item-lost-wallet-1',
      type: 'lost',
      status: 'matched',
      reporterId: 'demo-maya',
      reporterName: 'Maya Lin',
      title: 'Black Bellroy Leather Bifold Wallet',
      category: 'Wallet & ID',
      description:
        'Matte black slim leather bifold wallet with a subtle gold foil logo inside and a small scuff on the bottom right corner. Lost near the Engineering Library coffee kiosk.',
      imageUrl: svgCard(
        '#0f172a',
        '#334155',
        'Black Leather Wallet',
        '<rect x="6" y="14" width="52" height="36" rx="6"/><path d="M40 28h18v10H40a5 5 0 0 1 0-10z"/>'
      ),
      eventDate: hoursAgo(20),
      location: { label: 'Engineering Library Kiosk', area: 'North Campus', lat: 37.4275, lng: -122.1697 },
      aiProfile: {
        detectedCategory: 'Wallet & ID',
        colors: ['black', 'gold'],
        brand: 'Bellroy',
        distinctiveFeatures: ['matte leather', 'bifold', 'corner scuff', 'gold logo'],
        visibleText: '',
        tags: ['wallet', 'black', 'leather', 'bellroy', 'bifold', 'library'],
        summary: 'Slim matte black Bellroy leather bifold wallet with bottom-right scuff.',
      },
      createdAt: hoursAgo(19),
      updatedAt: hoursAgo(10),
    },
    {
      id: 'item-found-wallet-1',
      type: 'found',
      status: 'matched',
      reporterId: 'demo-alex',
      reporterName: 'Alex Rivera',
      title: 'Black Leather Bifold Wallet Found by Bench',
      category: 'Wallet & ID',
      description:
        'Found a slim black leather wallet on the wooden bench outside Engineering Library entrance. Has worn edges on one corner and a tiny metallic emblem.',
      imageUrl: svgCard(
        '#1e293b',
        '#475569',
        'Found Black Wallet',
        '<rect x="6" y="14" width="52" height="36" rx="6"/><path d="M40 28h18v10H40a5 5 0 0 1 0-10z"/>'
      ),
      eventDate: hoursAgo(16),
      location: { label: 'Engineering Library South Bench', area: 'North Campus', lat: 37.4279, lng: -122.1692 },
      aiProfile: {
        detectedCategory: 'Wallet & ID',
        colors: ['black'],
        brand: 'Bellroy',
        distinctiveFeatures: ['leather', 'bifold', 'worn corner', 'metallic emblem'],
        visibleText: '',
        tags: ['wallet', 'black', 'leather', 'bifold', 'bench', 'engineering'],
        summary: 'Black leather bifold wallet found near Engineering Library bench.',
      },
      createdAt: hoursAgo(15),
      updatedAt: hoursAgo(10),
    },
    {
      id: 'item-lost-airpods-2',
      type: 'lost',
      status: 'open',
      reporterId: 'demo-maya',
      reporterName: 'Maya Lin',
      title: 'White AirPods Pro Case with Mint Silicone Sleeve',
      category: 'Electronics',
      description:
        'AirPods Pro 2nd gen inside a pastel mint silicone case with a silver carabiner clip and a tiny mountain sticker on the back.',
      imageUrl: svgCard(
        '#065f46',
        '#0d9488',
        'AirPods Pro (Mint Case)',
        '<rect x="14" y="12" width="36" height="40" rx="12"/><line x1="14" y1="26" x2="50" y2="26"/>'
      ),
      eventDate: hoursAgo(30),
      location: { label: 'Student Union Cafeteria', area: 'Central Quad', lat: 37.4241, lng: -122.1705 },
      aiProfile: {
        detectedCategory: 'Electronics',
        colors: ['white', 'green', 'silver'],
        brand: 'Apple',
        distinctiveFeatures: ['mint silicone sleeve', 'carabiner clip', 'mountain sticker'],
        visibleText: '',
        tags: ['airpods', 'apple', 'mint', 'earbuds', 'carabiner', 'union'],
        summary: 'AirPods Pro in pastel mint silicone sleeve with carabiner and mountain sticker.',
      },
      createdAt: hoursAgo(29),
      updatedAt: hoursAgo(29),
    },
    {
      id: 'item-found-bottle-3',
      type: 'found',
      status: 'open',
      reporterId: 'demo-samira',
      reporterName: 'Samira Patel',
      title: 'Navy Blue Hydro Flask 32oz Bottle',
      category: 'Accessories',
      description:
        'Turned into the Science Hall helpdesk: deep navy insulated bottle with a black straw lid and three national park stickers near the base.',
      imageUrl: svgCard(
        '#1e3a8a',
        '#2563eb',
        'Navy Insulated Bottle',
        '<path d="M22 10h20v8l4 6v28a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V24l4-6z"/>'
      ),
      eventDate: hoursAgo(12),
      location: { label: 'Science Hall Room 204', area: 'East Wing', lat: 37.429, lng: -122.165 },
      aiProfile: {
        detectedCategory: 'Accessories',
        colors: ['navy', 'blue', 'black'],
        brand: 'HydroFlask',
        distinctiveFeatures: ['straw lid', '32oz', 'national park stickers'],
        visibleText: '',
        tags: ['bottle', 'hydroflask', 'navy', 'stickers', 'science'],
        summary: 'Navy 32oz Hydro Flask with straw lid and national park stickers.',
      },
      createdAt: hoursAgo(11),
      updatedAt: hoursAgo(11),
    },
    {
      id: 'item-lost-keys-recovered',
      type: 'lost',
      status: 'recovered',
      reporterId: 'demo-alex',
      reporterName: 'Alex Rivera',
      title: 'Silver Bike Lock Key & Brass Keychain',
      category: 'Keys',
      description:
        'Two silver house keys and a Kryptonite U-lock key attached to a brass carabiner with a faded red campus gym tag.',
      imageUrl: svgCard(
        '#78350f',
        '#d97706',
        'Recovered Keyring',
        '<circle cx="22" cy="24" r="10"/><path d="M30 30l20 20M42 42l6-6"/>'
      ),
      eventDate: hoursAgo(72),
      location: { label: 'Recreation Center Bike Racks', area: 'West Gate', lat: 37.426, lng: -122.174 },
      aiProfile: {
        detectedCategory: 'Keys',
        colors: ['silver', 'gold', 'red'],
        brand: 'Kryptonite',
        distinctiveFeatures: ['brass carabiner', 'red gym tag', 'u-lock key'],
        visibleText: '',
        tags: ['keys', 'kryptonite', 'brass', 'carabiner', 'recovered'],
        summary: 'Keyring with Kryptonite bike key, brass carabiner, and red gym tag.',
      },
      recoveredAt: hoursAgo(40),
      recoveredMatchId: 'match-recovered-keys',
      createdAt: hoursAgo(70),
      updatedAt: hoursAgo(40),
    },
    {
      id: 'item-found-keys-recovered',
      type: 'found',
      status: 'recovered',
      reporterId: 'demo-samira',
      reporterName: 'Samira Patel',
      title: 'Bike Lock Key Set with Brass Clip',
      category: 'Keys',
      description:
        'Found near Recreation Center west bike rack. Includes black-top bike lock key and two standard keys on a brass clip.',
      imageUrl: svgCard(
        '#064e3b',
        '#10b981',
        'Recovered Keys (Found)',
        '<circle cx="22" cy="24" r="10"/><path d="M30 30l20 20M42 42l6-6"/>'
      ),
      eventDate: hoursAgo(68),
      location: { label: 'Recreation Center West Rack', area: 'West Gate', lat: 37.4262, lng: -122.1738 },
      aiProfile: {
        detectedCategory: 'Keys',
        colors: ['silver', 'black', 'gold'],
        brand: 'Kryptonite',
        distinctiveFeatures: ['brass clip', 'bike lock key', 'two house keys'],
        visibleText: '',
        tags: ['keys', 'bike', 'brass', 'recreation', 'recovered'],
        summary: 'Bike lock key and two house keys on brass clip found at Rec Center.',
      },
      recoveredAt: hoursAgo(40),
      recoveredMatchId: 'match-recovered-keys',
      createdAt: hoursAgo(67),
      updatedAt: hoursAgo(40),
    },
  ];

  const privateVerification = {
    'item-found-wallet-1': {
      reporterId: 'demo-alex',
      secretClue: 'Contains a Blue Transit Metro Card and a folded Polaroid photo of a golden retriever inside the left pocket.',
      challengeQuestions: [
        'What transit card or pass is tucked in the front slot?',
        'What keepsake or photo is folded inside the inner pocket?',
      ],
    },
    'item-found-bottle-3': {
      reporterId: 'demo-samira',
      secretClue: 'Has Yosemite, Zion, and Joshua Tree stickers plus initials M.K. written in sharpie under the rubber boot.',
      challengeQuestions: [
        'Which specific national parks appear on the stickers near the base?',
        'Are there any initials or markings on the bottom of the bottle?',
      ],
    },
    'item-found-keys-recovered': {
      reporterId: 'demo-samira',
      secretClue: 'Attached red campus gym tag ends with number 4082.',
      challengeQuestions: [
        'What color and type of tag is attached to the brass carabiner?',
      ],
    },
  };

  const matches = [
    {
      id: 'match-wallet-1',
      lostItemId: 'item-lost-wallet-1',
      foundItemId: 'item-found-wallet-1',
      lostReporterId: 'demo-maya',
      foundReporterId: 'demo-alex',
      overallScore: 92,
      confidence: 'high',
      subScores: { visual: 91, text: 94, date: 96, location: 95 },
      reasons: [
        'Both reports describe a slim matte black leather bifold wallet (Bellroy signature style) with corner wear.',
        'Found 0.06 km away outside Engineering Library South Bench, 4 hours after reported loss near the kiosk.',
        'Visual color palette (black/matte) and distinctive bifold silhouette align strongly.',
      ],
      discrepancies: [
        'Finder did not mention the brand name directly, which requires ownership verification.',
      ],
      suggestedVerificationQuestions: [
        'What transit card or pass is tucked in the front slot?',
        'What keepsake or photo is folded inside the inner pocket?',
      ],
      status: 'pending',
      matchedBy: 'gemini-seeded',
      createdAt: hoursAgo(14),
    },
    {
      id: 'match-recovered-keys',
      lostItemId: 'item-lost-keys-recovered',
      foundItemId: 'item-found-keys-recovered',
      lostReporterId: 'demo-alex',
      foundReporterId: 'demo-samira',
      overallScore: 95,
      confidence: 'high',
      subScores: { visual: 90, text: 96, date: 97, location: 98 },
      reasons: [
        'Exact match on Kryptonite bike lock key + two silver keys on a brass carabiner.',
        'Found 0.03 km from the Recreation Center bike racks within 4 hours of loss.',
      ],
      discrepancies: [],
      suggestedVerificationQuestions: [
        'What color and type of tag is attached to the brass carabiner?',
      ],
      status: 'verified',
      matchedBy: 'gemini-seeded',
      createdAt: hoursAgo(66),
    },
  ];

  const claims = [
    {
      id: 'claim-recovered-keys',
      matchId: 'match-recovered-keys',
      lostItemId: 'item-lost-keys-recovered',
      foundItemId: 'item-found-keys-recovered',
      claimantId: 'demo-alex',
      claimantName: 'Alex Rivera',
      finderId: 'demo-samira',
      questions: ['What color and type of tag is attached to the brass carabiner?'],
      answers: ['Faded red campus recreation gym tag #4082.'],
      proofNote: 'Verified matching bike lock in person at West Gate.',
      aiAssessment: {
        verdict: 'likely_owner',
        confidenceScore: 97,
        explanation: 'Claimant accurately identified the faded red gym tag and matching number.',
      },
      status: 'approved',
      createdAt: hoursAgo(50),
      resolvedAt: hoursAgo(40),
    },
  ];

  const notifications = [
    {
      id: 'notif-demo-1',
      userId: 'demo-maya',
      type: 'match_found',
      title: '92% Detective Match Found!',
      message:
        'A black leather bifold wallet found at Engineering Library South Bench strongly matches your lost Bellroy wallet.',
      relatedItemId: 'item-lost-wallet-1',
      relatedMatchId: 'match-wallet-1',
      read: false,
      createdAt: hoursAgo(14),
    },
    {
      id: 'notif-demo-2',
      userId: 'demo-alex',
      type: 'match_found',
      title: 'Potential Owner Match (92%)',
      message:
        'Maya Lin reported a lost Black Bellroy Leather Bifold Wallet 0.06 km from your found report.',
      relatedItemId: 'item-found-wallet-1',
      relatedMatchId: 'match-wallet-1',
      read: false,
      createdAt: hoursAgo(14),
    },
  ];

  return { items, privateVerification, matches, claims, notifications };
}

let memoryState = createSeedState();

export function resetDemoStore() {
  memoryState = createSeedState();
}

function newId(prefix) {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

// =========================================================
// Repository API (Firestore in live mode, in-memory in Demo)
// =========================================================

export async function listItems(filters = {}) {
  const db = getFirestoreDb();
  if (db) {
    let ref = db.collection('items').orderBy('createdAt', 'desc').limit(100);
    const snap = await ref.get();
    let docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    if (filters.type) docs = docs.filter((i) => i.type === filters.type);
    if (filters.status) docs = docs.filter((i) => i.status === filters.status);
    if (filters.reporterId) docs = docs.filter((i) => i.reporterId === filters.reporterId);
    return docs;
  }

  let list = [...memoryState.items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (filters.type) list = list.filter((i) => i.type === filters.type);
  if (filters.status) list = list.filter((i) => i.status === filters.status);
  if (filters.reporterId) list = list.filter((i) => i.reporterId === filters.reporterId);
  return list;
}

export async function getItemById(id) {
  const db = getFirestoreDb();
  if (db) {
    const doc = await db.collection('items').doc(id).get();
    return doc.exists ? { id: doc.id, ...doc.data() } : null;
  }
  return memoryState.items.find((i) => i.id === id) || null;
}

export async function createItem(itemData, privateVerificationData = null) {
  const id = newId('item');
  const now = new Date().toISOString();
  const record = {
    ...itemData,
    id,
    status: 'open',
    createdAt: now,
    updatedAt: now,
  };

  const db = getFirestoreDb();
  if (db) {
    await db.collection('items').doc(id).set(record);
    if (privateVerificationData) {
      await db
        .collection('items')
        .doc(id)
        .collection('private')
        .doc('verification')
        .set({
          reporterId: record.reporterId,
          ...privateVerificationData,
        });
    }
    return record;
  }

  memoryState.items.unshift(record);
  if (privateVerificationData) {
    memoryState.privateVerification[id] = {
      reporterId: record.reporterId,
      ...privateVerificationData,
    };
  }
  return record;
}

export async function getPrivateVerification(itemId) {
  const db = getFirestoreDb();
  if (db) {
    const doc = await db
      .collection('items')
      .doc(itemId)
      .collection('private')
      .doc('verification')
      .get();
    return doc.exists ? doc.data() : null;
  }
  return memoryState.privateVerification[itemId] || null;
}

export async function updateItemStatus(itemId, updates) {
  const db = getFirestoreDb();
  const payload = { ...updates, updatedAt: new Date().toISOString() };
  if (db) {
    await db.collection('items').doc(itemId).update(payload);
    return getItemById(itemId);
  }
  const idx = memoryState.items.findIndex((i) => i.id === itemId);
  if (idx === -1) return null;
  memoryState.items[idx] = { ...memoryState.items[idx], ...payload };
  return memoryState.items[idx];
}

export async function listMatches(filters = {}) {
  const db = getFirestoreDb();
  let matches;
  if (db) {
    const snap = await db.collection('matches').orderBy('createdAt', 'desc').limit(100).get();
    matches = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } else {
    matches = [...memoryState.matches].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  if (filters.userId) {
    matches = matches.filter(
      (m) => m.lostReporterId === filters.userId || m.foundReporterId === filters.userId
    );
  }
  if (filters.itemId) {
    matches = matches.filter(
      (m) => m.lostItemId === filters.itemId || m.foundItemId === filters.itemId
    );
  }
  if (filters.status) {
    matches = matches.filter((m) => m.status === filters.status);
  }
  return matches;
}

export async function getMatchById(id) {
  const db = getFirestoreDb();
  if (db) {
    const doc = await db.collection('matches').doc(id).get();
    return doc.exists ? { id: doc.id, ...doc.data() } : null;
  }
  return memoryState.matches.find((m) => m.id === id) || null;
}

export async function upsertMatch(matchData) {
  const existingAll = await listMatches({ itemId: matchData.lostItemId });
  const duplicate = existingAll.find(
    (m) =>
      m.lostItemId === matchData.lostItemId && m.foundItemId === matchData.foundItemId
  );

  const db = getFirestoreDb();
  const now = new Date().toISOString();

  if (duplicate) {
    const updated = { ...duplicate, ...matchData, updatedAt: now };
    if (db) {
      await db.collection('matches').doc(duplicate.id).set(updated, { merge: true });
    } else {
      const idx = memoryState.matches.findIndex((m) => m.id === duplicate.id);
      memoryState.matches[idx] = updated;
    }
    return { match: updated, isNew: false };
  }

  const id = newId('match');
  const created = {
    ...matchData,
    id,
    status: matchData.status || 'pending',
    createdAt: now,
  };
  if (db) {
    await db.collection('matches').doc(id).set(created);
  } else {
    memoryState.matches.unshift(created);
  }
  return { match: created, isNew: true };
}

export async function updateMatch(matchId, updates) {
  const db = getFirestoreDb();
  if (db) {
    await db.collection('matches').doc(matchId).update(updates);
    return getMatchById(matchId);
  }
  const idx = memoryState.matches.findIndex((m) => m.id === matchId);
  if (idx === -1) return null;
  memoryState.matches[idx] = { ...memoryState.matches[idx], ...updates };
  return memoryState.matches[idx];
}

export async function createClaim(claimData) {
  const id = newId('claim');
  const record = {
    ...claimData,
    id,
    status: 'pending_review',
    createdAt: new Date().toISOString(),
  };

  const db = getFirestoreDb();
  if (db) {
    await db.collection('claims').doc(id).set(record);
  } else {
    memoryState.claims.unshift(record);
  }
  return record;
}

export async function listClaims(filters = {}) {
  const db = getFirestoreDb();
  let claims;
  if (db) {
    const snap = await db.collection('claims').orderBy('createdAt', 'desc').limit(100).get();
    claims = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } else {
    claims = [...memoryState.claims].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  if (filters.userId) {
    claims = claims.filter(
      (c) => c.claimantId === filters.userId || c.finderId === filters.userId
    );
  }
  if (filters.matchId) {
    claims = claims.filter((c) => c.matchId === filters.matchId);
  }
  return claims;
}

export async function getClaimById(id) {
  const db = getFirestoreDb();
  if (db) {
    const doc = await db.collection('claims').doc(id).get();
    return doc.exists ? { id: doc.id, ...doc.data() } : null;
  }
  return memoryState.claims.find((c) => c.id === id) || null;
}

export async function resolveClaimAtomic({ claim, decision }) {
  const now = new Date().toISOString();
  const db = getFirestoreDb();

  if (decision === 'reject') {
    if (db) {
      await db.collection('claims').doc(claim.id).update({ status: 'rejected', resolvedAt: now });
      await db.collection('matches').doc(claim.matchId).update({ status: 'rejected' });
    } else {
      const cIdx = memoryState.claims.findIndex((c) => c.id === claim.id);
      if (cIdx !== -1) memoryState.claims[cIdx] = { ...claim, status: 'rejected', resolvedAt: now };
      const mIdx = memoryState.matches.findIndex((m) => m.id === claim.matchId);
      if (mIdx !== -1) memoryState.matches[mIdx].status = 'rejected';
    }
    return { ...claim, status: 'rejected', resolvedAt: now };
  }

  // Approval transitions claim, match, and both lost/found items to recovered
  if (db) {
    const batch = db.batch();
    batch.update(db.collection('claims').doc(claim.id), { status: 'approved', resolvedAt: now });
    batch.update(db.collection('matches').doc(claim.matchId), { status: 'verified' });
    batch.update(db.collection('items').doc(claim.lostItemId), {
      status: 'recovered',
      recoveredAt: now,
      recoveredMatchId: claim.matchId,
      updatedAt: now,
    });
    batch.update(db.collection('items').doc(claim.foundItemId), {
      status: 'recovered',
      recoveredAt: now,
      recoveredMatchId: claim.matchId,
      updatedAt: now,
    });
    await batch.commit();
  } else {
    const cIdx = memoryState.claims.findIndex((c) => c.id === claim.id);
    if (cIdx !== -1) memoryState.claims[cIdx] = { ...claim, status: 'approved', resolvedAt: now };
    const mIdx = memoryState.matches.findIndex((m) => m.id === claim.matchId);
    if (mIdx !== -1) memoryState.matches[mIdx].status = 'verified';

    for (const itemId of [claim.lostItemId, claim.foundItemId]) {
      const iIdx = memoryState.items.findIndex((i) => i.id === itemId);
      if (iIdx !== -1) {
        memoryState.items[iIdx] = {
          ...memoryState.items[iIdx],
          status: 'recovered',
          recoveredAt: now,
          recoveredMatchId: claim.matchId,
          updatedAt: now,
        };
      }
    }
  }

  return { ...claim, status: 'approved', resolvedAt: now };
}

export async function createNotification(notif) {
  const id = newId('notif');
  const record = {
    ...notif,
    id,
    read: false,
    createdAt: new Date().toISOString(),
  };

  const db = getFirestoreDb();
  if (db) {
    await db.collection('notifications').doc(id).set(record);
  } else {
    memoryState.notifications.unshift(record);
  }
  return record;
}

export async function listNotifications(userId) {
  const db = getFirestoreDb();
  if (db) {
    const snap = await db
      .collection('notifications')
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .limit(50)
      .get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return memoryState.notifications
    .filter((n) => n.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function markNotificationRead(notifId, userId) {
  const db = getFirestoreDb();
  if (db) {
    const ref = db.collection('notifications').doc(notifId);
    const doc = await ref.get();
    if (!doc.exists || doc.data().userId !== userId) return null;
    await ref.update({ read: true });
    return { id: doc.id, ...doc.data(), read: true };
  }
  const idx = memoryState.notifications.findIndex(
    (n) => n.id === notifId && n.userId === userId
  );
  if (idx === -1) return null;
  memoryState.notifications[idx].read = true;
  return memoryState.notifications[idx];
}

export async function markAllNotificationsRead(userId) {
  const db = getFirestoreDb();
  if (db) {
    const snap = await db
      .collection('notifications')
      .where('userId', '==', userId)
      .where('read', '==', false)
      .get();
    const batch = db.batch();
    snap.docs.forEach((doc) => batch.update(doc.ref, { read: true }));
    await batch.commit();
    return { updated: snap.size };
  }

  let count = 0;
  memoryState.notifications.forEach((n) => {
    if (n.userId === userId && !n.read) {
      n.read = true;
      count += 1;
    }
  });
  return { updated: count };
}

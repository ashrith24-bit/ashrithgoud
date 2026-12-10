import http from 'node:http';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { resetDemoStore } from '../src/services/store.js';

let server;
let baseUrl;

async function reqJson(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const body = await res.json();
  return { status: res.status, body };
}

beforeAll(
  () =>
    new Promise((resolve) => {
      const app = createApp();
      server = http.createServer(app);
      server.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    })
);

afterAll(
  () =>
    new Promise((resolve) => {
      server.close(resolve);
    })
);

beforeEach(() => {
  resetDemoStore();
});

describe('FindIt AI end-to-end API flow', () => {
  it('supports reporting lost & found items, matching, notifications, verification, and recovery', async () => {
    const health = await reqJson('/api/health');
    expect(health.status).toBe(200);
    expect(health.body.ok).toBe(true);

    // 1. Maya reports lost backpack
    const lostRes = await reqJson('/api/items', {
      method: 'POST',
      headers: { 'x-demo-user': 'demo-maya' },
      body: JSON.stringify({
        type: 'lost',
        title: 'Olive Green Fjallraven Kanken Backpack',
        category: 'Bags & Backpacks',
        description: 'Olive green canvas backpack with a yellow enamel fox pin on the front pocket.',
        eventDate: '2026-12-10T09:00:00.000Z',
        location: { label: 'Main Quad Lawn', area: 'Central Campus', lat: 37.425, lng: -122.17 },
      }),
    });
    expect(lostRes.status).toBe(201);
    const lostId = lostRes.body.item.id;

    // 2. Alex reports matching found backpack with a secret clue
    const foundRes = await reqJson('/api/items', {
      method: 'POST',
      headers: { 'x-demo-user': 'demo-alex' },
      body: JSON.stringify({
        type: 'found',
        title: 'Green Canvas Backpack with Pin',
        category: 'Bags & Backpacks',
        description: 'Found an olive green Fjallraven backpack near Main Quad benches.',
        eventDate: '2026-12-10T11:30:00.000Z',
        location: { label: 'Main Quad Bench', area: 'Central Campus', lat: 37.4252, lng: -122.1701 },
        secretClue: 'Contains a spiral chemistry notebook and silver titanium pen inside.',
        challengeQuestions: ['What notebook and pen are inside the main compartment?'],
      }),
    });
    expect(foundRes.status).toBe(201);
    expect(foundRes.body.matchesFound).toBeGreaterThanOrEqual(1);
    const foundId = foundRes.body.item.id;

    // 3. Public item endpoint must NOT leak secretClue
    const publicFound = await reqJson(`/api/items/${foundId}`);
    expect(publicFound.status).toBe(200);
    expect(JSON.stringify(publicFound.body.item)).not.toContain('titanium pen');

    // 4. Match exists with clear reasons and subScores
    const matchesRes = await reqJson(`/api/matches?itemId=${lostId}`);
    expect(matchesRes.status).toBe(200);
    expect(matchesRes.body.matches.length).toBeGreaterThanOrEqual(1);
    const match = matchesRes.body.matches[0];
    expect(match.reasons.length).toBeGreaterThan(0);
    expect(match.subScores).toHaveProperty('visual');
    expect(match.subScores).toHaveProperty('location');

    // 5. Maya received a match notification
    const mayaNotifs = await reqJson('/api/notifications', {
      headers: { 'x-demo-user': 'demo-maya' },
    });
    expect(mayaNotifs.body.notifications.some((n) => n.relatedMatchId === match.id)).toBe(true);

    // 6. Challenge endpoint returns questions without exposing secretClue
    const challengeRes = await reqJson(`/api/claims/challenge/${match.id}`, {
      headers: { 'x-demo-user': 'demo-maya' },
    });
    expect(challengeRes.status).toBe(200);
    expect(challengeRes.body.questions).toHaveLength(1);
    expect(JSON.stringify(challengeRes.body)).not.toContain('titanium');

    // 7. Maya submits ownership verification claim
    const claimRes = await reqJson('/api/claims', {
      method: 'POST',
      headers: { 'x-demo-user': 'demo-maya' },
      body: JSON.stringify({
        matchId: match.id,
        answers: ['A spiral chemistry notebook and a silver titanium pen.'],
        proofNote: 'Can show student ID inside side sleeve.',
      }),
    });
    expect(claimRes.status).toBe(201);
    expect(claimRes.body.claim.aiAssessment.verdict).toBe('likely_owner');
    const claimId = claimRes.body.claim.id;

    // 8. Non-finder (Maya) cannot approve her own claim
    const forbiddenResolve = await reqJson(`/api/claims/${claimId}/resolve`, {
      method: 'POST',
      headers: { 'x-demo-user': 'demo-maya' },
      body: JSON.stringify({ decision: 'approve' }),
    });
    expect(forbiddenResolve.status).toBe(403);

    // 9. Finder (Alex) approves claim -> both items become recovered
    const approveRes = await reqJson(`/api/claims/${claimId}/resolve`, {
      method: 'POST',
      headers: { 'x-demo-user': 'demo-alex' },
      body: JSON.stringify({ decision: 'approve' }),
    });
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.claim.status).toBe('approved');

    const lostAfter = await reqJson(`/api/items/${lostId}`);
    const foundAfter = await reqJson(`/api/items/${foundId}`);
    expect(lostAfter.body.item.status).toBe('recovered');
    expect(foundAfter.body.item.status).toBe('recovered');
  });
});

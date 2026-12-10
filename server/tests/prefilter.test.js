import { describe, expect, it } from 'vitest';
import {
  computeDateScore,
  computeLocationScore,
  haversineDistanceKm,
  rankMatchCandidates,
} from '../src/services/prefilter.js';

describe('prefilter heuristics', () => {
  it('computes Haversine distance accurately for nearby coordinates', () => {
    const km = haversineDistanceKm(
      { lat: 37.4275, lng: -122.1697 },
      { lat: 37.4279, lng: -122.1692 }
    );
    expect(km).not.toBeNull();
    expect(km).toBeLessThan(0.15);
  });

  it('rejects found dates significantly earlier than lost dates', () => {
    const res = computeDateScore('2026-12-10T12:00:00Z', '2026-12-05T12:00:00Z');
    expect(res.plausible).toBe(false);
    expect(res.score).toBe(0);
  });

  it('scores same-day found items highly', () => {
    const res = computeDateScore('2026-12-10T09:00:00Z', '2026-12-10T15:00:00Z');
    expect(res.plausible).toBe(true);
    expect(res.score).toBeGreaterThanOrEqual(90);
  });

  it('matches location keywords when coordinates are absent', () => {
    const res = computeLocationScore(
      { label: 'Central Library Second Floor', area: 'North Campus' },
      { label: 'Outside Central Library Steps', area: 'North Campus' }
    );
    expect(res.score).toBeGreaterThanOrEqual(75);
    expect(res.sharedTokens).toContain('central');
    expect(res.sharedTokens).toContain('library');
  });

  it('ranks opposite-type active items and excludes recovered items', () => {
    const lost = {
      id: 'l1',
      type: 'lost',
      status: 'open',
      category: 'Electronics',
      title: 'Silver MacBook Charger',
      description: 'Apple USB-C charger with blue tape',
      eventDate: '2026-12-10T09:00:00Z',
      location: { label: 'Science Hall 101', area: 'East' },
    };

    const candidates = [
      {
        id: 'f1',
        type: 'found',
        status: 'open',
        category: 'Electronics',
        title: 'Apple USB-C Laptop Charger',
        description: 'Silver charger with blue tape found in Science Hall',
        eventDate: '2026-12-10T11:00:00Z',
        location: { label: 'Science Hall Lobby', area: 'East' },
      },
      {
        id: 'f2',
        type: 'found',
        status: 'recovered',
        category: 'Electronics',
        title: 'Apple USB-C Laptop Charger',
        description: 'Already returned',
        eventDate: '2026-12-10T11:00:00Z',
        location: { label: 'Science Hall', area: 'East' },
      },
      {
        id: 'l2',
        type: 'lost',
        status: 'open',
        category: 'Electronics',
        title: 'Same type should be skipped',
        description: 'Apple USB-C charger',
        eventDate: '2026-12-10T11:00:00Z',
        location: { label: 'Science Hall', area: 'East' },
      },
    ];

    const ranked = rankMatchCandidates(lost, candidates);
    expect(ranked).toHaveLength(1);
    expect(ranked[0].candidate.id).toBe('f1');
  });
});

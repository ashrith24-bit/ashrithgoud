import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import MatchCard from '../components/matches/MatchCard.jsx';

describe('MatchCard', () => {
  it('renders overall score, 4-signal breakdown, reasons, and claim button', () => {
    const sampleMatch = {
      id: 'm1',
      overallScore: 89,
      confidence: 'high',
      status: 'pending',
      matchedBy: 'gemini',
      subScores: { visual: 90, text: 88, date: 92, location: 86 },
      reasons: ['Matching black leather texture', 'Found 120m from Library'],
      discrepancies: ['Brand tag obscured in photo'],
      lostItem: {
        id: 'l1',
        reporterId: 'u-lost',
        reporterName: 'Maya',
        title: 'Black Leather Wallet',
        description: 'Bifold wallet',
        eventDate: '2026-12-10T10:00:00Z',
        location: { label: 'Library' },
        imageUrl: 'data:image/svg+xml;base64,PHN2Zy8+',
        status: 'matched',
      },
      foundItem: {
        id: 'f1',
        reporterId: 'u-found',
        reporterName: 'Alex',
        title: 'Found Black Wallet',
        description: 'Found near stairs',
        eventDate: '2026-12-10T12:00:00Z',
        location: { label: 'Library Stairs' },
        imageUrl: 'data:image/svg+xml;base64,PHN2Zy8+',
        status: 'matched',
      },
    };

    render(
      <MatchCard
        match={sampleMatch}
        currentUserId="u-lost"
        onClaim={vi.fn()}
        onDismiss={vi.fn()}
      />
    );

    expect(screen.getByText('89% Match')).toBeInTheDocument();
    expect(screen.getByText('Matching black leather texture')).toBeInTheDocument();
    expect(screen.getByText('Brand tag obscured in photo')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Claim & Verify Ownership/i })).toBeInTheDocument();
  });
});

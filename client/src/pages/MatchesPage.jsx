import { useCallback, useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import MatchCard from '../components/matches/MatchCard.jsx';
import ClaimModal from '../components/verification/ClaimModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotifications } from '../context/NotificationContext.jsx';
import { apiRequest } from '../services/apiClient.js';

export default function MatchesPage() {
  const { user } = useAuth();
  const { refreshNotifications } = useNotifications();
  const [matches, setMatches] = useState([]);
  const [scope, setScope] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [banner, setBanner] = useState('');

  const loadMatches = useCallback(async () => {
    setLoading(true);
    try {
      const qs = scope === 'mine' ? '?mine=true' : '';
      const res = await apiRequest(`/api/matches${qs}`);
      setMatches((res.matches || []).filter((m) => m.status !== 'dismissed'));
    } finally {
      setLoading(false);
    }
  }, [scope]);

  useEffect(() => {
    loadMatches();
  }, [loadMatches, user?.uid]);

  const handleDismiss = async (matchId) => {
    await apiRequest(`/api/matches/${matchId}/dismiss`, { method: 'POST' });
    setMatches((prev) => prev.filter((m) => m.id !== matchId));
  };

  const handleClaimSubmitted = async () => {
    setSelectedMatch(null);
    setBanner('Ownership verification submitted! The finder has been notified to review your answers.');
    await Promise.all([loadMatches(), refreshNotifications()]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-amber-500" />
            Detective Match Board
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            AI-scored matches combining visual similarity, descriptions, date plausibility, and
            location proximity.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white border border-slate-200 p-1 rounded-xl">
          {[
            { id: 'all', label: 'All Matches' },
            { id: 'mine', label: 'My Cases Only' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setScope(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                scope === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {banner && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-medium">
          {banner}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-500 text-sm">
          Loading detective matches...
        </div>
      ) : matches.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
          No potential matches found in this view yet.
        </div>
      ) : (
        <div className="space-y-5">
          {matches.map((match) => (
            <MatchCard
              key={match.id}
              match={match}
              currentUserId={user?.uid}
              onClaim={setSelectedMatch}
              onDismiss={handleDismiss}
            />
          ))}
        </div>
      )}

      <ClaimModal
        match={selectedMatch}
        onClose={() => setSelectedMatch(null)}
        onSubmitted={handleClaimSubmitted}
      />
    </div>
  );
}

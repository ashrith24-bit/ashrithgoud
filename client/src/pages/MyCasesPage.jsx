import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import ItemCard from '../components/items/ItemCard.jsx';
import VerificationReviewCard from '../components/verification/VerificationReviewCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotifications } from '../context/NotificationContext.jsx';
import { apiRequest } from '../services/apiClient.js';

export default function MyCasesPage() {
  const { user } = useAuth();
  const { refreshNotifications } = useNotifications();
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scanningId, setScanningId] = useState('');
  const [resolvingId, setResolvingId] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadData = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [itemsRes, claimsRes] = await Promise.all([
        apiRequest('/api/items?mine=true'),
        apiRequest('/api/claims'),
      ]);
      setItems(itemsRes.items || []);
      setClaims(claimsRes.claims || []);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleScanItem = async (itemId) => {
    setScanningId(itemId);
    setFeedback('');
    try {
      const res = await apiRequest('/api/matches/run', {
        method: 'POST',
        body: JSON.stringify({ itemId }),
      });
      setFeedback(`Detective re-scan complete: ${res.count} potential match(es) active.`);
      await Promise.all([loadData(), refreshNotifications()]);
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setScanningId('');
    }
  };

  const handleResolveClaim = async (claimId, decision) => {
    setResolvingId(claimId);
    setFeedback('');
    try {
      await apiRequest(`/api/claims/${claimId}/resolve`, {
        method: 'POST',
        body: JSON.stringify({ decision }),
      });
      setFeedback(
        decision === 'approve'
          ? 'Handover approved! Both lost & found items are now marked Recovered.'
          : 'Claim rejected. The item remains open for true owner verification.'
      );
      await Promise.all([loadData(), refreshNotifications()]);
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setResolvingId('');
    }
  };

  if (!user) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-600 text-sm">
        Please sign in to view your reported cases and verification inbox.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-teal-600" />
          My Cases &amp; Verification Inbox
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Signed in as <strong>{user.displayName}</strong>. Manage your reports, run AI scans,
          and verify incoming ownership claims.
        </p>
      </div>

      {feedback && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm font-medium">
          {feedback}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-500 text-sm">Loading your cases...</div>
      ) : (
        <>
          {/* Claims Section */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              Ownership Verification Claims ({claims.length})
            </h2>
            {claims.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-500">
                No incoming or outgoing ownership claims for {user.displayName} yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {claims.map((claim) => (
                  <VerificationReviewCard
                    key={claim.id}
                    claim={claim}
                    currentUserId={user.uid}
                    onResolve={handleResolveClaim}
                    busyId={resolvingId}
                  />
                ))}
              </div>
            )}
          </section>

          {/* My Reported Items */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              Your Reported Items ({items.length})
            </h2>
            {items.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-500">
                You haven&apos;t reported any lost or found items yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {items.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    actionSlot={
                      item.status !== 'recovered' && (
                        <button
                          type="button"
                          disabled={scanningId === item.id}
                          onClick={() => handleScanItem(item.id)}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition"
                        >
                          <RefreshCw
                            className={`w-3.5 h-3.5 ${
                              scanningId === item.id ? 'animate-spin' : ''
                            }`}
                          />
                          {scanningId === item.id ? 'Scanning...' : 'Run Detective Scan'}
                        </button>
                      )
                    }
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

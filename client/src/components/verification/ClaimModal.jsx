import { useEffect, useState } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import { apiRequest } from '../../services/apiClient.js';

export default function ClaimModal({ match, onClose, onSubmitted }) {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [proofNote, setProofNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!match) return;
    setLoading(true);
    setError('');
    apiRequest(`/api/claims/challenge/${match.id}`)
      .then((data) => {
        const qs = data.questions || [];
        setQuestions(qs);
        setAnswers(qs.map(() => ''));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [match]);

  if (!match) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiRequest('/api/claims', {
        method: 'POST',
        body: JSON.stringify({
          matchId: match.id,
          answers,
          proofNote,
        }),
      });
      onSubmitted(res.claim);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
            <h2 className="font-bold text-base">Ownership Verification Challenge</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
            <Lock className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <p>
              To protect against false claims, answer the finder&apos;s verification questions
              for <strong>{match.foundItem?.title}</strong>. The finder will review your
              answers with FindIt AI&apos;s assessment before handover.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <p className="text-sm text-slate-500 py-4 text-center">
              Loading verification questions...
            </p>
          ) : (
            <>
              {questions.map((q, idx) => (
                <div key={idx}>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    {idx + 1}. {q}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    placeholder="Enter specific detail only the owner would know..."
                    value={answers[idx] || ''}
                    onChange={(e) => {
                      const next = [...answers];
                      next[idx] = e.target.value;
                      setAnswers(next);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
              ))}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                  Optional Extra Proof (serial number, receipt note, pickup preference)
                </label>
                <textarea
                  rows={2}
                  value={proofNote}
                  onChange={(e) => setProofNote(e.target.value)}
                  placeholder="e.g., Bought in October, happy to show matching ID or unlock phone at campus helpdesk."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition disabled:opacity-60"
                >
                  {submitting ? 'Verifying...' : 'Submit Verification'}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}

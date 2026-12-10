import { CheckCircle, ShieldAlert, Sparkles, XCircle } from 'lucide-react';
import { formatDateTime } from '../../utils/formatters.js';

export default function VerificationReviewCard({
  claim,
  currentUserId,
  onResolve,
  busyId,
}) {
  const isFinder = claim.finderId === currentUserId;
  const verdict = claim.aiAssessment?.verdict || 'uncertain';

  const verdictStyle =
    verdict === 'likely_owner'
      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
      : verdict === 'mismatch'
        ? 'bg-rose-50 border-rose-200 text-rose-900'
        : 'bg-amber-50 border-amber-200 text-amber-900';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {isFinder ? 'Incoming Claim to Review' : 'Your Submitted Claim'}
          </span>
          <h3 className="font-bold text-slate-900 text-base">
            Claimant: {claim.claimantName || 'Owner'}
          </h3>
          <p className="text-xs text-slate-500">Submitted {formatDateTime(claim.createdAt)}</p>
        </div>

        <span
          className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
            claim.status === 'approved'
              ? 'bg-emerald-100 text-emerald-800'
              : claim.status === 'rejected'
                ? 'bg-rose-100 text-rose-800'
                : 'bg-violet-100 text-violet-800'
          }`}
        >
          {claim.status.replace('_', ' ')}
        </span>
      </div>

      {/* Q&A */}
      <div className="space-y-2.5 bg-slate-50 rounded-xl p-4 border border-slate-100">
        {(claim.questions || []).map((q, idx) => (
          <div key={idx} className="text-sm">
            <p className="font-semibold text-slate-800">Q: {q}</p>
            <p className="text-slate-700 mt-0.5">A: {claim.answers?.[idx] || '—'}</p>
          </div>
        ))}
        {claim.proofNote && (
          <p className="text-xs text-slate-600 pt-2 border-t border-slate-200">
            <strong>Additional Proof Note:</strong> {claim.proofNote}
          </p>
        )}
      </div>

      {/* AI Assessment (shown to finder) */}
      {isFinder && claim.aiAssessment && (
        <div className={`p-3.5 rounded-xl border ${verdictStyle}`}>
          <div className="flex items-center justify-between text-xs font-bold uppercase mb-1">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              AI Verification Verdict: {verdict.replace('_', ' ')}
            </span>
            <span>{claim.aiAssessment.confidenceScore}% confidence</span>
          </div>
          <p className="text-xs leading-relaxed">{claim.aiAssessment.explanation}</p>
        </div>
      )}

      {isFinder && claim.status === 'pending_review' && (
        <div className="flex flex-wrap justify-end gap-2.5">
          <button
            type="button"
            disabled={busyId === claim.id}
            onClick={() => onResolve(claim.id, 'reject')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold transition"
          >
            <XCircle className="w-4 h-4" />
            Reject Claim
          </button>
          <button
            type="button"
            disabled={busyId === claim.id}
            onClick={() => onResolve(claim.id, 'approve')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition"
          >
            <CheckCircle className="w-4 h-4" />
            Approve Handover &amp; Mark Recovered
          </button>
        </div>
      )}

      {!isFinder && claim.status === 'pending_review' && (
        <p className="text-xs text-slate-500 flex items-center gap-1.5">
          <ShieldAlert className="w-4 h-4 text-violet-500" />
          Waiting for the finder to confirm your verification answers.
        </p>
      )}
    </div>
  );
}

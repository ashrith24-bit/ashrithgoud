import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Calendar,
  MapPin,
  FileText,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { formatDateTime } from '../../utils/formatters.js';

function ScoreBar({ label, value, icon: Icon }) {
  const safeVal = Math.max(0, Math.min(100, Number(value) || 0));
  const barColor =
    safeVal >= 75 ? 'bg-emerald-500' : safeVal >= 50 ? 'bg-amber-500' : 'bg-slate-400';

  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="inline-flex items-center gap-1 font-medium text-slate-700">
          <Icon className="w-3.5 h-3.5 text-slate-400" />
          {label}
        </span>
        <span className="font-semibold text-slate-900">{safeVal}%</span>
      </div>
      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${safeVal}%` }} />
      </div>
    </div>
  );
}

export default function MatchCard({ match, currentUserId, onClaim, onDismiss }) {
  const { lostItem, foundItem, overallScore, confidence, subScores, reasons, discrepancies } =
    match;

  const isClaimable =
    match.status === 'pending' &&
    currentUserId !== foundItem.reporterId &&
    lostItem.status !== 'recovered' &&
    foundItem.status !== 'recovered';

  const confidenceStyle =
    confidence === 'high'
      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
      : confidence === 'medium'
        ? 'bg-amber-100 text-amber-800 border-amber-200'
        : 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header Banner */}
      <div className="px-5 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="px-3 py-1 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-base">
            {overallScore}% Match
          </div>
          <div>
            <span
              className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${confidenceStyle}`}
            >
              {confidence.toUpperCase()} CONFIDENCE
            </span>
            <span className="ml-2 text-xs text-slate-400 inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" />
              {match.matchedBy?.includes('gemini') && !match.matchedBy?.includes('seeded')
                ? 'Analyzed by Gemini Vision'
                : 'Detective Case Analysis'}
            </span>
          </div>
        </div>

        <span className="text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200">
          Status: {match.status}
        </span>
      </div>

      {/* Side-by-Side Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
        {[
          { label: 'Lost Report', item: lostItem, pill: 'bg-rose-100 text-rose-800' },
          { label: 'Found Report', item: foundItem, pill: 'bg-teal-100 text-teal-800' },
        ].map(({ label, item, pill }) => (
          <div key={item.id} className="p-5 flex gap-4">
            <img
              src={item.imageUrl}
              alt={item.title}
              className="w-24 h-24 rounded-xl object-cover bg-slate-100 shrink-0 border border-slate-200"
            />
            <div className="min-w-0 flex-1">
              <span className={`inline-block text-[11px] font-bold px-2 py-0.5 rounded-md ${pill}`}>
                {label}
              </span>
              <h3 className="font-bold text-slate-900 mt-1 truncate">{item.title}</h3>
              <p className="text-xs text-slate-600 mt-1 line-clamp-2">{item.description}</p>
              <div className="mt-2 text-xs text-slate-500 space-y-0.5">
                <p className="truncate">
                  <strong className="text-slate-700">Where:</strong> {item.location?.label}
                </p>
                <p>
                  <strong className="text-slate-700">When:</strong> {formatDateTime(item.eventDate)}
                </p>
                <p>
                  <strong className="text-slate-700">Reporter:</strong> {item.reporterName}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Explainable Detective Breakdown */}
      <div className="p-5 bg-slate-50 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            4-Signal Score Breakdown
          </h4>
          <ScoreBar label="Visual Similarity" value={subScores?.visual} icon={Eye} />
          <ScoreBar label="Description & Traits" value={subScores?.text} icon={FileText} />
          <ScoreBar label="Date Plausibility" value={subScores?.date} icon={Calendar} />
          <ScoreBar label="Location Proximity" value={subScores?.location} icon={MapPin} />
        </div>

        <div className="lg:col-span-7 flex flex-col justify-between gap-4">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Detective Reasons
            </h4>
            <ul className="space-y-1.5">
              {(reasons || []).map((reason, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>

            {discrepancies?.length > 0 && (
              <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200">
                <p className="text-xs font-semibold text-amber-900 flex items-center gap-1.5 mb-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Points to Verify
                </p>
                <ul className="text-xs text-amber-800 space-y-1 list-disc list-inside">
                  {discrepancies.map((d, idx) => (
                    <li key={idx}>{d}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
            {match.status === 'pending' &&
              (currentUserId === lostItem.reporterId ||
                currentUserId === foundItem.reporterId) && (
                <button
                  type="button"
                  onClick={() => onDismiss(match.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 transition"
                >
                  <XCircle className="w-4 h-4" />
                  Not a Match
                </button>
              )}

            {isClaimable && (
              <button
                type="button"
                onClick={() => onClaim(match)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-sm transition"
              >
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                Claim &amp; Verify Ownership
              </button>
            )}

            {match.status === 'claimed' && (
              <span className="text-xs font-semibold text-violet-700 bg-violet-100 px-3 py-1.5 rounded-lg">
                Verification submitted — awaiting finder review
              </span>
            )}

            {match.status === 'verified' && (
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-lg">
                Verified &amp; Item Recovered
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

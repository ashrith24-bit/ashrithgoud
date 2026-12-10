import { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Clock, FolderCheck } from 'lucide-react';
import { apiRequest } from '../services/apiClient.js';
import { formatDateTime } from '../utils/formatters.js';

export default function RecoveredPage() {
  const [recoveredMatches, setRecoveredMatches] = useState([]);
  const [allItems, setAllItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest('/api/matches?status=verified'),
      apiRequest('/api/items'),
    ])
      .then(([matchesRes, itemsRes]) => {
        setRecoveredMatches(matchesRes.matches || []);
        setAllItems(itemsRes.items || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const recoveredItems = allItems.filter((i) => i.status === 'recovered');
    const rate =
      allItems.length > 0 ? Math.round((recoveredItems.length / allItems.length) * 100) : 0;

    const durationsHrs = recoveredMatches
      .map((m) => {
        const lostMs = Date.parse(m.lostItem?.createdAt || m.createdAt);
        const recMs = Date.parse(m.lostItem?.recoveredAt || m.foundItem?.recoveredAt);
        if (Number.isNaN(lostMs) || Number.isNaN(recMs) || recMs < lostMs) return null;
        return (recMs - lostMs) / (1000 * 60 * 60);
      })
      .filter((v) => v !== null);

    const avgHours =
      durationsHrs.length > 0
        ? Math.round(durationsHrs.reduce((a, b) => a + b, 0) / durationsHrs.length)
        : 0;

    return {
      casesClosed: recoveredMatches.length,
      recoveredItemsCount: recoveredItems.length,
      recoveryRate: rate,
      avgHours,
    };
  }, [allItems, recoveredMatches]);

  return (
    <div className="space-y-7">
      <div className="rounded-3xl bg-gradient-to-r from-emerald-900 to-teal-800 text-white p-6 sm:p-8 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-emerald-100 text-xs font-semibold mb-2">
              <Award className="w-3.5 h-3.5" />
              Case Closed Archive
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">Recovered Items Tracker</h1>
            <p className="text-emerald-100/90 text-sm mt-1">
              Verified reunions completed through FindIt AI detective matching and ownership
              checks.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="rounded-2xl bg-white/10 p-4 text-center">
              <p className="text-2xl font-extrabold">{stats.casesClosed}</p>
              <p className="text-[11px] text-emerald-100">Cases Reunited</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4 text-center">
              <p className="text-2xl font-extrabold">{stats.recoveryRate}%</p>
              <p className="text-[11px] text-emerald-100">Recovery Rate</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4 text-center">
              <p className="text-2xl font-extrabold">{stats.avgHours}h</p>
              <p className="text-[11px] text-emerald-100">Avg Resolution</p>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500 text-sm">
          Loading recovered archive...
        </div>
      ) : recoveredMatches.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
          No recovered cases recorded yet. Once a finder approves an ownership verification claim,
          the reunited case appears here.
        </div>
      ) : (
        <div className="space-y-4">
          {recoveredMatches.map((m) => (
            <article
              key={m.id}
              className="bg-white rounded-2xl border border-emerald-200 shadow-sm p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <img
                  src={m.foundItem?.imageUrl || m.lostItem?.imageUrl}
                  alt={m.lostItem?.title}
                  className="w-20 h-20 rounded-xl object-cover border border-slate-200 shrink-0"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Recovered
                    </span>
                    <span className="text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-md">
                      {m.overallScore}% AI Match
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-base mt-1">
                    {m.lostItem?.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Owner: <strong>{m.lostItem?.reporterName}</strong> • Finder:{' '}
                    <strong>{m.foundItem?.reporterName}</strong> • Location:{' '}
                    {m.foundItem?.location?.label}
                  </p>
                </div>
              </div>

              <div className="text-xs text-slate-500 space-y-1 md:text-right shrink-0">
                <p className="inline-flex items-center gap-1 font-medium text-emerald-700">
                  <FolderCheck className="w-4 h-4" />
                  Handover Verified
                </p>
                <p className="flex items-center gap-1 md:justify-end">
                  <Clock className="w-3.5 h-3.5" />
                  {formatDateTime(m.lostItem?.recoveredAt || m.foundItem?.recoveredAt)}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

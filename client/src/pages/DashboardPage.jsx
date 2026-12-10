import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderCheck, PlusCircle, Search, Sparkles } from 'lucide-react';
import ItemCard from '../components/items/ItemCard.jsx';
import { apiRequest } from '../services/apiClient.js';
import { ITEM_CATEGORIES } from '../utils/formatters.js';

export default function DashboardPage() {
  const [items, setItems] = useState([]);
  const [matchesCount, setMatchesCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    Promise.all([apiRequest('/api/items'), apiRequest('/api/matches')])
      .then(([itemsRes, matchesRes]) => {
        setItems(itemsRes.items || []);
        setMatchesCount((matchesRes.matches || []).length);
      })
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const activeLost = items.filter((i) => i.type === 'lost' && i.status !== 'recovered').length;
    const activeFound = items.filter((i) => i.type === 'found' && i.status !== 'recovered').length;
    const recovered = items.filter((i) => i.status === 'recovered').length;
    return { activeLost, activeFound, recovered };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (item.status === 'recovered') return false;
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (q) {
        const hay = `${item.title} ${item.description} ${item.location?.label || ''} ${(item.aiProfile?.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, typeFilter, categoryFilter, search]);

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white p-6 sm:p-8 shadow-xl border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              Multimodal AI Lost &amp; Found Detective
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Reunite lost items with explainable AI detective matching.
            </h1>
            <p className="text-slate-300 text-sm sm:text-base mt-2">
              Report what you lost or found with a photo, date, and location. FindIt AI compares
              visual clues, descriptions, timing, and proximity—then safeguards handovers with
              private ownership verification.
            </p>
            <div className="flex flex-wrap gap-3 mt-5">
              <Link
                to="/report?type=lost"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-semibold text-sm shadow-lg shadow-rose-500/20 transition"
              >
                <PlusCircle className="w-4 h-4" />
                Report Lost Item
              </Link>
              <Link
                to="/report?type=found"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-sm shadow-lg shadow-teal-500/20 transition"
              >
                <PlusCircle className="w-4 h-4" />
                Report Found Item
              </Link>
              <Link
                to="/matches"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-sm transition"
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                Inspect Matches
              </Link>
            </div>
          </div>

          {/* Live Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 shrink-0">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <p className="text-xs text-slate-400">Active Lost</p>
              <p className="text-2xl font-extrabold text-rose-400 mt-1">{stats.activeLost}</p>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <p className="text-xs text-slate-400">Active Found</p>
              <p className="text-2xl font-extrabold text-teal-400 mt-1">{stats.activeFound}</p>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <p className="text-xs text-slate-400">AI Matches</p>
              <p className="text-2xl font-extrabold text-amber-400 mt-1">{matchesCount}</p>
            </div>
            <Link
              to="/recovered"
              className="rounded-2xl bg-emerald-500/10 border border-emerald-400/20 hover:bg-emerald-500/20 p-4 transition"
            >
              <p className="text-xs text-emerald-300 flex items-center gap-1">
                <FolderCheck className="w-3.5 h-3.5" />
                Recovered
              </p>
              <p className="text-2xl font-extrabold text-emerald-400 mt-1">{stats.recovered}</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {['all', 'lost', 'found'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize border transition ${
                typeFilter === t
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {t === 'all' ? 'All Active Reports' : `${t} Items`}
            </button>
          ))}

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl text-xs font-medium bg-white border border-slate-200 text-slate-700"
          >
            <option value="all">All Categories</option>
            {ITEM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search items, colors, landmarks..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
          />
        </div>
      </section>

      {/* Active Board */}
      {loading ? (
        <div className="text-center py-12 text-slate-500 text-sm">Loading active cases...</div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <p className="text-slate-600 font-medium">No active reports match your filter.</p>
          <Link
            to="/report"
            className="inline-block mt-3 text-sm font-semibold text-amber-600 hover:underline"
          >
            Submit a new Lost or Found report →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

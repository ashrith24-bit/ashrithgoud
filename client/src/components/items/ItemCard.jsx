import { Calendar, MapPin, Tag, User } from 'lucide-react';
import { formatDateTime, STATUS_BADGE, STATUS_LABEL } from '../../utils/formatters.js';

export default function ItemCard({ item, actionSlot }) {
  const isLost = item.type === 'lost';
  const tags = item.aiProfile?.tags?.slice(0, 4) || [];

  return (
    <article className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition">
      <div className="relative h-44 bg-slate-100 overflow-hidden">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
            No photo provided
          </div>
        )}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide shadow-sm ${
              isLost
                ? 'bg-rose-600 text-white'
                : 'bg-teal-600 text-white'
            }`}
          >
            {isLost ? 'Lost' : 'Found'}
          </span>
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
              STATUS_BADGE[item.status] || STATUS_BADGE.open
            }`}
          >
            {STATUS_LABEL[item.status] || item.status}
          </span>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1">
          <span className="inline-flex items-center gap-1 font-medium text-slate-700">
            <Tag className="w-3.5 h-3.5 text-amber-500" />
            {item.category}
          </span>
          {item.aiProfile?.brand && (
            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
              {item.aiProfile.brand}
            </span>
          )}
        </div>

        <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-1">
          {item.title}
        </h3>
        <p className="text-sm text-slate-600 mt-1.5 line-clamp-2 flex-1">
          {item.description}
        </p>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {tags.map((tag) => (
              <span
                key={tag}
                className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">
              {item.location?.label}
              {item.location?.area ? ` • ${item.location.area}` : ''}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              {formatDateTime(item.eventDate)}
            </span>
            <span className="inline-flex items-center gap-1 truncate">
              <User className="w-3.5 h-3.5 text-slate-400" />
              {item.reporterName || 'Reporter'}
            </span>
          </div>
        </div>

        {actionSlot && <div className="mt-3 pt-2">{actionSlot}</div>}
      </div>
    </article>
  );
}

export const ITEM_CATEGORIES = [
  'Wallet & ID',
  'Electronics',
  'Keys',
  'Bags & Backpacks',
  'Accessories',
  'Documents',
  'Clothing',
  'Other',
];

export function formatDateTime(iso) {
  if (!iso) return 'Unknown date';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatTimeAgo(iso) {
  if (!iso) return '';
  const diffMs = Date.now() - Date.parse(iso);
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export const STATUS_BADGE = {
  open: 'bg-sky-100 text-sky-800 border-sky-200',
  matched: 'bg-amber-100 text-amber-800 border-amber-200',
  verification_pending: 'bg-violet-100 text-violet-800 border-violet-200',
  recovered: 'bg-emerald-100 text-emerald-800 border-emerald-200',
};

export const STATUS_LABEL = {
  open: 'Open Case',
  matched: 'Match Found',
  verification_pending: 'Verifying Owner',
  recovered: 'Recovered',
};

const statusConfig = {
  draft: { bg: 'bg-gray-500/15', text: 'text-gray-400', dot: 'bg-gray-400', label: 'Draft' },
  waiting: { bg: 'bg-blue-500/15', text: 'text-blue-400', dot: 'bg-blue-400', label: 'Waiting' },
  ready: { bg: 'bg-purple-500/15', text: 'text-purple-400', dot: 'bg-purple-400', label: 'Ready' },
  done: { bg: 'bg-emerald-500/15', text: 'text-emerald-400', dot: 'bg-emerald-400', label: 'Done' },
  canceled: { bg: 'bg-red-500/15', text: 'text-red-400', dot: 'bg-red-400', label: 'Canceled' },
  picking: { bg: 'bg-amber-500/15', text: 'text-amber-400', dot: 'bg-amber-400', label: 'Picking' },
  packing: { bg: 'bg-orange-500/15', text: 'text-orange-400', dot: 'bg-orange-400', label: 'Packing' },
  'in-transit': { bg: 'bg-blue-500/15', text: 'text-blue-400', dot: 'bg-blue-400', label: 'In Transit' },
  'in transit': { bg: 'bg-blue-500/15', text: 'text-blue-400', dot: 'bg-blue-400', label: 'In Transit' },
  low: { bg: 'bg-amber-500/15', text: 'text-amber-400', dot: 'bg-amber-400', label: 'Low Stock' },
  out: { bg: 'bg-red-500/15', text: 'text-red-400', dot: 'bg-red-400', label: 'Out of Stock' },
  ok: { bg: 'bg-emerald-500/15', text: 'text-emerald-400', dot: 'bg-emerald-400', label: 'In Stock' },
  applied: { bg: 'bg-emerald-500/15', text: 'text-emerald-400', dot: 'bg-emerald-400', label: 'Applied' },
  pending: { bg: 'bg-amber-500/15', text: 'text-amber-400', dot: 'bg-amber-400', label: 'Pending' },
};

export default function Badge({ status, label }) {
  const key = (status || '').toLowerCase();
  const config = statusConfig[key] || statusConfig.draft;
  const displayLabel = label || config.label || status;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold
        ${config.bg} ${config.text} transition-transform hover:scale-105 cursor-default`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {displayLabel}
    </span>
  );
}

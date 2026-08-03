const STATUS_STYLES = {
  'New Lead': 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300 ring-blue-600/20',
  Contacted:
    'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300 ring-indigo-600/20',
  'Follow Up':
    'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300 ring-amber-600/20',
  'Meeting Scheduled':
    'bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-300 ring-purple-600/20',
  'Proposal Sent':
    'bg-cyan-50 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-300 ring-cyan-600/20',
  Converted:
    'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 ring-emerald-600/20',
  Rejected: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300 ring-red-600/20',
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-gray-100 text-gray-700 ring-gray-500/20';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${style}`}
    >
      {status}
    </span>
  );
}

export const STATUS_OPTIONS = Object.keys(STATUS_STYLES);

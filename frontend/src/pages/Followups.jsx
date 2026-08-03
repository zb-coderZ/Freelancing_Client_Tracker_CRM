import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarClock, CheckCircle2, Circle } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import { TableSkeleton } from '../components/LoadingSkeleton';
import { getFollowups, updateFollowup } from '../api/services';

const TABS = [
  { key: 'today', label: 'Today' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
  { key: 'all', label: 'All' },
];

export default function Followups() {
  const [tab, setTab] = useState('today');
  const [followups, setFollowups] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getFollowups(tab);
      setFollowups(res.data);
    } catch {
      toast.error('Failed to load follow-ups');
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleComplete = async (f) => {
    try {
      await updateFollowup(f.id, { completed: !f.completed });
      toast.success(f.completed ? 'Marked as pending' : 'Marked as completed');
      load();
    } catch {
      toast.error('Failed to update follow-up');
    }
  };

  const formatDate = (iso) =>
    new Date(iso).toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Follow-ups</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Stay on top of every lead</p>
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-xl bg-gray-100 dark:bg-navy-800 p-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition ${
              tab === t.key
                ? 'bg-white dark:bg-navy-900 text-brand-700 dark:text-brand-400 shadow-soft'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <TableSkeleton />
        ) : followups.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={CalendarClock}
              title="No follow-ups here"
              description="Nothing to show for this filter right now."
            />
          </div>
        ) : (
          <ul className="divide-y divide-gray-100 dark:divide-navy-700">
            {followups.map((f) => (
              <li key={f.id} className="flex items-center justify-between gap-4 px-6 py-4">
                <div className="flex items-start gap-3">
                  <button onClick={() => toggleComplete(f)} className="mt-0.5">
                    {f.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    ) : (
                      <Circle className="h-5 w-5 text-gray-300 dark:text-navy-600" />
                    )}
                  </button>
                  <div>
                    <Link
                      to={`/clients/${f.client_id}`}
                      className={`text-sm font-semibold hover:underline ${f.completed ? 'text-gray-400 line-through' : 'text-gray-900 dark:text-gray-100'}`}
                    >
                      {f.client_name}
                    </Link>
                    {f.reminder_note && (
                      <p className="text-sm text-gray-500 dark:text-gray-400">{f.reminder_note}</p>
                    )}
                  </div>
                </div>
                <span className="flex-shrink-0 text-xs font-medium text-gray-500 dark:text-gray-400">
                  {formatDate(f.follow_up_date)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

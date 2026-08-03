import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Clock,
  Activity as ActivityIcon,
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardCard from '../components/DashboardCard';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import { CardSkeleton } from '../components/LoadingSkeleton';
import { getDashboard } from '../api/services';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboard()
      .then((res) => setData(res.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (iso) =>
    new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Your pipeline at a glance</p>
      </div>

      {loading ? (
        <CardSkeleton count={4} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <DashboardCard
              label="Total Clients"
              value={data.total_clients}
              icon={Users}
              accent="brand"
            />
            <DashboardCard
              label="Active Leads"
              value={data.active_leads}
              icon={Clock}
              accent="amber"
            />
            <DashboardCard
              label="Converted"
              value={data.converted_clients}
              icon={CheckCircle2}
              accent="emerald"
            />
            <DashboardCard
              label="Conversion Rate"
              value={`${data.conversion_rate}%`}
              icon={TrendingUp}
              accent="brand"
            />
          </div>

          <div className="card p-5">
            <h2 className="mb-4 text-sm font-semibold text-gray-900 dark:text-gray-100">
              Pipeline by Status
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
              {Object.entries(data.status_counts).map(([status, count]) => (
                <div
                  key={status}
                  className="rounded-xl border border-gray-100 dark:border-navy-700 p-4 text-center"
                >
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{count}</p>
                  <div className="mt-2">
                    <StatusBadge status={status} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="card p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Upcoming Follow-ups
                </h2>
                <Link
                  to="/followups"
                  className="text-xs font-medium text-brand-600 hover:text-brand-700"
                >
                  View all
                </Link>
              </div>
              {data.upcoming_followups.length === 0 ? (
                <EmptyState
                  icon={Clock}
                  title="No upcoming follow-ups"
                  description="You're all caught up."
                />
              ) : (
                <ul className="divide-y divide-gray-100 dark:divide-navy-700">
                  {data.upcoming_followups.map((f) => (
                    <li key={f.id} className="flex items-center justify-between py-3">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {f.client_name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {f.reminder_note || 'No note'}
                        </p>
                      </div>
                      <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                        {formatDate(f.follow_up_date)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="card p-5">
              <h2 className="mb-4 text-sm font-semibold text-gray-900 dark:text-gray-100">
                Recent Activity
              </h2>
              {data.recent_activity.length === 0 ? (
                <EmptyState
                  icon={ActivityIcon}
                  title="No activity yet"
                  description="Actions on your clients will show up here."
                />
              ) : (
                <ul className="space-y-3">
                  {data.recent_activity.map((a) => (
                    <li key={a.id} className="flex items-start gap-3">
                      <div className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-brand-500" />
                      <div>
                        <p className="text-sm text-gray-700 dark:text-gray-300">{a.description}</p>
                        <p className="text-xs text-gray-400">
                          {new Date(a.created_at).toLocaleString()}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

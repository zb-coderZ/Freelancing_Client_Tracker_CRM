import { useNavigate } from 'react-router-dom';
import { Trash2, Pencil, ArrowUpDown } from 'lucide-react';
import StatusBadge from './StatusBadge';

export default function ClientTable({ clients, onSort, sortBy, sortOrder, onDelete, onEdit }) {
  const navigate = useNavigate();

  const columns = [
    { key: 'business_name', label: 'Business' },
    { key: 'contact_person', label: 'Contact' },
    { key: 'city', label: 'City' },
    { key: 'status', label: 'Status' },
    { key: 'updated_at', label: 'Updated' },
  ];

  const formatDate = (iso) =>
    new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-gray-100 dark:border-navy-700">
            {columns.map((col) => (
              <th key={col.key} className="px-6 py-3.5">
                <button
                  onClick={() => onSort(col.key)}
                  className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                >
                  {col.label}
                  {sortBy === col.key && <ArrowUpDown className="h-3 w-3" />}
                </button>
              </th>
            ))}
            <th className="px-6 py-3.5" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-navy-700">
          {clients.map((client) => (
            <tr
              key={client.id}
              className="cursor-pointer transition hover:bg-gray-50 dark:hover:bg-navy-800/60"
              onClick={() => navigate(`/clients/${client.id}`)}
            >
              <td className="px-6 py-4">
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {client.business_name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {client.business_category || '—'}
                </p>
              </td>
              <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                {client.contact_person || '—'}
              </td>
              <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                {client.city || '—'}
              </td>
              <td className="px-6 py-4">
                <StatusBadge status={client.status} />
              </td>
              <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                {formatDate(client.updated_at)}
              </td>
              <td className="px-6 py-4">
                <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => onEdit(client)}
                    className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-navy-700"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onDelete(client)}
                    className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

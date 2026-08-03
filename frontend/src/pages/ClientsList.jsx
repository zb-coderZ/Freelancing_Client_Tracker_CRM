import { useEffect, useState, useCallback } from 'react';
import { Plus, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import SearchFilterBar from '../components/SearchFilterBar';
import ClientTable from '../components/ClientTable';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import { TableSkeleton } from '../components/LoadingSkeleton';
import ClientFormModal from '../components/ClientFormModal';
import ConfirmDialog from '../components/ConfirmDialog';
import { getClients, deleteClient } from '../api/services';

export default function ClientsList() {
  const [clients, setClients] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [filters, setFilters] = useState({ search: '', status: '', category: '', city: '' });

  const [formOpen, setFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const limit = 10;

  const fetchClients = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getClients({
        search: filters.search || undefined,
        status: filters.status || undefined,
        category: filters.category || undefined,
        city: filters.city || undefined,
        sort_by: sortBy,
        sort_order: sortOrder,
        page,
        limit,
      });
      setClients(res.data.items);
      setTotal(res.data.total);
    } catch {
      toast.error('Failed to load clients');
    } finally {
      setLoading(false);
    }
  }, [filters, sortBy, sortOrder, page]);

  useEffect(() => {
    setPage(1);
  }, [filters]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  const handleSort = (key) => {
    if (sortBy === key) {
      setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortOrder('asc');
    }
  };

  const handleEdit = (client) => {
    setEditingClient(client);
    setFormOpen(true);
  };
  const handleAdd = () => {
    setEditingClient(null);
    setFormOpen(true);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteClient(deleteTarget.id);
      toast.success('Client deleted');
      setDeleteTarget(null);
      fetchClients();
    } catch {
      toast.error('Failed to delete client');
    } finally {
      setDeleting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Clients</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{total} total clients</p>
        </div>
        <button onClick={handleAdd} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Client
        </button>
      </div>

      <SearchFilterBar filters={filters} onChange={setFilters} />

      <div className="card overflow-hidden">
        {loading ? (
          <TableSkeleton />
        ) : clients.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Users}
              title="No clients found"
              description="Try adjusting your filters, or add your first client to get started."
              action={
                <button onClick={handleAdd} className="btn-primary">
                  <Plus className="h-4 w-4" /> Add Client
                </button>
              }
            />
          </div>
        ) : (
          <>
            <ClientTable
              clients={clients}
              onSort={handleSort}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onEdit={handleEdit}
              onDelete={setDeleteTarget}
            />
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </div>

      <ClientFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        client={editingClient}
        onSaved={fetchClients}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete client?"
        description={`This will permanently delete "${deleteTarget?.business_name}" and all associated notes and follow-ups.`}
        confirmLabel="Delete"
        loading={deleting}
      />
    </div>
  );
}

import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Phone,
  MessageCircle,
  Mail,
  MapPin,
  Globe,
  Plus,
  CalendarPlus,
  StickyNote,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import ClientFormModal from '../components/ClientFormModal';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import { getClient, deleteClient, getNotes, addNote, createFollowup } from '../api/services';

export default function ClientDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [client, setClient] = useState(null);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [followupOpen, setFollowupOpen] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [followupDate, setFollowupDate] = useState('');
  const [followupNote, setFollowupNote] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [clientRes, notesRes] = await Promise.all([getClient(id), getNotes(id)]);
      setClient(clientRes.data);
      setNotes(notesRes.data);
    } catch {
      toast.error('Failed to load client');
      navigate('/clients');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async () => {
    try {
      await deleteClient(id);
      toast.success('Client deleted');
      navigate('/clients');
    } catch {
      toast.error('Failed to delete client');
    }
  };

  const handleAddNote = async () => {
    if (!noteText.trim()) return;
    setSaving(true);
    try {
      await addNote(id, { message: noteText });
      setNoteText('');
      setNoteOpen(false);
      toast.success('Note added');
      load();
    } catch {
      toast.error('Failed to add note');
    } finally {
      setSaving(false);
    }
  };

  const handleAddFollowup = async () => {
    if (!followupDate) {
      toast.error('Please select a date');
      return;
    }
    setSaving(true);
    try {
      await createFollowup({
        client_id: id,
        follow_up_date: followupDate,
        reminder_note: followupNote,
      });
      setFollowupDate('');
      setFollowupNote('');
      setFollowupOpen(false);
      toast.success('Follow-up scheduled');
    } catch {
      toast.error('Failed to schedule follow-up');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !client) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/clients')}
        className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Clients
      </button>

      <div className="card p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                {client.business_name}
              </h1>
              <StatusBadge status={client.status} />
            </div>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {client.business_category || 'No category'}
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setFollowupOpen(true)} className="btn-secondary">
              <CalendarPlus className="h-4 w-4" /> Follow-up
            </button>
            <button onClick={() => setEditOpen(true)} className="btn-secondary">
              <Pencil className="h-4 w-4" /> Edit
            </button>
            <button onClick={() => setDeleteOpen(true)} className="btn-danger">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-gray-100 dark:border-navy-700 pt-6 sm:grid-cols-2 lg:grid-cols-3">
          <InfoRow icon={Phone} label="Phone" value={client.phone_number} />
          <InfoRow icon={MessageCircle} label="WhatsApp" value={client.whatsapp_number} />
          <InfoRow icon={Mail} label="Email" value={client.email} />
          <InfoRow icon={MapPin} label="City" value={client.city} />
          <InfoRow icon={Globe} label="Website" value={client.website} isLink />
          <InfoRow icon={Pencil} label="Contact Person" value={client.contact_person} />
        </div>

        {client.notes && (
          <div className="mt-6 rounded-xl bg-gray-50 dark:bg-navy-800 p-4">
            <p className="text-sm text-gray-600 dark:text-gray-300">{client.notes}</p>
          </div>
        )}
      </div>

      <div className="card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Notes Timeline</h2>
          <button onClick={() => setNoteOpen(true)} className="btn-secondary !px-3 !py-1.5 text-xs">
            <Plus className="h-3.5 w-3.5" /> Add Note
          </button>
        </div>
        {notes.length === 0 ? (
          <EmptyState
            icon={StickyNote}
            title="No notes yet"
            description="Log calls, meetings, or important details here."
          />
        ) : (
          <ul className="space-y-4">
            {notes.map((n) => (
              <li
                key={n.id}
                className="flex gap-3 border-l-2 border-brand-200 dark:border-brand-800 pl-4"
              >
                <div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{n.message}</p>
                  <p className="mt-0.5 text-xs text-gray-400">
                    {n.date} at {n.time}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ClientFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        client={client}
        onSaved={load}
      />

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete client?"
        description={`This will permanently delete "${client.business_name}" and all associated notes and follow-ups.`}
        confirmLabel="Delete"
      />

      <Modal
        open={noteOpen}
        onClose={() => setNoteOpen(false)}
        title="Add Note"
        maxWidth="max-w-md"
      >
        <textarea
          rows={4}
          className="input"
          placeholder="e.g. Called and left a voicemail, will follow up Thursday"
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
        />
        <div className="mt-4 flex justify-end gap-3">
          <button className="btn-secondary" onClick={() => setNoteOpen(false)}>
            Cancel
          </button>
          <button className="btn-primary" onClick={handleAddNote} disabled={saving}>
            {saving ? 'Saving…' : 'Add Note'}
          </button>
        </div>
      </Modal>

      <Modal
        open={followupOpen}
        onClose={() => setFollowupOpen(false)}
        title="Schedule Follow-up"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div>
            <label className="label">Follow-up Date</label>
            <input
              type="date"
              className="input"
              value={followupDate}
              onChange={(e) => setFollowupDate(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Reminder Note</label>
            <textarea
              rows={3}
              className="input"
              placeholder="What to discuss or do"
              value={followupNote}
              onChange={(e) => setFollowupNote(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-3">
            <button className="btn-secondary" onClick={() => setFollowupOpen(false)}>
              Cancel
            </button>
            <button className="btn-primary" onClick={handleAddFollowup} disabled={saving}>
              {saving ? 'Scheduling…' : 'Schedule'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value, isLink }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100 dark:bg-navy-800">
        <Icon className="h-4 w-4 text-gray-500 dark:text-gray-400" />
      </div>
      <div>
        <p className="text-xs font-medium text-gray-400">{label}</p>
        {value ? (
          isLink ? (
            <a
              href={value}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-medium text-brand-600 hover:underline"
            >
              {value}
            </a>
          ) : (
            <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{value}</p>
          )
        ) : (
          <p className="text-sm text-gray-400">—</p>
        )}
      </div>
    </div>
  );
}

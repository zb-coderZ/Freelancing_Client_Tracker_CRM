import { useForm } from 'react-hook-form';
import { useEffect } from 'react';
import toast from 'react-hot-toast';
import Modal from './Modal';
import { STATUS_OPTIONS } from './StatusBadge';
import { createClient, updateClient } from '../api/services';

export default function ClientFormModal({ open, onClose, client, onSaved }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    if (open) {
      reset(
        client || {
          business_name: '',
          contact_person: '',
          phone_number: '',
          whatsapp_number: '',
          email: '',
          business_category: '',
          city: '',
          website: '',
          notes: '',
          status: 'New Lead',
        },
      );
    }
  }, [open, client, reset]);

  const onSubmit = async (data) => {
    try {
      if (client) {
        await updateClient(client.id, data);
        toast.success('Client updated');
      } else {
        await createClient(data);
        toast.success('Client added');
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Something went wrong');
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={client ? 'Edit Client' : 'Add New Client'}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label">Business Name *</label>
          <input
            className="input"
            {...register('business_name', { required: 'Business name is required' })}
          />
          {errors.business_name && (
            <p className="mt-1 text-xs text-red-600">{errors.business_name.message}</p>
          )}
        </div>

        <div>
          <label className="label">Contact Person</label>
          <input className="input" {...register('contact_person')} />
        </div>
        <div>
          <label className="label">Business Category</label>
          <input
            className="input"
            placeholder="e.g. Dental Clinic"
            {...register('business_category')}
          />
        </div>

        <div>
          <label className="label">Phone Number</label>
          <input className="input" placeholder="+92 300 1234567" {...register('phone_number')} />
        </div>
        <div>
          <label className="label">WhatsApp Number</label>
          <input className="input" placeholder="+92 300 1234567" {...register('whatsapp_number')} />
        </div>

        <div>
          <label className="label">Email</label>
          <input type="email" className="input" {...register('email')} />
        </div>
        <div>
          <label className="label">City</label>
          <input className="input" {...register('city')} />
        </div>

        <div>
          <label className="label">Website</label>
          <input className="input" placeholder="https://" {...register('website')} />
        </div>
        <div>
          <label className="label">Status</label>
          <select className="input" {...register('status')}>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="label">Notes</label>
          <textarea rows={3} className="input" {...register('notes')} />
        </div>

        <div className="flex justify-end gap-3 sm:col-span-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : client ? 'Save Changes' : 'Add Client'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

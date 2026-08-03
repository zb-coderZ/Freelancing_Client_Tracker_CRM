import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Sheet, Copy, RefreshCw, Eye, EyeOff, Check } from 'lucide-react';
import ConfirmDialog from './ConfirmDialog';
import { getApiKey, regenerateApiKey } from '../api/services';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';
const WEBHOOK_URL = `${API_BASE_URL}/integrations/leads`;

function buildAppsScript(apiKey) {
  return `function onFormSubmitToClientTracker(e) {
  var responses = e.namedValues; // { "Question Title": ["Answer"] }

  function getField(label) {
    return (responses[label] && responses[label][0]) || "";
  }

  var payload = {
    // Update these labels to match your actual Google Form question titles
    business_name: getField("Business Name"),
    contact_person: getField("Contact Person"),
    phone_number: getField("Phone Number"),
    whatsapp_number: getField("WhatsApp Number"),
    email: getField("Email"),
    business_category: getField("Business Category"),
    city: getField("City"),
    website: getField("Website"),
    notes: getField("Notes")
  };

  var options = {
    method: "post",
    contentType: "application/json",
    headers: { "X-API-Key": "${apiKey}" },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  UrlFetchApp.fetch("${WEBHOOK_URL}", options);
}`;
}

export default function GoogleSheetsIntegration() {
  const [apiKey, setApiKey] = useState('');
  const [loading, setLoading] = useState(true);
  const [revealed, setRevealed] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [copiedField, setCopiedField] = useState('');

  useEffect(() => {
    getApiKey()
      .then((res) => setApiKey(res.data.api_key))
      .catch(() => toast.error('Failed to load API key'))
      .finally(() => setLoading(false));
  }, []);

  const copy = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopiedField(''), 1500);
  };

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      const res = await regenerateApiKey();
      setApiKey(res.data.api_key);
      toast.success('API key regenerated — update your Apps Script with the new key');
      setConfirmOpen(false);
    } catch {
      toast.error('Failed to regenerate key');
    } finally {
      setRegenerating(false);
    }
  };

  const maskedKey = apiKey ? `${apiKey.slice(0, 6)}${'•'.repeat(24)}${apiKey.slice(-4)}` : '';

  return (
    <div className="card p-5">
      <div className="mb-1 flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-500/10">
          <Sheet className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            Google Sheets Auto-Import
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            New Google Form responses become clients here automatically
          </p>
        </div>
      </div>

      {loading ? (
        <div className="mt-4 h-24 animate-pulse rounded-lg bg-gray-100 dark:bg-navy-800" />
      ) : (
        <div className="mt-5 space-y-4">
          <div>
            <label className="label">Your API Key</label>
            <div className="flex gap-2">
              <div className="input flex-1 truncate font-mono text-xs">
                {revealed ? apiKey : maskedKey}
              </div>
              <button className="btn-secondary !px-3" onClick={() => setRevealed((r) => !r)}>
                {revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
              <button className="btn-secondary !px-3" onClick={() => copy(apiKey, 'key')}>
                {copiedField === 'key' ? (
                  <Check className="h-4 w-4 text-emerald-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
              <button className="btn-secondary !px-3" onClick={() => setConfirmOpen(true)}>
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1.5 text-xs text-gray-400">
              Keep this private — anyone with it can create clients in your account.
            </p>
          </div>

          <div>
            <label className="label">Webhook URL</label>
            <div className="flex gap-2">
              <div className="input flex-1 truncate font-mono text-xs">{WEBHOOK_URL}</div>
              <button className="btn-secondary !px-3" onClick={() => copy(WEBHOOK_URL, 'url')}>
                {copiedField === 'url' ? (
                  <Check className="h-4 w-4 text-emerald-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="label !mb-0">
                Apps Script (paste into your Form's linked Sheet)
              </label>
              <button
                className="text-xs font-medium text-brand-600 hover:text-brand-700"
                onClick={() => copy(buildAppsScript(apiKey), 'script')}
              >
                {copiedField === 'script' ? 'Copied ✓' : 'Copy script'}
              </button>
            </div>
            <pre className="max-h-64 overflow-auto rounded-lg bg-gray-900 p-4 text-xs leading-relaxed text-gray-100">
              <code>{buildAppsScript(apiKey)}</code>
            </pre>
          </div>

          <div className="rounded-lg bg-brand-50 dark:bg-brand-500/10 p-3.5 text-xs text-gray-600 dark:text-gray-300">
            <p className="font-semibold text-gray-800 dark:text-gray-100">Setup steps:</p>
            <ol className="mt-1.5 list-decimal space-y-1 pl-4">
              <li>
                Open the Google Sheet linked to your form →{' '}
                <strong>Extensions → Apps Script</strong>
              </li>
              <li>Paste the script above, adjusting the question labels to match your form</li>
              <li>
                Click the clock icon (Triggers) → <strong>Add Trigger</strong> → function:{' '}
                <code>onFormSubmitToClientTracker</code>, event: <strong>On form submit</strong>
              </li>
              <li>
                Save and authorize when prompted — new form responses will now appear as clients
                automatically
              </li>
            </ol>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleRegenerate}
        title="Regenerate API key?"
        description="Your old key will stop working immediately. You'll need to update the key in your Apps Script afterward."
        confirmLabel="Regenerate"
        loading={regenerating}
      />
    </div>
  );
}

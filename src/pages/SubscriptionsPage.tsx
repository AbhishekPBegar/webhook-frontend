import { FormEvent, useEffect, useState } from 'react';
import { api, API_URL } from '../api/client';

interface Subscription {
  id: string;
  source: string;
  callbackUrl: string;
  status: string;
  eventFilters?: string[] | null;
  secret?: string;
  createdAt: string;
  _count?: { events: number };
}

export function SubscriptionsPage() {
  const [items, setItems] = useState<Subscription[]>([]);
  const [source, setSource] = useState('demo');
  const [callbackUrl, setCallbackUrl] = useState('https://webhook.site/your-id');
  const [eventFilters, setEventFilters] = useState('');
  const [error, setError] = useState('');
  const [createdSecret, setCreatedSecret] = useState<string | null>(null);

  const load = async () => {
    const data = await api<Subscription[]>('/webhooks/subscriptions');
    setItems(data);
  };

  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, []);

  const onCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setCreatedSecret(null);
    try {
      const filters = eventFilters
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const sub = await api<Subscription>('/webhooks/subscriptions', {
        method: 'POST',
        body: JSON.stringify({
          source,
          callbackUrl,
          eventFilters: filters.length ? filters : undefined,
        }),
      });
      setCreatedSecret(sub.secret ?? null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create');
    }
  };

  const onCancel = async (id: string) => {
    if (!confirm('Cancel this subscription?')) return;
    await api(`/webhooks/subscriptions/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <div>
      <h1>Webhook subscriptions</h1>
      {error && <p className="error">{error}</p>}

      <form className="card form-grid" onSubmit={onCreate}>
        <h2>New subscription</h2>
        <label>
          Source (slug)
          <input
            value={source}
            onChange={(e) => setSource(e.target.value)}
            pattern="[a-z0-9-]+"
            required
          />
        </label>
        <label>
          Callback URL
          <input
            type="url"
            value={callbackUrl}
            onChange={(e) => setCallbackUrl(e.target.value)}
            required
          />
        </label>
        <label>
          Event filters (comma-separated, optional)
          <input
            value={eventFilters}
            onChange={(e) => setEventFilters(e.target.value)}
            placeholder="user.created, order.placed"
          />
        </label>
        <button type="submit">Subscribe</button>
      </form>

      {createdSecret && (
        <div className="card info-box">
          <p>
            <strong>Ingest URL:</strong>{' '}
            <code>
              POST {API_URL}/webhooks/incoming/{source}
            </code>
          </p>
          <p>
            <strong>Secret (for signing):</strong> <code>{createdSecret}</code>
          </p>
          <p className="muted">
            Use this secret with the simulator:{' '}
            <code>
              SECRET={createdSecret} SOURCE={source} npm run simulate
            </code>
          </p>
        </div>
      )}

      <div className="card">
        <h2>Your subscriptions</h2>
        {items.length === 0 && <p className="muted">No subscriptions yet.</p>}
        <table>
          <thead>
            <tr>
              <th>Source</th>
              <th>Callback</th>
              <th>Status</th>
              <th>Events</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((s) => (
              <tr key={s.id}>
                <td>{s.source}</td>
                <td className="truncate">{s.callbackUrl}</td>
                <td>
                  <span className={`badge badge-${s.status}`}>{s.status}</span>
                </td>
                <td>{s._count?.events ?? 0}</td>
                <td>
                  {s.status === 'active' && (
                    <button type="button" onClick={() => onCancel(s.id)}>
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

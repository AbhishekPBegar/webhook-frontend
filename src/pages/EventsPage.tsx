import { useEffect, useState } from 'react';
import { api } from '../api/client';

interface EventItem {
  id: string;
  eventType: string;
  receivedAt: string;
  payload: unknown;
  subscription: { source: string; id: string };
  deliveries: Array<{
    id: string;
    status: string;
    attempt: number;
    lastError?: string | null;
  }>;
}

interface EventsResponse {
  items: EventItem[];
  total: number;
  page: number;
  limit: number;
}

interface EventDetail extends EventItem {
  deliveries: Array<{
    id: string;
    status: string;
    attempt: number;
    lastError?: string | null;
    deliveredAt?: string | null;
    nextRetryAt?: string | null;
    createdAt: string;
  }>;
}

export function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [selected, setSelected] = useState<EventDetail | null>(null);
  const [eventType, setEventType] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    const params = new URLSearchParams();
    if (eventType) params.set('eventType', eventType);
    const data = await api<EventsResponse>(
      `/webhooks/events?${params.toString()}`,
    );
    setEvents(data.items);
  };

  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, [eventType]);

  const showDetail = async (id: string) => {
    const detail = await api<EventDetail>(`/webhooks/events/${id}`);
    setSelected(detail);
  };

  return (
    <div>
      <h1>Webhook events</h1>
      {error && <p className="error">{error}</p>}

      <div className="toolbar">
        <label>
          Filter by event type
          <input
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            placeholder="e.g. user.created"
          />
        </label>
        <button type="button" onClick={() => load()}>
          Refresh
        </button>
      </div>

      <div className="events-layout">
        <div className="card">
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>Source</th>
                <th>Type</th>
                <th>Delivery</th>
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => (
                <tr
                  key={ev.id}
                  className={selected?.id === ev.id ? 'selected' : ''}
                  onClick={() => showDetail(ev.id)}
                >
                  <td>{new Date(ev.receivedAt).toLocaleString()}</td>
                  <td>{ev.subscription.source}</td>
                  <td>{ev.eventType}</td>
                  <td>{ev.deliveries[0]?.status ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {events.length === 0 && (
            <p className="muted">No events yet. Run the simulator.</p>
          )}
        </div>

        {selected && (
          <div className="card event-detail">
            <h2>Event detail</h2>
            <p>
              <strong>ID:</strong> {selected.id}
            </p>
            <p>
              <strong>Type:</strong> {selected.eventType}
            </p>
            <pre>{JSON.stringify(selected.payload, null, 2)}</pre>
            <h3>Deliveries</h3>
            <ul>
              {selected.deliveries.map((d) => (
                <li key={d.id}>
                  Attempt {d.attempt}: {d.status}
                  {d.lastError && ` — ${d.lastError}`}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

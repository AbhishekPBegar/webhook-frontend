import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { API_URL, getToken } from '../api/client';

export interface LogEntry {
  id: string;
  type: 'event' | 'delivery';
  message: string;
  at: string;
}

export function LiveLog() {
  const [logs, setLogs] = useState<LogEntry[]>([]);

  useEffect(() => {
    const token = getToken();
    if (!token) return;

    const socket: Socket = io(API_URL, {
      auth: { token },
      transports: ['websocket'],
    });

    socket.on('event:received', (data) => {
      setLogs((prev) => [
        {
          id: `${data.id}-received`,
          type: 'event',
          message: `[${data.source}] ${data.eventType} received`,
          at: new Date().toISOString(),
        },
        ...prev.slice(0, 99),
      ]);
    });

    socket.on('delivery:updated', (data) => {
      setLogs((prev) => [
        {
          id: `${data.eventId}-delivery-${Date.now()}`,
          type: 'delivery',
          message: `[${data.source}] delivery ${data.delivery.status} (attempt ${data.delivery.attempt})`,
          at: new Date().toISOString(),
        },
        ...prev.slice(0, 99),
      ]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <aside className="live-log">
      <h3>Live event log</h3>
      <div className="live-log-list">
        {logs.length === 0 && (
          <p className="muted">Waiting for webhook events…</p>
        )}
        {logs.map((log) => (
          <div key={log.id} className={`log-entry log-${log.type}`}>
            <span className="log-time">
              {new Date(log.at).toLocaleTimeString()}
            </span>
            <span>{log.message}</span>
          </div>
        ))}
      </div>
    </aside>
  );
}

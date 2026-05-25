# Webhook Platform — Frontend

React dashboard for managing webhook subscriptions, viewing event history, and streaming a live log of processed webhooks.

**Full setup (Windows, usage, GitHub submission):** see [../SETUP_AND_SUBMISSION.md](../SETUP_AND_SUBMISSION.md) in the project root.

## Features

- Sign up and log in (JWT stored in `localStorage`)
- Create subscriptions (source slug, callback URL, optional event-type filters)
- List and cancel subscriptions
- Browse incoming webhook events and delivery status
- Real-time log via Socket.IO (`event:received`, `delivery:updated`)

## Setup

**Windows (PowerShell):**

```powershell
copy .env.example .env
npm install
npm run dev
```

**Mac / Linux:**

```bash
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173. The backend must already be running on port 3000.

### Environment

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `http://localhost:3000` | Backend API + WebSocket origin |

Ensure the backend `CORS_ORIGIN` matches this dev URL.

## Usage

1. **Sign up** with email and password (min 6 characters).
2. Go to **Subscriptions** → create a subscription.
   - Use a public callback URL (e.g. [webhook.site](https://webhook.site)) to verify forwarding.
   - Note the **ingest URL** and **secret** shown after creation.
3. Run the backend simulator with your `SECRET` and `SOURCE` (see [SETUP_AND_SUBMISSION.md](../SETUP_AND_SUBMISSION.md) for Windows PowerShell commands).
4. Open **Events** to inspect payloads and delivery attempts.
5. Watch the **Live event log** panel on the right for real-time updates.

## Tech stack

- React 18 + TypeScript
- Vite
- React Router
- Socket.IO client
- Plain CSS (no UI framework)

## Design notes

- **Auth context** — Centralizes login/register/logout and persists user + token.
- **Protected routes** — Redirect to `/login` when JWT is missing.
- **API client** — Attaches `Authorization` header; clears session on 401.
- **Live log** — Subscribes once per layout mount; keeps last 100 entries.

## Build for production

```bash
npm run build
npm run preview
```

Set `VITE_API_URL` to your deployed API before building.

# EyeROV Equipment Tracker

A full-stack **MERN** (MongoDB, Express, React, Node.js) workspace for tracking an EyeROV fleet — ROV systems, thrusters, cameras, lighting, sonar, sensors, tethers and power units — with **real-time synchronisation across every open tab** over Socket.IO.

Built as a production-minded reference implementation: JWT authentication, a validated REST API, a responsive operations-console UI, an automated test suite, and a Docker Compose stack that runs the whole app with one command.

---

## Table of contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting started (local development)](#getting-started-local-development)
- [Environment variables](#environment-variables)
- [Available scripts](#available-scripts)
- [API reference](#api-reference)
- [Real-time events (Socket.IO)](#real-time-events-socketio)
- [Running with Docker](#running-with-docker)
- [Quality checks](#quality-checks)
- [Design notes](#design-notes)
- [Troubleshooting](#troubleshooting)

---

## Overview

EyeROV Equipment Tracker is a single shared equipment register for a subsea operations team. Operators sign in, see the live status of every asset at a glance, add new equipment, edit records, move assets between **Available**, **In Use** and **Maintenance**, and remove retired items. Every successful change is broadcast to all other connected tabs instantly — no refresh required.

The UI follows a "subsea operations control room" visual language: a deep ink-navy sidebar, a mist canvas, signal-teal accents, soft status colours and nautical touches (sonar rings, bathymetric contours, monospace telemetry labels).

---

## Screenshots

**Dashboard — desktop (1440px)**

![EyeROV Equipment Tracker dashboard showing 12 assets, live status cards and the equipment register](docs/screenshots/dashboard.png)

**Dashboard — mobile (390px)**

<img src="docs/screenshots/dashboard-mobile.png" alt="EyeROV Equipment Tracker dashboard on a mobile viewport with the responsive header and stacked stat cards" width="300" />

---

## Features

### Equipment register
- Full **CRUD**: create, list, search, filter, inspect, edit and delete equipment.
- Fields: **Name**, **Type**, **Status**, **Created At**, **Updated At** (plus a generated `id`).
- Statuses: `Available`, `In Use`, `Maintenance`.
- Ten equipment types: ROV System, Thruster, Camera, Lighting, Sonar, Sensor, Manipulator, Tether & Umbilical, Power Unit, Other.
- **Search by name** (case-insensitive) and combine with **type** and **status** filters.
- Partial updates supported at the API level (for example, changing only `status`); no-op updates are detected and do not emit events.
- Strict validation: required fields, length limits, enum checks, unknown-field rejection, malformed ObjectId checks.

### Real-time multi-tab sync
- Socket.IO authenticated with the same JWT as the REST API.
- Server broadcasts `equipment:created`, `equipment:updated` and `equipment:deleted` **only after the database operation succeeds**.
- Every signed-in socket (all workspace tabs) receives the broadcast; the store upserts/removes records in place.
- The acting tab sends its socket id via `X-Socket-Id`, so it shows its own confirmation toast while other tabs receive an informational "who changed what" toast — no duplicate notifications.
- Lazy socket lifecycle with listener cleanup prevents duplicate handlers; reconnecting silently re-reads the register to catch missed events; signing out disconnects the socket and remounts the session providers.

### Dashboard and workspace
- Live stat cards: **Total**, **Available**, **In Use**, **Maintenance**, with percentage breakdown.
- Equipment table with type icons, status badges, created/updated timestamps and row actions.
- Dedicated **Equipment register** page, **Maintenance queue** page (locked to Maintenance), and **Asset profile** page with one-click status changes.
- Polished modal forms, delete confirmation dialog, client-side validation with inline errors, loading skeletons/spinners, empty states (empty register vs. no filter matches), error banners with retry, and toast notifications.
- Fully responsive: sticky desktop sidebar, mobile navigation drawer with backdrop/Escape handling, horizontally scrollable table with compact cards on small screens.

### Authentication and security
- Register / login / session restore with **JWT** (Bearer token) and **bcrypt** password hashing.
- Protected routes with redirect-back-after-login; public-only routes redirect signed-in users to the dashboard.
- Global 401 handling ends the session cleanly; signing out in one tab signs out the other open tabs via a `storage` event.
- If the API is temporarily unreachable while restoring a session, the stored token is kept and a **Retry connection** screen is shown instead of force-signing the user out.
- `helmet` security headers, CORS allow-list, auth rate limiting (60 requests per 15 minutes per IP), request body size limit, generic 500 messages in production.
- Credentials and secrets live only in environment files; nothing sensitive is hardcoded.

### Developer experience and delivery
- Clean separation: modular backend (`routes → validators → controllers → models`, centralised errors, socket layer) and modular frontend (contexts/hooks, services, components, pages, libs).
- Centralised error handling with consistent JSON envelopes.
- Automated backend integration tests covering auth, validation, CRUD, persistence and real-time socket broadcasts.
- ESLint (flat config with React Hooks rules) and a production Vite build.
- Dockerfiles for both apps, an nginx reverse proxy for `/api` and `/socket.io`, and a Compose stack with MongoDB and health checks.
- Idempotent seed script that creates a demo operator account and 12 sample assets.

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 8, JavaScript (ESM), Tailwind CSS 4, React Router DOM 7, Axios, Socket.IO Client, Lucide React |
| Fonts | Manrope Variable + IBM Plex Mono via Fontsource (bundled locally, no runtime font CDN) |
| Backend | Node.js, Express 5, Mongoose 9 (MongoDB), Socket.IO 4, JSON Web Tokens, bcryptjs, express-validator, helmet, cors, morgan, express-rate-limit |
| Database | MongoDB 8 (local service or Docker container) |
| Testing | Node.js built-in test runner, Supertest, Socket.IO Client |
| Tooling | ESLint 10, Vite build, Docker multi-stage builds, nginx 1.27 |

---

## Architecture

```
┌──────────────────────────┐        REST (Axios, Bearer JWT)        ┌──────────────────────────┐
│   React SPA (Vite)       │ ─────────────────────────────────────▶ │  Express API             │
│   React Router + Context │ ◀───────────────────────────────────── │  /api/auth, /api/equipment│
│   equipment store        │        JSON responses                  │  validators → controllers│
│                          │                                        │            │             │
│   Socket.IO client       │ ◀──── equipment:created/updated/ ──── │            ▼             │
│   (one per session)      │       deleted (authenticated only)     │  Mongoose models         │
└──────────────────────────┘                                        └────────────┬─────────────┘
                                                                                 │
                                                                                 ▼
                                                                          ┌─────────────┐
                                                                          │  MongoDB    │
                                                                          │  users      │
                                                                          │  equipment  │
                                                                          └─────────────┘
```

**Key flows**

1. **Auth** — `POST /api/auth/register` or `/login` returns a JWT. The frontend stores only the token (`eyerov.token`) in `localStorage`; user profile and equipment data are always fetched from the API.
2. **CRUD** — An authenticated request is validated by express-validator (plus an unknown-field guard). The controller performs the Mongoose operation; only then does it call `emitEquipmentEvent`, which broadcasts to all connected sockets.
3. **Live update** — Every tab's `EquipmentProvider` listens for the three equipment events and merges the record into its in-memory list. The tab that initiated the request is identified by `meta.originSocketId` (from the `X-Socket-Id` header) and skips the duplicate informational toast.
4. **Session boundaries** — `SessionProviders` keys the socket + equipment store by user id, so signing out or switching accounts tears down the old connection and starts clean.

In Docker, nginx serves the built SPA and reverse-proxies `/api/` and `/socket.io/` to the private backend container, so the browser only ever talks to a single origin.

---

## Project structure

```
EyeROV Equipment Tracker/
├── backend/                        # Express + Socket.IO API
│   ├── src/
│   │   ├── config/                 # env loading/validation, MongoDB connection
│   │   ├── controllers/            # auth + equipment request handlers
│   │   ├── middleware/             # auth, validation, central error handler
│   │   ├── models/                 # User, Equipment (Mongoose schemas)
│   │   ├── routes/                 # /api/auth, /api/equipment
│   │   ├── scripts/seed.js         # idempotent demo account + sample assets
│   │   ├── sockets/                # Socket.IO server, JWT handshake, event emitter
│   │   ├── tests/api.test.js       # integration test suite
│   │   ├── utils/                  # ApiError, asyncHandler
│   │   ├── validators/             # express-validator chains
│   │   ├── app.js                  # Express app (exported for tests)
│   │   └── server.js               # HTTP server + Socket.IO + graceful shutdown
│   ├── .dockerignore
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   └── package-lock.json
├── frontend/                       # React + Vite SPA
│   ├── public/                     # favicon
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/               # AuthShell (split-screen auth layout)
│   │   │   ├── equipment/          # stats, toolbar, table, workspace, modals
│   │   │   ├── layout/             # AppLayout, Sidebar, Header, PageHeader
│   │   │   ├── routing/            # ProtectedRoute, PublicOnlyRoute
│   │   │   └── ui/                 # Button, Modal, Logo, StatusBadge, TypeIcon…
│   │   ├── constants/              # statuses, types, icon/style metadata
│   │   ├── context/                # Auth, Toast, Socket, Equipment, Dialogs, SessionProviders
│   │   ├── hooks/                  # useAuth, useEquipment, useSocket, useToast…
│   │   ├── lib/                    # errors, formatters, validation, cx
│   │   ├── pages/                  # Login, Register, Dashboard, Register, Maintenance, Detail, 404
│   │   ├── services/               # Axios instance + API calls + socket bridge
│   │   ├── App.jsx                 # route table
│   │   ├── index.css               # Tailwind theme, fonts, custom utilities
│   │   └── main.jsx                # provider hierarchy
│   ├── .dockerignore
│   ├── .env.example
│   ├── Dockerfile                  # multi-stage build → nginx
│   ├── eslint.config.js
│   ├── index.html
│   ├── nginx.conf                  # SPA fallback + /api and /socket.io proxy
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js              # React + Tailwind plugins, dev proxy
├── .env.example                    # Docker Compose variables
├── .gitignore
├── .npmrc                          # quiet npm notices for clean terminal output
├── docker-compose.yml              # mongo + backend + frontend
├── docs/
│   └── screenshots/                # README preview images (desktop + mobile)
├── package.json                    # root convenience scripts (no dependencies)
├── scripts/dev.mjs                 # one-command local launcher for API + web app
└── README.md
```

---

## Prerequisites

| Tool | Version | Notes |
| --- | --- | --- |
| Node.js | 20.19+ (22 LTS or newer recommended) | Backend requires ≥ 20; Vite 8 requires ≥ 20.19 |
| npm | 10+ | Ships with Node.js |
| MongoDB | 7 or 8 | Local service on `127.0.0.1:27017`, or use Docker |
| Docker + Compose | Optional | Required only for the Docker workflow; Docker Desktop includes Compose v2+ |
| Git | Optional | For version control |

---

## Getting started (local development)

### Quick start (one command)

After the first-time setup below has been done once (MongoDB running, dependencies installed, `.env` files created and seeded), start the whole project from the **project root**:

```bash
npm run dev
```

This launches the API and the Vite dev server together and prints the URLs when both are ready. If either server is already running, the launcher reuses it and exits cleanly, so running `npm run dev` again never produces a port or Vite lock error. Open **http://localhost:5173**; press `Ctrl+C` in that terminal to stop everything.

### First-time setup

### 1. Start MongoDB

Run MongoDB on `127.0.0.1:27017` — either your local `mongod` service or a standalone container with the port published for local development:

```bash
docker run -d --name eyerov-mongo -p 127.0.0.1:27017:27017 mongo:8.0
```

> The full Compose stack described later runs its own private MongoDB for the containers and deliberately does **not** publish port `27017` to the host. Use the local service/standalone container for host-based development.

### 2. Backend setup

```bash
cd backend
npm install
```

Create `backend/.env` from `backend/.env.example` and fill in real values:

```bash
# macOS / Linux
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

At minimum set `MONGODB_URI` and a strong `JWT_SECRET` (32+ random characters; e.g. `openssl rand -hex 48`). For the optional demo data, also set `SEED_NAME`, `SEED_EMAIL` and `SEED_PASSWORD` (password at least 8 characters).

```bash
npm run seed   # creates the seed account + 12 sample assets (safe to re-run)
npm run dev    # API + Socket.IO at http://localhost:5000 (node --watch)
```

Check it is alive:

```bash
curl http://localhost:5000/api/health
```

### 3. Frontend setup

In a second terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env` from `frontend/.env.example`:

```bash
# macOS / Linux
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Default local values:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

```bash
npm run dev    # Vite dev server at http://localhost:5173
```

### 4. Open the app

Visit **http://localhost:5173**. You will be redirected to `/login`.

- Sign in with the seed account you configured (or register a new operator account).
- Open the same URL in a **second browser tab** side by side, then add, edit or delete equipment in one tab and watch the other update instantly.

> All authenticated operators share the same equipment register. New accounts start with the same fleet view; use the seed script to populate sample assets on a fresh database.

---

## Environment variables

### Backend — `backend/.env`

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `NODE_ENV` | No | `development` | `development`, `production` or `test`. Production enforces a 32+ character `JWT_SECRET` and hides internal 500 error details. |
| `PORT` | No | `5000` | HTTP port for Express and Socket.IO. |
| `MONGODB_URI` | **Yes** | — | MongoDB connection string, e.g. `mongodb://127.0.0.1:27017/eyerov_equipment_tracker`. |
| `JWT_SECRET` | **Yes** | — | Secret used to sign/verify JWTs. Use a unique random value of at least 32 characters. |
| `JWT_EXPIRES_IN` | No | `7d` | JWT lifetime (`jsonwebtoken` format: `7d`, `12h`, `30m`…). |
| `CLIENT_ORIGIN` | No | `http://localhost:5173` | Comma-separated browser origins allowed for CORS and Socket.IO handshakes. |
| `SEED_NAME` | Seed only | `Operations Admin` | Display name for the seeded operator. |
| `SEED_EMAIL` | Seed only | — | Email for the seeded operator. |
| `SEED_PASSWORD` | Seed only | — | Password for the seeded operator (minimum 8 characters). |

### Frontend — `frontend/.env`

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_URL` | No | `/api` | Base URL of the REST API, including `/api`. In Docker this is `/api` (same-origin via nginx). |
| `VITE_SOCKET_URL` | No | API origin or page origin | Socket.IO origin without `/api`. Leave empty when proxied on the same origin. |

Vite bakes `VITE_*` values in at **build time**; restart/rebuild after changing them. The dev server also proxies `/api` and `/socket.io` to `http://localhost:5000` as a convenience.

### Docker Compose — root `.env`

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `JWT_SECRET` | **Yes** | — | Secret passed to the backend container (≥ 32 characters). Compose refuses to start without it. |
| `JWT_EXPIRES_IN` | No | `7d` | Token lifetime. |
| `CLIENT_ORIGIN` | No | `http://localhost:3000` | Browser origin of the app. Change this if you change `APP_PORT` or host. |
| `APP_PORT` | No | `3000` | Host port published by the frontend container. |

Seed variables are intentionally **not** injected into the running container; pass them only when executing the seed command (see [Running with Docker](#running-with-docker)).

> **Never commit `.env` files.** The root `.gitignore` excludes `.env` and `.env.*` while keeping `!.env.example` templates.

---

## Available scripts

### Root (`project root`)

| Script | Command | Purpose |
| --- | --- | --- |
| `npm run dev` | `node scripts/dev.mjs` | Start the API and Vite dev server together; reuses instances that are already running. |
| `npm start` | `node scripts/dev.mjs` | Alias for `npm run dev`. |
| `npm run install:all` | `npm install --prefix backend && npm install --prefix frontend` | Install both apps' dependencies. |
| `npm test` | `npm test --prefix backend` | Run the backend integration test suite. |
| `npm run lint` | `npm run lint --prefix frontend` | Lint the frontend. |
| `npm run build` | `npm run build --prefix frontend` | Build the frontend for production. |

### Backend (`cd backend`)

| Script | Command | Purpose |
| --- | --- | --- |
| `npm run dev` | `node --watch src/server.js` | Start the API/Socket.IO server with auto-restart. |
| `npm start` | `node src/server.js` | Start the production-style server. |
| `npm run seed` | `node src/scripts/seed.js` | Create the seed account if missing and insert 12 sample assets when the register is empty. |
| `npm test` | `node --test src/tests/api.test.js` | Run the integration test suite against an isolated test database. |

### Frontend (`cd frontend`)

| Script | Command | Purpose |
| --- | --- | --- |
| `npm run dev` | `vite` | Start the dev server with HMR at port 5173. |
| `npm run build` | `vite build` | Produce the production bundle in `dist/`. |
| `npm run preview` | `vite preview` | Preview the production build locally (port 4173). |
| `npm run lint` | `eslint .` | Lint all frontend source with the flat config. |

---

## API reference

**Base URL (local):** `http://localhost:5000/api`

### Conventions

- All equipment endpoints and `GET /api/auth/me` require the header:
  ```
  Authorization: Bearer <token>
  ```
- Request and response bodies are JSON. Unknown request body fields are rejected with `400`.
- Successful responses use the envelope:
  ```json
  { "success": true, "message": "Optional human-readable message.", "count": 12, "data": { } }
  ```
  (`message` is present on auth/CRUD actions; `count` is present on list responses.)
- Error responses use:
  ```json
  {
    "success": false,
    "message": "Please correct the highlighted fields.",
    "errors": [{ "field": "name", "message": "Equipment name is required." }]
  }
  ```
  `errors` is included for validation/auth-conflict failures.
- Equipment documents are returned as:
  ```json
  {
    "id": "6759f1c2a1b2c3d4e5f60718",
    "name": "Falcon ROV Unit 01",
    "type": "ROV System",
    "status": "Available",
    "createdAt": "2026-12-19T05:06:11.845Z",
    "updatedAt": "2026-12-23T17:53:00.000Z"
  }
  ```
  `_id` and `__v` are removed from responses.

### Status codes

| Code | When |
| --- | --- |
| `200` | Successful read/update/delete/login, including no-op updates. |
| `201` | Equipment created or account registered. |
| `400` | Validation failure, malformed id/query, empty update, unknown field, invalid JSON. |
| `401` | Missing/invalid/expired token, deleted account, or wrong login credentials. |
| `404` | Equipment id or route not found. |
| `409` | Email already registered. |
| `413` | Request body exceeds the 100 kb JSON limit. |
| `429` | Auth rate limit exceeded (60 requests per 15 minutes per IP for register/login). |
| `500` | Unexpected server error (generic message in production; details are logged server-side). |

### Authentication endpoints

| Method | Endpoint | Auth | Body | Success |
| --- | --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public (rate-limited) | `{ name, email, password }` | `201` + `{ token, user }` |
| `POST` | `/api/auth/login` | Public (rate-limited) | `{ email, password }` | `200` + `{ token, user }` |
| `GET` | `/api/auth/me` | Bearer | — | `200` + `{ user }` |

**Validation rules**

- `name`: 2–60 characters (trimmed).
- `email`: valid email, lowercased, max 120 characters, unique.
- `password`: 8–72 characters, must contain at least one letter and one number.
- `user` object: `{ id, name, email, createdAt }`; the password hash is never returned.

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Demo Operator","email":"demo@example.com","password":"your-strong-password"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"your-strong-password"}'

# Current user
curl http://localhost:5000/api/auth/me -H "Authorization: Bearer $TOKEN"
```

### Equipment endpoints

All require `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose | Success status |
| --- | --- | --- | --- |
| `GET` | `/api/equipment` | List equipment (newest first), optional filters | `200` |
| `GET` | `/api/equipment/:id` | Fetch one equipment record | `200` |
| `POST` | `/api/equipment` | Create equipment | `201` |
| `PUT` | `/api/equipment/:id` | Replace/update equipment (full or partial) | `200` |
| `DELETE` | `/api/equipment/:id` | Delete equipment | `200` |

**List filters** (`GET /api/equipment`)

| Query param | Description |
| --- | --- |
| `search` | Case-insensitive substring match on **name** (max 80 chars; regex characters are escaped). |
| `type` | Exact equipment type from the allowed list. |
| `status` | `Available`, `In Use` or `Maintenance`. |

Filters combine with AND, e.g. `?search=camera&type=Camera&status=In%20Use`. Invalid enum values return `400`.

**Equipment fields**

| Field | Rules |
| --- | --- |
| `name` | Required; string, trimmed, 2–80 characters. |
| `type` | Required; one of `ROV System`, `Thruster`, `Camera`, `Lighting`, `Sonar`, `Sensor`, `Manipulator`, `Tether & Umbilical`, `Power Unit`, `Other`. |
| `status` | Optional on create (defaults to `Available`); one of `Available`, `In Use`, `Maintenance`. |
| `createdAt`, `updatedAt` | Managed automatically by Mongoose timestamps (UTC ISO strings). |
| `id` | Generated MongoDB ObjectId, exposed as `id`. |

**Create**

```bash
curl -X POST http://localhost:5000/api/equipment \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Falcon ROV Unit 01","type":"ROV System","status":"Available"}'
```

**Update (partial or full)**

`PUT` accepts any non-empty subset of `name`, `type`, `status`. A combined edit that changes both details and status is broadcast with `change: "details"`.

```bash
# Move an asset to In Use
curl -X PUT http://localhost:5000/api/equipment/<id> \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"In Use"}'
```

- Sending an empty body or only unknown fields → `400`.
- Sending values identical to the stored record → `200` with `message: "No changes were needed."`; no write and **no Socket.IO event**.
- The frontend also sends `X-Socket-Id: <socket.id>` so broadcasts can identify the originating tab.

**List / filter / delete**

```bash
curl "http://localhost:5000/api/equipment?search=falcon&type=ROV%20System&status=Available" \
  -H "Authorization: Bearer $TOKEN"

curl -X DELETE http://localhost:5000/api/equipment/<id> \
  -H "Authorization: Bearer $TOKEN"
```

### Health check

`GET /api/health` (public) → `200` with status, environment, timestamp and uptime. Used by Docker health checks.

---

## Real-time events (Socket.IO)

**Endpoint:** same host/port as the API (locally `http://localhost:5000`; in Docker the same origin `/socket.io/` proxied by nginx).

### Handshake authentication

Pass the JWT in the Socket.IO `auth` object (or an `Authorization: Bearer` header):

```js
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000', {
  auth: { token }, // JWT from /api/auth/login or /register
  transports: ['websocket', 'polling'],
});
```

- The server verifies the JWT, checks that the user still exists, and attaches `socket.user = { id, name, email }`.
- Missing/invalid tokens are rejected with an `Unauthorized` connect error (`data.code === 'AUTH_REQUIRED'`), with no equipment events delivered.
- After a successful connection the server emits `socket:ready` with `{ message, user, connectedAt }`.

### Server → client events

| Event | When it fires | Payload |
| --- | --- | --- |
| `socket:ready` | Immediately after an authenticated connection | `{ message, user: { id, name, email }, connectedAt }` |
| `equipment:created` | After a `POST /api/equipment` insert succeeds | `{ equipment, meta }` |
| `equipment:updated` | After a `PUT /api/equipment/:id` save actually changes a field | `{ equipment, meta }` |
| `equipment:deleted` | After a `DELETE /api/equipment/:id` delete succeeds | `{ equipment, meta }` |

**Payload shape**

```json
{
  "equipment": {
    "id": "6759f1c2a1b2c3d4e5f60718",
    "name": "Falcon ROV Unit 01",
    "type": "ROV System",
    "status": "In Use",
    "createdAt": "2026-12-19T05:06:11.845Z",
    "updatedAt": "2026-12-24T06:12:44.120Z"
  },
  "meta": {
    "originSocketId": "7f3c1d9e2b4a6f80aa11",
    "actor": { "id": "6759f1c2a1b2c3d4e5f60001", "name": "Demo Operator" },
    "change": "status"
  }
}
```

- `equipment` is the full serialized record (for deletes, the record that was removed).
- `meta.originSocketId` comes from the request's `X-Socket-Id` header (or `null` if absent).
- `meta.actor` identifies the signed-in user who performed the action.
- `meta.change` is present on `equipment:updated`: `"status"` when **only** `status` changed, otherwise `"details"`.

**Delivery and consistency guarantees**

- Events are emitted **only after** the database write resolves; validation errors, no-op updates, or failed writes emit nothing.
- Broadcasts go to **all authenticated sockets** (every tab of every signed-in operator).
- Each tab keeps one socket per signed-in session. React effects attach handlers before connecting and remove the same handler references on cleanup, so re-renders never duplicate listeners.
- The originating tab updates its local store optimistically from the HTTP response and ignores `originSocketId === socket.id` for informational toasts; other tabs merge the event payload and show an informational toast.
- If the socket drops and reconnects, the tab silently refetches `GET /api/equipment` to reconcile any events missed while offline. A snapshot that overlaps a live event is retried so stale data cannot overwrite newer socket updates.
- There are no custom client → server Socket.IO events; all mutations go through the authenticated REST API.

---

## Running with Docker

The Compose stack runs three services on a private network:

| Service | Image / build | Network exposure | Purpose |
| --- | --- | --- | --- |
| `mongo` | `mongo:8.0` | Internal only (no host port) | Database, persisted in the `mongo_data` volume, with a `mongosh` ping health check. |
| `backend` | Built from `backend/Dockerfile` (`node:22-alpine`, non-root `node` user, production deps only) | Internal only (`expose: 5000`) | Express API + Socket.IO. Waits for MongoDB to be healthy. |
| `frontend` | Built from `frontend/Dockerfile` (Node build stage → `nginx:1.27-alpine`) | Host port `3000` → container `80` | Serves the SPA, reverse-proxies `/api/` and `/socket.io/` (with WebSocket upgrade headers) to `backend:5000`. |

The frontend is built with `VITE_API_URL=/api` and an empty `VITE_SOCKET_URL`, so API calls and WebSockets are same-origin through nginx. `CLIENT_ORIGIN` allows the browser origin (`http://localhost:3000` by default).

### 1. Configure

From the repository root:

```bash
# macOS / Linux
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Edit `.env` and set a strong `JWT_SECRET` (≥ 32 characters), e.g. generated with `openssl rand -hex 48` or any password manager. Keep `CLIENT_ORIGIN=http://localhost:3000` unless you change `APP_PORT`.

### 2. Build and start

```bash
docker compose up --build
```

Wait until all three services are healthy, then open **http://localhost:3000**. The first request to `/api/*` is proxied to the backend; Socket.IO upgrades through `/socket.io/` on the same origin.

### 3. Create the demo account and sample equipment (optional)

Run the seed script inside the already-running backend container, passing seed values only for that command:

```bash
docker compose exec -e SEED_NAME="Demo Operator" -e SEED_EMAIL="demo@example.com" -e SEED_PASSWORD="your-strong-password" backend npm run seed
```

Then sign in at http://localhost:3000 with those credentials. Re-running the seed command is safe: the account is left unchanged if it exists, and sample equipment is only inserted when the register is empty.

Alternatively, skip seeding and register your first operator through the UI.

### 4. Useful commands

```bash
docker compose ps                 # service status and health
docker compose logs -f backend    # follow API logs
docker compose down               # stop containers (keeps the mongo_data volume)
docker compose down -v            # stop and delete the database volume (full reset)
docker compose config --quiet     # validate the compose file and variable interpolation
```

### Configuration notes

- To publish the app on another port, set both `APP_PORT` and `CLIENT_ORIGIN` in the root `.env` (for example `APP_PORT=3001`, `CLIENT_ORIGIN=http://localhost:3001`).
- Frontend `.env` files never enter the image: `frontend/.dockerignore` excludes them, and the build uses the compose build args.
- Backend `.env` is also excluded from its image; all runtime configuration comes from Compose environment variables.
- For a non-local deployment, terminate TLS in front of nginx (or extend `nginx.conf`), update `CLIENT_ORIGIN` to the public HTTPS origin, and use a unique `JWT_SECRET`.

---

## Quality checks

| Check | Command | Expected |
| --- | --- | --- |
| Backend integration tests | `cd backend && npm test` | 22 passing tests (auth, validation, CRUD, filters, persistence, socket auth, live events, no-op suppression, unknown-field rejection). Uses an isolated `eyerov_equipment_tracker_test` database and drops it before/after. |
| Frontend lint | `cd frontend && npm run lint` | Exit code 0, no warnings/errors. |
| Frontend production build | `cd frontend && npm run build` | `dist/` generated successfully. |
| Compose validation | `docker compose config --quiet` | Exit code 0 (requires root `.env`). |

The backend test suite requires MongoDB reachable at `mongodb://127.0.0.1:27017` by default; override with `TEST_MONGODB_URI` if needed.

---

## Design notes

- **Visual language** — "Subsea operations control room": ink-navy navigation (`ink` palette), mist canvas `#f3f6f4`, signal-teal brand palette, soft semantics (emerald = Available, sky = In Use, amber = Maintenance). Custom sonar/eye logo and favicon; Manrope for UI text and IBM Plex Mono for telemetry-style labels, both bundled via Fontsource.
- **Accessibility** — semantic landmarks (`aside`, `header`, `main`, `nav`), labelled controls and icon buttons, `aria-current` for active navigation, `aria-pressed` on status quick-actions, focus-visible rings, a focus-trapped modal with Escape/backdrop dismissal, and toast live regions.
- **State management** — no global state library; focused React contexts plus a per-user keyed `SessionProviders` boundary keep session, socket and equipment lifecycles separate. Equipment data lives only in memory and is never stored in `localStorage`.
- **Resilience** — loading skeletons, empty and no-match states, inline API field errors, retryable error panels, heartbeat-based socket status indicator (`Live`, `Connecting`, `Reconnecting`, `Offline`), silent reconnect reconciliation, and a dedicated session-restore retry screen.
- **Scope notes** — the register is shared across all authenticated operators (no per-user ownership or roles); Socket.IO uses the in-memory adapter, which is ideal for a single backend container (for horizontal scaling, add a shared adapter such as Redis and sticky sessions).

---

## Troubleshooting

| Symptom | Likely cause and fix |
| --- | --- |
| `Missing required environment variable: JWT_SECRET` / `MONGODB_URI` | Create `backend/.env` from `backend/.env.example` and fill it in. Docker Compose reads the **root** `.env` instead. |
| Compose error mentioning `JWT_SECRET` | The root `.env` is missing or `JWT_SECRET` is blank. Copy `.env.example` to `.env` and set a 32+ character secret. |
| `JWT_SECRET must be at least 32 characters long in production` | Use a longer random secret for Docker/production. |
| `Origin is not allowed by CORS` | `CLIENT_ORIGIN` must list the exact browser origin (scheme, host, port), comma-separated for multiple origins. |
| Socket stays on "Connecting"/"Reconnecting" | Confirm the frontend's `VITE_SOCKET_URL` points at the Socket.IO origin, or that nginx is proxying `/socket.io/` with WebSocket upgrade headers. Check the browser console for a rejected handshake (usually an expired token). |
| Login works, but live updates do not appear in another tab | Both tabs must be signed in and show the green **Live** indicator. A rejected socket handshake signs that tab out with a toast. |
| `npm run seed` fails with "Set SEED_EMAIL and SEED_PASSWORD" | Add `SEED_EMAIL` and `SEED_PASSWORD` (8+ characters) to `backend/.env`, or pass them with `-e` for Docker. |
| Seed created the account but no assets | The register already contains equipment; the seed script only inserts samples when the register is empty. Delete existing records or use a fresh database/volume. |
| Port 3000 already in use | Set `APP_PORT=3001` and `CLIENT_ORIGIN=http://localhost:3001` in the root `.env`, then `docker compose up -d`. |
| `Found another Vite dev process … (PID …)` | A dev server is already running on port 5173. Use the root `npm run dev`, which reuses a running instance instead of failing. If you started `npm run dev` inside `frontend/` twice, close the extra terminal first. |
| Port 5000 or 5173 in use by another program | The root launcher reports which port is blocked. Stop that program (or change the port), then run `npm run dev` again. |
| Backend tests fail to connect | Ensure MongoDB is running at `127.0.0.1:27017` or set `TEST_MONGODB_URI` to a reachable MongoDB instance. |

---

Built for subsea operations — every asset accounted for, every dive on schedule.

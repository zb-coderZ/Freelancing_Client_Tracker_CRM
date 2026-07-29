# Freelance Client Tracker

A production-quality full-stack app for managing leads, outreach, follow-ups, and converted clients — built for freelancers and small agencies.

**Stack:** React (Vite) + Tailwind CSS on the frontend, FastAPI + MongoDB (Motor) on the backend, JWT authentication.

---

## Project Structure

```
freelance-client-tracker/
├── backend/           FastAPI + MongoDB API
│   ├── app/
│   │   ├── models/       (reserved for future ODM models)
│   │   ├── schemas/      Pydantic request/response schemas
│   │   ├── routers/      auth, clients, followups, activities, dashboard, profile
│   │   ├── utils/        security (JWT/bcrypt), helper functions
│   │   ├── config.py      environment settings
│   │   ├── database.py    Motor client + indexes
│   │   ├── dependencies.py current-user auth dependency
│   │   └── main.py        FastAPI app entrypoint
│   ├── requirements.txt
│   └── .env.example
└── frontend/          React + Vite + Tailwind SPA
    ├── src/
    │   ├── pages/         Login, Register, Dashboard, ClientsList, ClientDetails,
    │   │                   Followups, Settings, Profile, NotFound
    │   ├── components/    Navbar, Sidebar, Modal, ConfirmDialog, StatusBadge,
    │   │                   ClientTable, ClientFormModal, SearchFilterBar, etc.
    │   ├── layouts/       DashboardLayout (sidebar + navbar shell)
    │   ├── context/       AuthContext, ThemeContext (dark mode)
    │   └── api/           axios client + service functions
    ├── package.json
    └── .env.example
```

---

## Prerequisites

- Node.js 18+
- Python 3.11+
- MongoDB running locally (or a MongoDB Atlas connection string)

---

## Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# Edit .env and set MONGO_URI, JWT_SECRET, etc.

uvicorn app.main:app --reload --port 8000
```

The API will be live at `http://localhost:8000`, with interactive docs at `http://localhost:8000/docs`.

### Environment variables (`backend/.env`)

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `DATABASE_NAME` | Database name |
| `JWT_SECRET` | Long random secret for signing JWTs — **change this in production** |
| `JWT_ALGORITHM` | Defaults to `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token lifetime (default 1440 = 24h) |
| `FRONTEND_ORIGIN` | Your frontend URL, for CORS |

---

## Frontend Setup

```bash
cd frontend
npm install

cp .env.example .env
# Edit .env if your API isn't on http://localhost:8000/api

npm run dev
```

The app will be live at `http://localhost:5173`. In dev mode, `/api` requests are proxied to `http://localhost:8000` automatically (see `vite.config.js`).

To build for production:

```bash
npm run build
npm run preview
```

---

## Features

- **Auth:** Register / Login / Logout with JWT. All client, follow-up, note, and activity data is scoped to the logged-in user.
- **Dashboard:** Live counts per pipeline status, conversion rate, upcoming follow-ups, and a recent activity feed.
- **Clients:** Full CRUD, duplicate-name protection, search (name/contact/email), filter by status/category/city, sortable columns, pagination.
- **Status Pipeline:** New Lead → Contacted → Follow Up → Meeting Scheduled → Proposal Sent → Converted / Rejected. Every status change is logged to the activity timeline.
- **Follow-ups:** Schedule a date + reminder note per client; filter by Today / Overdue / Upcoming / Completed / All; mark complete with one click.
- **Notes:** Timestamped notes per client, shown in chronological order.
- **Activity Timeline:** Every create/update/delete/status-change/follow-up-completed/note-added event is recorded automatically.
- **UI:** Premium SaaS-style design — rounded cards, soft shadows, skeleton loaders, empty states, toast notifications, full dark mode.

---

## API Reference

All endpoints are prefixed with `/api` and (except auth) require an `Authorization: Bearer <token>` header.

**Auth**
- `POST /api/auth/register`
- `POST /api/auth/login`

**Clients**
- `GET /api/clients` — query params: `search, status, category, city, sort_by, sort_order, page, limit`
- `GET /api/clients/{id}`
- `POST /api/clients`
- `PUT /api/clients/{id}`
- `DELETE /api/clients/{id}`
- `GET /api/clients/{id}/notes`
- `POST /api/clients/{id}/notes`

**Follow-ups**
- `GET /api/followups?filter=today|overdue|upcoming|completed|all`
- `POST /api/followups`
- `PUT /api/followups/{id}`

**Activities**
- `GET /api/activities?limit=50`

**Dashboard**
- `GET /api/dashboard`

**Profile**
- `GET /api/profile`
- `PUT /api/profile`

Full interactive documentation is available at `/docs` once the backend is running.

---

## Notes on Verification

- Backend: dependencies installed and the FastAPI app was successfully imported with all routes registered (`python -m py_compile` + import check passed).
- Frontend: `npm install` and `npm run build` completed successfully with zero errors.
- Both `node_modules/` and the `dist/` build output were removed before packaging — run `npm install` after unzipping.

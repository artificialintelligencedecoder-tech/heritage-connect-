# HERITAGE CONNECT – Digital Heritage Preservation & Cultural Information Portal

**HERITAGE CONNECT** is a full-stack digital heritage preservation, cultural discovery, and participatory archiving platform. Designed with an editorial museum aesthetic (terracotta, ivory, deep espresso brown, and muted gold), the portal enables users to explore historical monuments, discover cultural festivals, inspect attributed digital archives, browse intangible cultural traditions, navigate an interactive OpenStreetMap heritage atlas, submit community contributions, and manage records through a role-protected Administrator Dashboard.

---

## Key Features & Modules

1. **Home Page (`/`)** – Hero showcase (`"Preserving Our Past, Connecting Our Future."`), live database-driven statistics, featured heritage sites, intangible cultural categories, and upcoming events.
2. **Heritage Site Explorer (`/heritage` & `/heritage/:slug`)** – Real-time search by name/location, multi-facet filtering by district, category, and historical period, sorting, full monument dossiers (architectural significance, cultural importance, verified opening hours, coordinates, references), and related heritage sites. Includes Karnataka demonstration entries (Mysore Palace, Hampi, Bangalore Palace, Gol Gumbaz, Chennakeshava Temple at Belur, Badami Cave Temples, Pattadakal, and Shravanabelagola).
3. **Cultural Events & Festivals (`/events` & `/events/:slug`)** – Upcoming and past cultural events, category and keyword filters, detailed event pages, and an interactive **Calendar View** alongside card views.
4. **Digital Heritage Archives (`/archives`)** – Categorized archive repository for historical photographs, architectural documentation, manuscripts, artwork, oral history records, and folk music notes with copyright/attribution preservation and authenticated media upload (validated via Pillow).
5. **Cultural Knowledge Hub (`/knowledge` & `/knowledge/:slug`)** – Dedicated intangible heritage section covering Traditional Dance Forms, Folk Music, Traditional Clothing, Local Cuisines, Handicrafts, Languages and Literature, Indigenous Customs, and Traditional Art Forms.
6. **Interactive Heritage Map (`/map`)** – Powered by Leaflet and OpenStreetMap (no paid API keys required), featuring category-coded markers, interactive popups with direct links to site dossiers, and synchronized location/category filtering.
7. **Community Contribution Portal (`/contribute`)** – Public submission workflow accepting undocumented heritage sites, historical photographs, stories, practices, and event notices with optional file attachments. All submissions enter a `pending` state and are never published automatically.
8. **Administrator Dashboard (`/admin`)** – JWT + RBAC-protected portal with live KPI cards, 4 Recharts visualizations (Heritage Sites by Category, Cultural Events by Month, Community Contribution Statistics, Archive Collection Distribution), full CRUD for Heritage Sites, Events, Digital Archives, Categories, and a Community Submission Review Queue (Approve/Reject with editorial notes).

---

## Technology Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Lucide React, Leaflet & React Leaflet, Recharts
- **Backend:** Python 3.13, FastAPI, Uvicorn, SQLAlchemy ORM, Pydantic, Pillow, bcrypt, PyJWT
- **Database:** SQLite (`backend/heritage_connect.db`) with relational tables: `Users`, `CulturalCategories`, `HeritageSites`, `CulturalEvents`, `DigitalArchives`, and `CommunitySubmissions`

---

## Project Structure

```text
heritage.comproj/
├── backend/
│   ├── app/
│   │   ├── authentication/    # Password hashing (bcrypt), JWT & RBAC guards
│   │   ├── database/          # SQLite engine, init_db.py, seed.py
│   │   ├── models/            # SQLAlchemy ORM models (6 relational tables)
│   │   ├── routers/           # FastAPI REST endpoints
│   │   ├── schemas/           # Pydantic v2 validation schemas
│   │   ├── services/          # Pillow upload validation & slug utilities
│   │   ├── config.py          # App settings & environment configuration
│   │   └── main.py            # FastAPI application entrypoint
│   ├── tests/                 # Pytest API integration test suite
│   ├── uploads/               # Local uploaded media storage
│   └── requirements.txt
├── frontend/
│   ├── public/images/         # Local heritage & cultural photography assets
│   ├── src/
│   │   ├── components/        # Navbar, Footer, Cards, AdminCharts, AdminModals
│   │   ├── hooks/             # AuthContext (useAuth)
│   │   ├── layouts/           # MainLayout
│   │   ├── pages/             # All 8 modules + About + Login
│   │   ├── services/          # Typed REST API client
│   │   ├── types/             # TypeScript interfaces
│   │   └── utils/             # Date & byte formatters
│   └── package.json
└── README.md
```

---

## Local Setup & Installation (macOS)

### Prerequisites
- Python 3.10+ (tested on Python 3.13.17)
- Node.js 18+ and npm (tested on Node v26.13.1 / npm 11.20.0)

### 1. Backend Setup & Database Initialization

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m app.database.init_db
```

> `init_db` creates `backend/heritage_connect.db` with all 6 relational tables and seeds demonstration records. The FastAPI app also runs `init_db()` automatically on startup.

### 2. Frontend Setup

```bash
cd frontend
npm install
```

## Netlify Deployment

The root `netlify.toml` configures Netlify to build the frontend from `frontend/`, publish
`frontend/dist`, and serve React Router routes through the SPA entry point.

Netlify hosts the frontend only; the FastAPI backend and its database/uploads must be hosted
separately. Set the Netlify environment variable `VITE_API_BASE_URL` to the backend's public
origin (for example, `https://api.example.com`, with no trailing slash) and configure the backend's
`HERITAGE_CORS_ORIGINS` to include the Netlify site origin. Without a deployed backend, the app's
API-backed pages, login, and contribution workflows will not work.

---

## Running the Application (Separate Terminals)

### Terminal 1 – Start the Backend API Server (Port `8000`)

```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

- API Health Check: `http://127.0.0.1:8000/api/health`
- Interactive OpenAPI Docs: `http://127.0.0.1:8000/docs`

### Terminal 2 – Start the Frontend Dev Server (Port `5173`)

```bash
cd frontend
npm run dev
```

Open **`http://localhost:5173`** in your browser. Vite proxies `/api` and `/uploads` requests directly to `http://127.0.0.1:8000`.

### Single-Command Production Mode & Sharing Across Devices

Build the frontend once (`npm run build`), then let FastAPI serve both the REST API and the compiled React SPA on port `8000`:

```bash
cd frontend && npm run build
cd ../backend && source .venv/bin/activate
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

- **Local access:** `http://127.0.0.1:8000`
- **Same Wi-Fi / LAN devices:** `http://<YOUR_MAC_LAN_IP>:8000`
- **Public internet link (free, no account required):**
  ```bash
  cloudflared tunnel --url http://127.0.0.1:8000
  ```

---

## Demonstration Accounts

| Role | Email | Password | Capabilities |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@heritageconnect.org` | `Admin@123` | Full Admin Dashboard, Analytics, CRUD, Submission Moderation, Archive Uploads |
| **Archive Curator** | `curator@heritageconnect.org` | `Curator@123` | Authenticated Digital Archive Uploads |

You can also register new `contributor` accounts from `/login`. Self-registration never grants administrator privileges.

---

## Verification & Testing

Run the backend automated integration test suite:

```bash
cd backend
.venv/bin/pytest -v
```

Run the frontend TypeScript check and production build:

```bash
cd frontend
npm run build
```

---

## Notes & Demonstration Scope

- Pre-populated monument descriptions, coordinates, and event entries are compiled from established public historical references and are clearly labeled with a **Demo Entry** badge.
- Local SQLite (`heritage_connect.db`) and local filesystem storage (`backend/uploads/`) are configured for effortless offline/macOS execution without paid cloud APIs or external map keys.

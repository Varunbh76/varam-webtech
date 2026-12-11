# VarAm WebTech — Premium Digital Agency Platform

A full-stack, animated, SEO-ready digital agency website and CMS/CRM portal built for **VarAm WebTech**, engineered for zero-mandatory-cost hosting and backend operation.

## Key Features
- **Public Agency Website**: Animated hero with 3D-inspired interactive preview, animated statistics counters, services showcase across 6+ specializations, filterable interactive concept portfolio demos, 9-step development timeline, pricing packages, testimonials, FAQ accordion, and a validated 12-field lead generation form.
- **Protected Admin Portal (`/admin/login` & `/admin/*`)**: Role-verified dashboard with Recharts analytics, full Enquiry CRM (search, multi-filters, status pipeline, internal notes, CSV & Excel export), no-code Website CMS, Theme & SEO Settings, and Profile/Password management.
- **Zero-Cost Backend**: Google Sheets (9 tabs) + Google Apps Script (`google-apps-script/Code.gs`) paired with Firebase Auth or Supabase Auth, plus a local development API (`dev-server/server.mjs`) for local end-to-end testing.

## Local Development

### Option 1: Full-Stack Local Mode (Frontend + Local Persistent API)
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local`:
   ```env
   VITE_BACKEND_MODE=local_api
   VITE_AUTH_PROVIDER=local_api
   ```
3. Start the local API server (in terminal 1):
   ```bash
   npm run dev:local-api
   ```
4. Start the Vite frontend (in terminal 2):
   ```bash
   npm run dev
   ```
5. Visit `http://localhost:5173` for the public website and `http://localhost:5173/admin/login` to initialize your first local administrator account securely.

### Option 2: Production Mode (Google Apps Script + Firebase/Supabase)
Copy `.env.example` to `.env`, fill in `VITE_APPS_SCRIPT_URL` and Firebase/Supabase keys, and follow `docs/DEPLOYMENT_AND_SEO_GUIDE.md`.

## Documentation
- [Architecture & Google Sheets Schema](docs/ARCHITECTURE.md)
- [Deployment, Security & SEO Guide](docs/DEPLOYMENT_AND_SEO_GUIDE.md)
- [Administrator User Guide](docs/ADMIN_USER_GUIDE.md)

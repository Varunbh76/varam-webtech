# VarAm WebTech — Application Architecture & Design System

## 1. System Architecture Overview

VarAm WebTech is designed on a **zero-mandatory-cost, serverless JAMstack + Google Sheets** architecture:

```
┌─────────────────────────────────────────────────────────────────────────┐
│ Public Visitor / Admin Browser                                          │
│ React 18 + Vite + Tailwind CSS + Framer Motion + Recharts + RHF         │
├─────────────────────────────────────────────────────────────────────────┤
│ Auth Layer (Admin Only)                                                 │
│ Firebase Auth (Free Spark Plan) OR Supabase Auth (Free Plan)            │
│ -> Issues short-lived signed JWT / ID Token                             │
└───────────────┬─────────────────────────────────────────┬───────────────┘
                │ Public Read & Lead Submit               │ Authenticated CRUD (Bearer / ID Token)
                ▼                                         ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ Google Apps Script Web App (`google-apps-script/Code.gs`)               │
│ - Validates & sanitizes inputs (XSS + Spreadsheet Formula Injection)    │
│ - Rate limiting via CacheService + duplicate enquiry protection         │
│ - Verifies Firebase ID Token / Supabase JWT server-side                 │
│ - Checks AdminUsers allowlist before any admin read/write               │
│ - Writes audit entries to ActivityLogs                                │
└─────────────────────────────────┬───────────────────────────────────────┘
                                  │ SpreadsheetApp (Owner-only execution)
                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ Private Google Sheets Workbook (9 Tabs — Never Shared Publicly)         │
│ Enquiries | WebsiteContent | Services | Portfolio | Testimonials |      │
│ FAQs | AdminUsers | WebsiteSettings | ActivityLogs                      │
└─────────────────────────────────────────────────────────────────────────┘
```

### Local Development & Verification Mode
For local end-to-end testing without an external Google Apps Script deployment, `dev-server/server.mjs` provides a local Node.js HTTP server (`http://localhost:8787`) implementing the exact same REST/RPC contract, persisting data to `dev-server/data/store.json`, using salted `crypto.scryptSync` password hashing and HMAC-SHA256 session tokens. No credentials are ever hardcoded in frontend JavaScript.

---

## 2. Google Sheets Database Schema (9 Tabs)

| Tab Name | Columns | Access Policy |
|---|---|---|
| `Enquiries` | `id`, `enquiryId`, `fullName`, `businessName`, `email`, `mobile`, `businessType`, `websiteType`, `servicesInterested` (JSON array), `budget`, `preferredContact`, `projectDescription`, `referenceUrl`, `additionalRequirements`, `leadStatus`, `assignedPerson`, `internalNotes`, `createdAt`, `updatedAt` | Public `createEnquiry` only; Admin full CRUD |
| `WebsiteContent` | `sectionKey`, `jsonPayload`, `updatedAt`, `updatedBy` | Public read; Admin write |
| `Services` | `id`, `slug`, `title`, `tagline`, `description`, `icon`, `features` (JSON array), `startingPrice`, `deliveryTimeline`, `displayOrder`, `isActive`, `updatedAt` | Public read (active); Admin CRUD |
| `Portfolio` | `id`, `slug`, `projectName`, `category`, `description`, `imageUrl`, `technologies` (JSON array), `demoType`, `demoConfig` (JSON), `isSampleConcept`, `featured`, `displayOrder`, `updatedAt` | Public read; Admin CRUD |
| `Testimonials` | `id`, `clientName`, `role`, `company`, `quote`, `rating`, `projectType`, `isSampleLabel`, `displayOrder`, `isActive` | Public read (active); Admin CRUD |
| `FAQs` | `id`, `question`, `answer`, `category`, `displayOrder`, `isActive` | Public read (active); Admin CRUD |
| `AdminUsers` | `uid`, `email`, `name`, `designation`, `mobile`, `photoUrl`, `role`, `isActive`, `lastLoginAt`, `updatedAt` | **Admin only** (No plaintext passwords!) |
| `WebsiteSettings` | `settingKey`, `settingValue`, `updatedAt`, `updatedBy` | Public safe subset (`theme`, `seo`, `contact`, `branding`); Admin full read/write |
| `ActivityLogs` | `id`, `timestamp`, `actorEmail`, `action`, `entityType`, `entityId`, `summary` | Admin read; server append |

---

## 3. API Endpoints Contract (`Code.gs` & Local Dev API)

All requests use Apps Script Web App (`GET` for public bootstrap, `POST` with `Content-Type: text/plain;charset=utf-8` JSON payload to avoid CORS preflight failures on Google Apps Script):

### Public Endpoints (No Auth Required)
- `GET ?action=getPublicBundle` -> Returns `WebsiteContent`, active `Services`, `Portfolio`, active `Testimonials`, active `FAQs`, and public `WebsiteSettings`.
- `POST { action: "createEnquiry", payload: { ... } }` -> Validates fields, checks rate limit + duplicate window, generates `VW-YYYYMMDD-XXXX`, appends to `Enquiries`, optionally sends acknowledgement email via `MailApp`, logs event, returns `{ ok: true, enquiryId }`.

### Protected Admin Endpoints (`authToken` verified server-side)
- `POST { action: "getDashboardStats", authToken }` -> Aggregated KPI counts, status/business-type breakdowns, recent enquiries, and recent activity logs.
- `POST { action: "getEnquiries", authToken, filters }` -> List all enquiries.
- `POST { action: "updateEnquiry", authToken, id, updates }` -> Update lead status, assigned person, internal notes, or fields.
- `POST { action: "deleteEnquiry", authToken, id }` -> Delete enquiry.
- `POST { action: "upsertService" | "deleteService", authToken, ... }`
- `POST { action: "upsertPortfolio" | "deletePortfolio", authToken, ... }`
- `POST { action: "upsertTestimonial" | "deleteTestimonial", authToken, ... }`
- `POST { action: "upsertFaq" | "deleteFaq", authToken, ... }`
- `POST { action: "updateWebsiteContent", authToken, sections }`
- `POST { action: "updateWebsiteSettings", authToken, settings }`
- `POST { action: "getAdminProfile" | "updateAdminProfile", authToken, profile }`

---

## 4. Website Sitemap & User Flows

### Public Sitemap
- `/` — Home (Hero, Showcase, Stats, Why Choose Us, Services Overview, Featured Sample Projects, 9-Step Process, Packages, Testimonials, FAQ, Final CTA)
- `/about` — About Us (Intro, Vision, Mission, Values, Expertise, Approach, Trust Pillars)
- `/services` & `/services/:slug` — Detailed Services (E-commerce, Gym & Fitness, Business, Personal Portfolio, Custom Development, Additional Services)
- `/portfolio` — Interactive Sample Concept Showcase (Filterable + Interactive Live Demo Preview Modal)
- `/process` — 9-Step Development Process Timeline & Deliverables
- `/contact` — Lead Generation & Free Quote Form + Direct Contact & Social Links

### Admin Sitemap (`/admin/*`)
- `/admin/login` — Separate Secure Admin Login Portal (Firebase / Supabase / Local API Auth)
- `/admin` — Dashboard Overview (KPIs, Recharts Analytics, Recent Enquiries, Activity Feed)
- `/admin/enquiries` — Full Enquiry Grid (Search, Date/Type/Status/Budget Filters, Status Pipeline, Notes, CSV/Excel Export, Delete)
- `/admin/cms` — Website Content Management (Hero, About, Services, Portfolio, Testimonials, FAQs, Packages, Nav/Footer)
- `/admin/settings` — Branding, Logo/Favicon, Theme Colours, Contact & Social, SEO, Notification Settings
- `/admin/profile` — Admin Profile & Password Management

---

## 5. Design System Tokens
- **Deep Navy**: `#080D1C` (`--color-navy`)
- **Electric Blue**: `#2563EB` (`--color-primary`)
- **Violet**: `#7C3AED` (`--color-secondary`)
- **Cyan**: `#06B6D4` (`--color-accent`)
- **White**: `#FFFFFF`
- **Light Surface**: `#F5F7FF` (`--color-surface`)
- **Typography**: `Space Grotesk` (Display Headings), `Plus Jakarta Sans` (Body UI), `JetBrains Mono` (Enquiry IDs, Metrics, Code Badges)

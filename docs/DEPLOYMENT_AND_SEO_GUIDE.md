# VarAm WebTech — Deployment, Security, Free-Tier Limits & SEO Guide

## 1. Free-Tier Subdomain Availability Check
Checked via DNS/HTTP probe on 2026-12-11:
- `https://varamwebtech.pages.dev` — DNS unresolved (available to claim on Cloudflare Pages)
- `https://varamwebtech.vercel.app` — HTTP 404 (available to claim on Vercel)
- `https://varamwebtech.netlify.app` — HTTP 404 (available to claim on Netlify)

> **Important Note on Custom Domains:** Free hosting plans provide complimentary subdomains (such as `varamwebtech.pages.dev`). A custom domain like `www.varamwebtech.com` or `.in` requires purchasing domain registration from a domain registrar (e.g., Cloudflare Registrar, Namecheap, Porkbun).

---

## 2. Step-by-Step Google Sheets + Apps Script Setup

1. Create a new **private** Google Sheet (do **not** share it publicly; keep "Restricted — Only people with access").
2. Open **Extensions → Apps Script**.
3. Replace the default `Code.gs` with the contents of `google-apps-script/Code.gs` from this repository.
4. Save and run the `setupDatabase` function once from the Apps Script editor. Grant spreadsheet permissions when prompted.
   - This automatically creates all **9 required tabs**:
     `Enquiries`, `WebsiteContent`, `Services`, `Portfolio`, `Testimonials`, `FAQs`, `AdminUsers`, `WebsiteSettings`, `ActivityLogs`.
5. Configure **Project Settings → Script Properties**:
   - `AUTH_PROVIDER`: `firebase` (or `supabase`)
   - If using Firebase Auth: `FIREBASE_API_KEY` = your Firebase project's Web API Key.
   - If using Supabase Auth: `SUPABASE_URL` and `SUPABASE_ANON_KEY`.
   - `ADMIN_EMAILS`: comma-separated authorized admin email(s), e.g., `admin@varamwebtech.in`.
6. Deploy as Web App (**Deploy → New deployment → Web app**):
   - **Execute as**: `Me` (the sheet owner)
   - **Who has access**: `Anyone` (required so public visitors can load CMS content and submit enquiries; write/admin endpoints strictly validate the signed Firebase/Supabase token inside `Code.gs` before touching data)
7. Copy the Web App URL (`https://script.google.com/macros/s/.../exec`) into `VITE_APPS_SCRIPT_URL`.

### Security Limitations & Mitigations of Google Apps Script
- **No custom HTTP status codes or OPTIONS preflight**: Apps Script redirects `302` and cannot respond to custom CORS `OPTIONS` preflight headers. Therefore, `apiClient.js` sends `POST` requests with `Content-Type: text/plain;charset=utf-8` and JSON body, which passes browser CORS cleanly without preflight.
- **No passwords in Google Sheets**: `AdminUsers` stores only profile metadata (`uid`, `email`, `name`, `designation`, `mobile`, `photoUrl`, `role`, `isActive`). Authentication happens via Firebase Auth or Supabase Auth, and `Code.gs` verifies every admin token server-side via `UrlFetchApp` before allowing any admin read/write.
- **Spreadsheet Formula Injection Guard**: `sanitizeValue()` strips HTML tags and prefixes leading `=`, `+`, `-`, `@` characters with an apostrophe `'`.
- **Rate Limiting**: `CacheService` enforces a 5-minute duplicate submission window per email + website type.

---

## 3. Creating the First Admin Account Securely

### Option A: Firebase Authentication (Recommended Free Spark Plan)
1. Go to [Firebase Console](https://console.firebase.google.com/) and create a free Spark Plan project.
2. Enable **Authentication → Sign-in method → Email/Password** (disable public sign-up if you do not expose a sign-up screen).
3. Under **Authentication → Users**, click **Add user** and enter the administrator's email and a strong password.
4. Copy the Firebase Web App config (`apiKey`, `authDomain`, `projectId`, `appId`) into `.env` / hosting environment variables.
5. Add the exact same email to `ADMIN_EMAILS` in Apps Script **Script Properties** (and/or a row in the `AdminUsers` tab with `isActive = true`).

### Option B: Supabase Auth (Alternative Free Plan)
1. Create a free project on [Supabase](https://supabase.com/).
2. Enable Email provider under **Authentication → Providers**, and disable open public signups if desired.
3. Add your admin user under **Authentication → Users → Add user**.
4. Set `VITE_AUTH_PROVIDER=supabase`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_ANON_KEY`.

---

## 4. Free Hosting Deployment (Cloudflare Pages / Vercel)

### Deploying to Cloudflare Pages (Recommended)
1. Push this project to a GitHub repository.
2. In Cloudflare Dashboard → **Workers & Pages → Create → Pages → Connect to Git**.
3. Select the repository, set **Project name** to `varamwebtech` (gives `https://varamwebtech.pages.dev`).
4. Build settings:
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
5. Add all `VITE_*` environment variables in Cloudflare Pages **Settings → Environment variables**.
6. `public/_redirects` (`/* /index.html 200`) is already included so `/admin/login` and `/services/*` routes work on refresh.

### Deploying to Vercel Free Plan
1. Import the GitHub repo in [Vercel](https://vercel.com/).
2. Set Project Name to `varamwebtech` (`https://varamwebtech.vercel.app`).
3. `vercel.json` SPA rewrites are pre-configured. Add `VITE_*` env vars and deploy.

---

## 5. Free-Tier Restrictions & Future Scaling Costs
| Service | Free-Tier Limits | When Paid Upgrade Might Be Needed |
|---|---|---|
| Cloudflare Pages | Unlimited bandwidth, 500 builds/month | Commercial team seats or >500 builds/month |
| Vercel Hobby | 100 GB bandwidth/month, non-commercial personal limits | Commercial agency traffic -> Vercel Pro ($20/mo) |
| Google Apps Script (Consumer Gmail) | 100 emails/day (`MailApp`), 20,000 `UrlFetchApp` calls/day, 90 min runtime/day | High-volume transactional emails (>100/day) |
| Google Sheets | Up to 10 million cells per workbook | >50,000 enquiries -> migrate to PostgreSQL/Supabase |
| Firebase Auth (Spark) | 50,000 MAUs free for Email/Password | Enterprise SAML/MFA or >50k monthly active users |

---

## 6. Google Search Console & SEO Indexing Instructions
1. Replace `https://varamwebtech.pages.dev` in `index.html`, `public/robots.txt`, and `public/sitemap.xml` if you deploy to a different subdomain or custom domain.
2. Visit [Google Search Console](https://search.google.com/search-console) and add your live URL property.
3. Copy the HTML meta verification token into **Admin Portal → Website Settings → Google Search Console Verification Meta Content** (or set it in `index.html`).
4. Once verified, open **Sitemaps** in Search Console and submit `sitemap.xml`.
5. Use **URL Inspection → Request Indexing** for `/`, `/services`, `/portfolio`, `/about`, and `/contact`.
6. Optionally paste your GA4 Measurement ID (`G-XXXXXXXXXX`) in **Admin Portal → Website Settings**.

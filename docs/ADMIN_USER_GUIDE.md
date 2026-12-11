# VarAm WebTech — Administrator User Guide

## 1. Accessing the Admin Portal
- Navigate to `/admin/login` (e.g., `https://varamwebtech.pages.dev/admin/login`).
- Sign in using your authorized administrator email and password.
- Unauthenticated visitors attempting to visit `/admin` or any sub-route are automatically redirected to `/admin/login`.

## 2. Dashboard Overview (`/admin`)
- View live KPI metrics: Total Enquiries, New, Contacted, In-Progress, Converted Leads, Rejected/Closed, Portfolio Projects, and Website Analytics status.
- Inspect interactive Recharts graphs (Enquiries by Lead Status and Business Type) and recent Activity Logs.

## 3. Managing Customer Enquiries (`/admin/enquiries`)
- **Search & Filter**: Filter enquiries by keyword, Date Range, Business Type, Website Type, Lead Status, and Budget.
- **Quick Status Updates**: Change a lead's status directly in the table (`New`, `Contacted`, `Discussion`, `Quotation Sent`, `Negotiation`, `Converted`, `Rejected`, `Closed`).
- **View Details & Internal Notes**: Click the Eye icon to read full project requirements, or click the Edit icon to assign a team member and save internal notes.
- **Export**: Click **Export CSV** or **Export Excel** to download the currently filtered enquiry list safely.
- **Delete**: Click the Trash icon and confirm deletion in the modal.

## 4. Updating Website Content Without Code (`/admin/cms`)
- **Hero & Stats**: Update homepage badge, headline, supporting copy, CTA labels, and animated counters.
- **About Us**: Edit company intro, vision, mission, approach, expertise list, and trust points.
- **Services**: Add, edit, or delete services, icons, starting prices, timelines, and feature lists.
- **Portfolio**: Add, edit, or delete sample concept projects, categories, preview image URLs, technologies, and interactive demo types.
- **Packages / Testimonials / FAQs / Nav & Footer**: Full editing and CRUD support. All saved changes immediately reflect on the public website.

## 5. Website Settings & Theme (`/admin/settings`)
- Update Company Name, Tagline, Custom Logo URL, Favicon URL, Contact Email, Phone, WhatsApp Number, Office Address, and Social Media links.
- Customize website theme colours (`Deep Navy`, `Electric Blue`, `Violet`, `Cyan`, `Light Surface`) with live colour pickers.
- Configure SEO titles/descriptions, GA4 Measurement ID, Google Search Console tag, and email notification preferences.

## 6. Admin Profile & Password (`/admin/profile`)
- Update your display name, mobile number, designation, and profile photo URL.
- Change your password securely by entering your current password and new password.

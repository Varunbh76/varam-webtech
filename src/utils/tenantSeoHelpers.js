import { slugifyText } from '../data/builderTemplates';

const RESERVED_SLUGS = new Set([
  'admin',
  'client',
  'login',
  'api',
  'services',
  'portfolio',
  'about',
  'contact',
  'process',
  'templates',
  'pricing',
]);

export function validatePublishReadiness(config) {
  const errors = [];
  const info = config?.businessInfo || {};
  const slug = slugifyText(info.slug || '');

  if (!info.businessName || info.businessName.trim().length < 2) {
    errors.push('Business / Brand Name is required (minimum 2 characters).');
  }
  if (!slug || slug.length < 3) {
    errors.push('Website URL slug must be at least 3 characters (letters, numbers, hyphens).');
  } else if (RESERVED_SLUGS.has(slug)) {
    errors.push(`"${slug}" is a reserved system slug. Please choose another URL slug.`);
  }
  if (!info.email && !info.phone && !info.whatsappNumber) {
    errors.push('Provide at least one contact method (Email, Phone, or WhatsApp Number).');
  }
  if (info.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.email.trim())) {
    errors.push('Business Email address format is invalid.');
  }
  const activeSections = (config?.sections || []).filter((s) => s.isVisible);
  if (activeSections.length === 0) {
    errors.push('At least one visible section must be enabled before publishing.');
  }

  return {
    valid: errors.length === 0,
    errors,
    cleanSlug: slug,
  };
}

export function generateTenantSitemapXml(config, siteOrigin = 'https://varamwebtech.pages.dev') {
  const slug = slugifyText(config?.businessInfo?.slug || '');
  const baseUrl = `${siteOrigin.replace(/\/$/, '')}/client/${slug}`;
  const enabledPages = (config?.pages || []).filter((p) => p.isEnabled !== false);
  const lastMod = new Date().toISOString().slice(0, 10);

  const urls = enabledPages.map((p) => {
    const loc = p.slug ? `${baseUrl}/${p.slug}` : baseUrl;
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastMod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${p.slug ? '0.8' : '1.0'}</priority>\n  </url>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`;
}

export function downloadTextFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportClientEnquiriesCsv(rows = [], businessSlug = 'client') {
  const safeCell = (val) => {
    const str = String(val ?? '');
    const clean = /^[=+\-@]/.test(str) ? `'${str}` : str;
    return `"${clean.replace(/"/g, '""')}"`;
  };
  const headers = [
    'Sl. No.',
    'Enquiry ID',
    'Visitor Name',
    'Email',
    'Mobile Number',
    'Business Name',
    'Subject',
    'Description',
    'Status',
    'Date',
    'Notes',
  ];
  const lines = [headers.map(safeCell).join(',')];
  rows.forEach((r, idx) => {
    lines.push(
      [
        idx + 1,
        r.enquiryId,
        r.visitorName,
        r.email,
        r.mobile,
        r.businessName || '',
        r.subject,
        r.description,
        r.status,
        r.createdAt ? new Date(r.createdAt).toLocaleString() : '',
        r.notes || '',
      ]
        .map(safeCell)
        .join(',')
    );
  });
  downloadTextFile(
    `${businessSlug || 'client'}-enquiries-${new Date().toISOString().slice(0, 10)}.csv`,
    '\uFEFF' + lines.join('\r\n'),
    'text/csv;charset=utf-8;'
  );
}

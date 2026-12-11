function sanitizeCsvCell(val) {
  const str = String(val ?? '');
  // Guard against Excel CSV formula injection
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function exportEnquiriesToCsv(rows = []) {
  const headers = [
    'Sl. No.',
    'Enquiry ID',
    'Customer Name',
    'Business Name',
    'Email',
    'Mobile Number',
    'Business Type',
    'Website Type',
    'Services Interested In',
    'Budget',
    'Preferred Contact',
    'Enquiry Date',
    'Lead Status',
    'Assigned Person',
    'Project Description',
    'Reference URL',
    'Additional Requirements',
    'Internal Notes',
  ];

  const lines = [headers.map(sanitizeCsvCell).join(',')];

  rows.forEach((row, idx) => {
    const services = Array.isArray(row.servicesInterested)
      ? row.servicesInterested.join('; ')
      : row.servicesInterested || '';
    const cols = [
      idx + 1,
      row.enquiryId,
      row.fullName,
      row.businessName,
      row.email,
      row.mobile,
      row.businessType,
      row.websiteType,
      services,
      row.budget,
      row.preferredContact,
      row.createdAt ? new Date(row.createdAt).toLocaleString() : '',
      row.leadStatus,
      row.assignedPerson || '',
      row.projectDescription,
      row.referenceUrl || '',
      row.additionalRequirements || '',
      row.internalNotes || '',
    ];
    lines.push(cols.map(sanitizeCsvCell).join(','));
  });

  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `varam-enquiries-${new Date().toISOString().slice(0, 10)}.csv`);
}

export function exportEnquiriesToExcel(rows = []) {
  const escapeHtml = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const tableRows = rows
    .map(
      (r, idx) => `<tr>
        <td>${idx + 1}</td>
        <td>${escapeHtml(r.enquiryId)}</td>
        <td>${escapeHtml(r.fullName)}</td>
        <td>${escapeHtml(r.businessName)}</td>
        <td>${escapeHtml(r.email)}</td>
        <td>${escapeHtml(r.mobile)}</td>
        <td>${escapeHtml(r.businessType)}</td>
        <td>${escapeHtml(r.websiteType)}</td>
        <td>${escapeHtml(r.budget)}</td>
        <td>${escapeHtml(r.createdAt ? new Date(r.createdAt).toLocaleString() : '')}</td>
        <td>${escapeHtml(r.leadStatus)}</td>
        <td>${escapeHtml(r.assignedPerson || '')}</td>
        <td>${escapeHtml(r.internalNotes || '')}</td>
      </tr>`
    )
    .join('');

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
    <head><meta charset="UTF-8" /></head>
    <body>
      <table border="1">
        <thead>
          <tr>
            <th>Sl. No.</th><th>Enquiry ID</th><th>Customer Name</th><th>Business Name</th>
            <th>Email</th><th>Mobile Number</th><th>Business Type</th><th>Website Type</th>
            <th>Budget</th><th>Enquiry Date</th><th>Lead Status</th><th>Assigned Person</th><th>Internal Notes</th>
          </tr>
        </thead>
        <tbody>${tableRows}</tbody>
      </table>
    </body>
    </html>`;

  const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  triggerDownload(blob, `varam-enquiries-${new Date().toISOString().slice(0, 10)}.xls`);
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

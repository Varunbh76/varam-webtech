/**
 * VarAm WebTech — Google Apps Script Backend API (Google Sheets Database)
 *
 * SECURITY ARCHITECTURE:
 * 1. Keep the Google Sheet PRIVATE (Restricted to owner only). Never share publicly.
 * 2. Deploy this script as a Web App:
 *    - Execute as: Me (Owner)
 *    - Who has access: Anyone (required so public website can fetch content & submit enquiries)
 * 3. Store Script Properties (Project Settings -> Script Properties):
 *    - SPREADSHEET_ID: <Your Google Sheet ID> (optional if script is bound to the sheet)
 *    - AUTH_PROVIDER: "firebase" OR "supabase"
 *    - FIREBASE_API_KEY: <Your Firebase Web API Key> (if using Firebase Auth)
 *    - SUPABASE_URL: <https://xxx.supabase.co> (if using Supabase Auth)
 *    - SUPABASE_ANON_KEY: <Your Supabase Anon Key> (if using Supabase Auth)
 *    - ADMIN_EMAILS: comma-separated fallback allowlist, e.g. "admin@varamwebtech.in"
 * 4. NEVER store admin passwords in Google Sheets. Authentication is verified cryptographically
 *    against Firebase Auth or Supabase Auth via their verification APIs.
 */

const TABS = {
  ENQUIRIES: 'Enquiries',
  WEBSITE_CONTENT: 'WebsiteContent',
  SERVICES: 'Services',
  PORTFOLIO: 'Portfolio',
  TESTIMONIALS: 'Testimonials',
  FAQS: 'FAQs',
  ADMIN_USERS: 'AdminUsers',
  WEBSITE_SETTINGS: 'WebsiteSettings',
  ACTIVITY_LOGS: 'ActivityLogs',
};

const HEADERS = {
  [TABS.ENQUIRIES]: [
    'id', 'enquiryId', 'fullName', 'businessName', 'email', 'mobile',
    'businessType', 'websiteType', 'servicesInterested', 'budget',
    'preferredContact', 'projectDescription', 'referenceUrl',
    'additionalRequirements', 'leadStatus', 'assignedPerson',
    'internalNotes', 'createdAt', 'updatedAt'
  ],
  [TABS.WEBSITE_CONTENT]: ['sectionKey', 'jsonPayload', 'updatedAt', 'updatedBy'],
  [TABS.SERVICES]: [
    'id', 'slug', 'title', 'tagline', 'description', 'icon', 'features',
    'startingPrice', 'deliveryTimeline', 'displayOrder', 'isActive', 'updatedAt'
  ],
  [TABS.PORTFOLIO]: [
    'id', 'slug', 'projectName', 'category', 'description', 'imageUrl',
    'technologies', 'demoType', 'demoConfig', 'isSampleConcept', 'featured',
    'displayOrder', 'updatedAt'
  ],
  [TABS.TESTIMONIALS]: [
    'id', 'clientName', 'role', 'company', 'quote', 'rating',
    'projectType', 'displayOrder', 'isActive'
  ],
  [TABS.FAQS]: ['id', 'question', 'answer', 'category', 'displayOrder', 'isActive'],
  [TABS.ADMIN_USERS]: [
    'uid', 'email', 'name', 'designation', 'mobile', 'photoUrl',
    'role', 'isActive', 'lastLoginAt', 'updatedAt'
  ],
  [TABS.WEBSITE_SETTINGS]: ['settingKey', 'settingValue', 'updatedAt', 'updatedBy'],
  [TABS.ACTIVITY_LOGS]: ['id', 'timestamp', 'actorEmail', 'action', 'entityType', 'entityId', 'summary'],
};

const FALLBACK_SPREADSHEET_ID = '1Kr9xG5mYKdbBn_LOXPap2ReMVsvIZOi5HhogN--uPwI';

function getSpreadsheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss) return ss;
  var propId = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID') || FALLBACK_SPREADSHEET_ID;
  if (propId) {
    return SpreadsheetApp.openById(propId.trim());
  }
  throw new Error('Spreadsheet not bound. Set SPREADSHEET_ID in Script Properties.');
}

function setupDatabase() {
  const ss = getSpreadsheet();
  Object.keys(HEADERS).forEach((tabName) => {
    let sheet = ss.getSheetByName(tabName);
    if (!sheet) {
      sheet = ss.insertSheet(tabName);
    }
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS[tabName]);
      sheet.getRange(1, 1, 1, HEADERS[tabName].length).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
  });
  return 'All 9 VarAm WebTech tabs initialized successfully.';
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || 'getPublicBundle';
    if (action === 'getPublicBundle') {
      return jsonResponse({ ok: true, data: buildPublicBundle() });
    }
    return jsonResponse({ ok: false, error: 'Unknown GET action' });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const action = body.action;

    if (action === 'createEnquiry') {
      return jsonResponse(handleCreateEnquiry(body.payload || {}));
    }

    // All other actions require verified Admin token
    const adminUser = verifyAdminAuth(body.authToken);

    switch (action) {
      case 'getDashboardStats':
        return jsonResponse({ ok: true, data: buildDashboardStats() });
      case 'getEnquiries':
        return jsonResponse({ ok: true, data: readSheetObjects(TABS.ENQUIRIES).reverse() });
      case 'updateEnquiry':
        return jsonResponse({ ok: true, data: handleUpdateEnquiry(body.id, body.updates || {}, adminUser) });
      case 'deleteEnquiry':
        return jsonResponse({ ok: true, deleted: deleteRowById(TABS.ENQUIRIES, 'id', body.id, adminUser, 'Enquiry') });
      case 'upsertService':
        return jsonResponse({ ok: true, data: upsertGeneric(TABS.SERVICES, body.service, adminUser, 'Service') });
      case 'deleteService':
        return jsonResponse({ ok: true, deleted: deleteRowById(TABS.SERVICES, 'id', body.id, adminUser, 'Service') });
      case 'upsertPortfolio':
        return jsonResponse({ ok: true, data: upsertGeneric(TABS.PORTFOLIO, body.project, adminUser, 'Portfolio') });
      case 'deletePortfolio':
        return jsonResponse({ ok: true, deleted: deleteRowById(TABS.PORTFOLIO, 'id', body.id, adminUser, 'Portfolio') });
      case 'upsertTestimonial':
        return jsonResponse({ ok: true, data: upsertGeneric(TABS.TESTIMONIALS, body.testimonial, adminUser, 'Testimonial') });
      case 'deleteTestimonial':
        return jsonResponse({ ok: true, deleted: deleteRowById(TABS.TESTIMONIALS, 'id', body.id, adminUser, 'Testimonial') });
      case 'upsertFaq':
        return jsonResponse({ ok: true, data: upsertGeneric(TABS.FAQS, body.faq, adminUser, 'FAQ') });
      case 'deleteFaq':
        return jsonResponse({ ok: true, deleted: deleteRowById(TABS.FAQS, 'id', body.id, adminUser, 'FAQ') });
      case 'updateWebsiteContent':
        return jsonResponse({ ok: true, data: saveWebsiteContent(body.content || {}, adminUser) });
      case 'updateWebsiteSettings':
        return jsonResponse({ ok: true, data: saveWebsiteSettings(body.settings || {}, adminUser) });
      case 'syncDefaultBundle':
        return jsonResponse({ ok: true, data: syncDefaultBundle(body.bundle || {}, adminUser) });
      case 'getAdminProfile':
        return jsonResponse({ ok: true, data: getOrCreateAdminProfile(adminUser) });
      case 'updateAdminProfile':
        return jsonResponse({ ok: true, data: updateAdminProfile(adminUser, body.profile || {}) });
      default:
        return jsonResponse({ ok: false, error: 'Unsupported action: ' + action });
    }
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

/* ---------------- AUTHENTICATION & AUTHORIZATION ---------------- */

function verifyAdminAuth(token) {
  if (!token || typeof token !== 'string') {
    throw new Error('Unauthorized: Missing authentication token.');
  }
  const props = PropertiesService.getScriptProperties();
  const provider = props.getProperty('AUTH_PROVIDER') || 'firebase';
  let verifiedEmail = '';
  let uid = '';

  if (provider === 'firebase') {
    const apiKey = props.getProperty('FIREBASE_API_KEY');
    if (!apiKey) throw new Error('Server misconfigured: FIREBASE_API_KEY missing in Script Properties.');
    const resp = UrlFetchApp.fetch(
      'https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + encodeURIComponent(apiKey),
      {
        method: 'post',
        contentType: 'application/json',
        payload: JSON.stringify({ idToken: token }),
        muteHttpExceptions: true,
      }
    );
    const data = JSON.parse(resp.getContentText() || '{}');
    if (resp.getResponseCode() !== 200 || !data.users || !data.users.length) {
      throw new Error('Unauthorized: Invalid or expired Firebase token.');
    }
    verifiedEmail = (data.users[0].email || '').toLowerCase();
    uid = data.users[0].localId || '';
  } else if (provider === 'supabase') {
    const sbUrl = props.getProperty('SUPABASE_URL');
    const sbKey = props.getProperty('SUPABASE_ANON_KEY');
    if (!sbUrl || !sbKey) throw new Error('Server misconfigured: Supabase properties missing.');
    const resp = UrlFetchApp.fetch(sbUrl.replace(/\/$/, '') + '/auth/v1/user', {
      method: 'get',
      headers: { Authorization: 'Bearer ' + token, apikey: sbKey },
      muteHttpExceptions: true,
    });
    const data = JSON.parse(resp.getContentText() || '{}');
    if (resp.getResponseCode() !== 200 || !data.email) {
      throw new Error('Unauthorized: Invalid or expired Supabase token.');
    }
    verifiedEmail = data.email.toLowerCase();
    uid = data.id || '';
  } else {
    throw new Error('Unsupported AUTH_PROVIDER configured.');
  }

  // Verify email is an active admin in AdminUsers tab OR ADMIN_EMAILS property
  const allowProp = (props.getProperty('ADMIN_EMAILS') || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const adminRows = readSheetObjects(TABS.ADMIN_USERS);
  const matchedRow = adminRows.find(
    (r) => String(r.email || '').toLowerCase() === verifiedEmail && String(r.isActive) !== 'false'
  );

  if (!matchedRow && allowProp.indexOf(verifiedEmail) === -1) {
    throw new Error('Forbidden: Account is not listed as an active administrator.');
  }

  return { uid: uid, email: verifiedEmail };
}

/* ---------------- SANITIZATION & HELPERS ---------------- */

function sanitizeValue(val) {
  if (typeof val !== 'string') return val;
  // Strip HTML tags and guard against Google Sheets formula injection
  var clean = val.replace(/<[^>]*>?/gm, '').trim();
  if (/^[=+\-@]/.test(clean)) {
    clean = "'" + clean;
  }
  return clean;
}

function getSheet(name) {
  const ss = getSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    setupDatabase();
    sheet = ss.getSheetByName(name);
  }
  return sheet;
}

function readSheetObjects(tabName) {
  const sheet = getSheet(tabName);
  const values = sheet.getDataRange().getValues();
  if (values.length <= 1) return [];
  const headers = values[0];
  return values.slice(1).map((row) => {
    const obj = {};
    headers.forEach((h, i) => {
      let cell = row[i];
      if (typeof cell === 'string' && (cell.startsWith('[') || cell.startsWith('{'))) {
        try {
          cell = JSON.parse(cell);
        } catch (e) {}
      }
      if (cell === 'true') cell = true;
      if (cell === 'false') cell = false;
      obj[h] = cell;
    });
    return obj;
  });
}

function appendObject(tabName, obj) {
  const sheet = getSheet(tabName);
  const headers = HEADERS[tabName];
  const row = headers.map((h) => {
    const v = obj[h];
    if (Array.isArray(v) || (v && typeof v === 'object')) return JSON.stringify(v);
    return v === undefined || v === null ? '' : sanitizeValue(v);
  });
  sheet.appendRow(row);
}

function logActivity(actorEmail, action, entityType, entityId, summary) {
  appendObject(TABS.ACTIVITY_LOGS, {
    id: Utilities.getUuid(),
    timestamp: new Date().toISOString(),
    actorEmail: actorEmail,
    action: action,
    entityType: entityType,
    entityId: entityId,
    summary: summary,
  });
}

/* ---------------- PUBLIC ENQUIRY CREATION ---------------- */

function handleCreateEnquiry(payload) {
  const required = ['fullName', 'businessName', 'email', 'mobile', 'businessType', 'websiteType', 'budget', 'projectDescription'];
  for (var i = 0; i < required.length; i++) {
    if (!payload[required[i]] || String(payload[required[i]]).trim() === '') {
      throw new Error('Validation failed: ' + required[i] + ' is required.');
    }
  }

  const email = String(payload.email).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Validation failed: Invalid email format.');
  }
  const mobile = String(payload.mobile).trim();
  if (!/^[0-9+\-\s()]{7,20}$/.test(mobile)) {
    throw new Error('Validation failed: Invalid mobile number format.');
  }
  if (String(payload.projectDescription).trim().length < 15) {
    throw new Error('Validation failed: Project description must be at least 15 characters.');
  }
  const refUrl = String(payload.referenceUrl || '').trim();
  if (refUrl && !/^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w\-./?%&=]*)?$/i.test(refUrl)) {
    throw new Error('Validation failed: Invalid Reference Website URL.');
  }

  // Rate limit + duplicate check using CacheService (5 minute window)
  const cache = CacheService.getScriptCache();
  const dedupeKey = 'enq_' + Utilities.base64Encode(email + '::' + payload.websiteType).slice(0, 40);
  if (cache.get(dedupeKey)) {
    throw new Error('Duplicate enquiry detected. Please wait a few minutes before submitting again.');
  }
  cache.put(dedupeKey, '1', 300);

  const now = new Date();
  const datePart = Utilities.formatDate(now, 'UTC', 'yyyyMMdd');
  const randPart = Math.floor(1000 + Math.random() * 9000);
  const enquiryId = 'VW-' + datePart + '-' + randPart;
  const id = Utilities.getUuid();

  const record = {
    id: id,
    enquiryId: enquiryId,
    fullName: payload.fullName,
    businessName: payload.businessName,
    email: email,
    mobile: payload.mobile,
    businessType: payload.businessType,
    websiteType: payload.websiteType,
    servicesInterested: payload.servicesInterested || [],
    budget: payload.budget,
    preferredContact: payload.preferredContact || 'Email',
    projectDescription: payload.projectDescription,
    referenceUrl: payload.referenceUrl || '',
    additionalRequirements: payload.additionalRequirements || '',
    leadStatus: 'New',
    assignedPerson: '',
    internalNotes: '',
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };

  appendObject(TABS.ENQUIRIES, record);
  logActivity('public-visitor', 'CREATE_ENQUIRY', 'Enquiry', enquiryId, 'New enquiry from ' + sanitizeValue(payload.businessName));

  // Optional free MailApp acknowledgement
  var emailAckSent = false;
  try {
    const settings = readSettingsObject();
    const notif = settings.notifications || {};
    if (notif.enableEmailAck !== false && MailApp.getRemainingDailyQuota() > 2) {
      MailApp.sendEmail({
        to: email,
        subject: notif.ackSubject || 'Enquiry Received (' + enquiryId + ') — VarAm WebTech',
        body:
          'Hello ' + payload.fullName + ',\n\n' +
          (notif.ackBody || 'Thank you for contacting VarAm WebTech. We have received your enquiry.') +
          '\n\nReference Number: ' + enquiryId +
          '\nWebsite Type: ' + payload.websiteType +
          '\n\nBest regards,\nVarAm WebTech',
      });
      emailAckSent = true;
    }
    if (notif.notifyAdminEmail && MailApp.getRemainingDailyQuota() > 1) {
      MailApp.sendEmail({
        to: notif.notifyAdminEmail,
        subject: '[New Lead] ' + enquiryId + ' — ' + payload.businessName,
        body: 'Name: ' + payload.fullName + '\nEmail: ' + email + '\nMobile: ' + payload.mobile + '\nBudget: ' + payload.budget + '\nDescription: ' + payload.projectDescription,
      });
    }
  } catch (mailErr) {
    // Do not fail enquiry creation if MailApp quota is exceeded
  }

  return { ok: true, enquiryId: enquiryId, id: id, emailAckSent: emailAckSent };
}

/* ---------------- ADMIN CRUD OPERATIONS ---------------- */

function handleUpdateEnquiry(id, updates, adminUser) {
  const sheet = getSheet(TABS.ENQUIRIES);
  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  const idCol = headers.indexOf('id');

  for (var r = 1; r < values.length; r++) {
    if (values[r][idCol] === id) {
      const updated = {};
      headers.forEach((h, c) => {
        var val = updates[h] !== undefined ? updates[h] : values[r][c];
        if (h === 'updatedAt') val = new Date().toISOString();
        if (Array.isArray(val) || (val && typeof val === 'object')) {
          sheet.getRange(r + 1, c + 1).setValue(JSON.stringify(val));
          updated[h] = val;
        } else {
          const safe = sanitizeValue(val);
          sheet.getRange(r + 1, c + 1).setValue(safe);
          updated[h] = safe;
        }
      });
      logActivity(adminUser.email, 'UPDATE_ENQUIRY', 'Enquiry', updated.enquiryId || id, 'Updated enquiry status/details');
      return updated;
    }
  }
  throw new Error('Enquiry not found.');
}

function upsertGeneric(tabName, obj, adminUser, entityLabel) {
  const sheet = getSheet(tabName);
  const headers = HEADERS[tabName];
  const values = sheet.getDataRange().getValues();
  const idCol = headers.indexOf('id');
  const item = Object.assign({}, obj);
  if (!item.id) item.id = entityLabel.toLowerCase() + '-' + Date.now();
  if (headers.indexOf('updatedAt') !== -1) item.updatedAt = new Date().toISOString();

  for (var r = 1; r < values.length; r++) {
    if (values[r][idCol] === item.id) {
      headers.forEach((h, c) => {
        const v = item[h];
        const cellVal = Array.isArray(v) || (v && typeof v === 'object') ? JSON.stringify(v) : sanitizeValue(v ?? '');
        sheet.getRange(r + 1, c + 1).setValue(cellVal);
      });
      logActivity(adminUser.email, 'UPDATE_' + entityLabel.toUpperCase(), entityLabel, item.id, 'Updated ' + entityLabel);
      return item;
    }
  }

  appendObject(tabName, item);
  logActivity(adminUser.email, 'CREATE_' + entityLabel.toUpperCase(), entityLabel, item.id, 'Created ' + entityLabel);
  return item;
}

function deleteRowById(tabName, idKey, idVal, adminUser, entityLabel) {
  const sheet = getSheet(tabName);
  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  const idCol = headers.indexOf(idKey);
  for (var r = 1; r < values.length; r++) {
    if (values[r][idCol] === idVal) {
      sheet.deleteRow(r + 1);
      logActivity(adminUser.email, 'DELETE_' + entityLabel.toUpperCase(), entityLabel, idVal, 'Deleted ' + entityLabel);
      return true;
    }
  }
  throw new Error(entityLabel + ' not found.');
}

function saveWebsiteContent(contentObj, adminUser) {
  const sheet = getSheet(TABS.WEBSITE_CONTENT);
  sheet.clearContents();
  sheet.appendRow(HEADERS[TABS.WEBSITE_CONTENT]);
  sheet.getRange(1, 1, 1, HEADERS[TABS.WEBSITE_CONTENT].length).setFontWeight('bold');
  sheet.setFrozenRows(1);
  Object.keys(contentObj).forEach((sectionKey) => {
    appendObject(TABS.WEBSITE_CONTENT, {
      sectionKey: sectionKey,
      jsonPayload: contentObj[sectionKey],
      updatedAt: new Date().toISOString(),
      updatedBy: adminUser.email,
    });
  });
  logActivity(adminUser.email, 'UPDATE_WEBSITE_CONTENT', 'WebsiteContent', 'all', 'Updated website CMS content');
  return contentObj;
}

function saveWebsiteSettings(settingsObj, adminUser) {
  const sheet = getSheet(TABS.WEBSITE_SETTINGS);
  sheet.clearContents();
  sheet.appendRow(HEADERS[TABS.WEBSITE_SETTINGS]);
  sheet.getRange(1, 1, 1, HEADERS[TABS.WEBSITE_SETTINGS].length).setFontWeight('bold');
  sheet.setFrozenRows(1);
  Object.keys(settingsObj).forEach((settingKey) => {
    appendObject(TABS.WEBSITE_SETTINGS, {
      settingKey: settingKey,
      settingValue: settingsObj[settingKey],
      updatedAt: new Date().toISOString(),
      updatedBy: adminUser.email,
    });
  });
  logActivity(adminUser.email, 'UPDATE_WEBSITE_SETTINGS', 'WebsiteSettings', 'all', 'Updated website settings');
  return settingsObj;
}

function replaceTabRows(tabName, items) {
  const sheet = getSheet(tabName);
  sheet.clearContents();
  sheet.appendRow(HEADERS[tabName]);
  sheet.getRange(1, 1, 1, HEADERS[tabName].length).setFontWeight('bold');
  sheet.setFrozenRows(1);
  (items || []).forEach((item) => appendObject(tabName, item));
}

function syncDefaultBundle(bundle, adminUser) {
  if (bundle.settings) saveWebsiteSettings(bundle.settings, adminUser);
  if (bundle.content) saveWebsiteContent(bundle.content, adminUser);
  if (Array.isArray(bundle.services)) replaceTabRows(TABS.SERVICES, bundle.services);
  if (Array.isArray(bundle.portfolio)) replaceTabRows(TABS.PORTFOLIO, bundle.portfolio);
  if (Array.isArray(bundle.testimonials)) replaceTabRows(TABS.TESTIMONIALS, bundle.testimonials);
  if (Array.isArray(bundle.faqs)) replaceTabRows(TABS.FAQS, bundle.faqs);
  getOrCreateAdminProfile(adminUser);
  logActivity(adminUser.email, 'SYNC_STANDARD_DATA', 'AllTabs', 'standard-company', 'Synced standard VarAm WebTech data to Google Sheets');
  return buildPublicBundle();
}

function readSettingsObject() {
  const rows = readSheetObjects(TABS.WEBSITE_SETTINGS);
  const out = {};
  rows.forEach((r) => {
    if (r.settingKey) out[r.settingKey] = r.settingValue;
  });
  return out;
}

function readContentObject() {
  const rows = readSheetObjects(TABS.WEBSITE_CONTENT);
  const out = {};
  rows.forEach((r) => {
    if (r.sectionKey) out[r.sectionKey] = r.jsonPayload;
  });
  return out;
}

function buildPublicBundle() {
  const settings = readSettingsObject();
  // Strip private notification settings from public bundle
  if (settings.notifications) {
    delete settings.notifications.notifyAdminEmail;
  }
  return {
    settings: settings,
    content: readContentObject(),
    services: readSheetObjects(TABS.SERVICES),
    portfolio: readSheetObjects(TABS.PORTFOLIO),
    testimonials: readSheetObjects(TABS.TESTIMONIALS),
    faqs: readSheetObjects(TABS.FAQS),
  };
}

function buildDashboardStats() {
  const enquiries = readSheetObjects(TABS.ENQUIRIES);
  const portfolio = readSheetObjects(TABS.PORTFOLIO);
  const logs = readSheetObjects(TABS.ACTIVITY_LOGS).reverse().slice(0, 15);

  const statusCounts = {};
  const businessCounts = {};
  let newCount = 0;
  let contactedCount = 0;
  let inProgressCount = 0;
  let convertedCount = 0;
  let closedCount = 0;

  enquiries.forEach((e) => {
    const st = e.leadStatus || 'New';
    statusCounts[st] = (statusCounts[st] || 0) + 1;
    const bt = e.businessType || 'Other';
    businessCounts[bt] = (businessCounts[bt] || 0) + 1;

    if (st === 'New') newCount++;
    else if (st === 'Contacted') contactedCount++;
    else if (st === 'Discussion' || st === 'Quotation Sent' || st === 'Negotiation') inProgressCount++;
    else if (st === 'Converted') convertedCount++;
    else if (st === 'Rejected' || st === 'Closed') closedCount++;
  });

  return {
    totalEnquiries: enquiries.length,
    newEnquiries: newCount,
    contactedEnquiries: contactedCount,
    inProgressEnquiries: inProgressCount,
    convertedLeads: convertedCount,
    closedEnquiries: closedCount,
    portfolioProjects: portfolio.length,
    byStatus: Object.keys(statusCounts).map((k) => ({ name: k, count: statusCounts[k] })),
    byBusinessType: Object.keys(businessCounts).map((k) => ({ name: k, count: businessCounts[k] })),
    recentEnquiries: enquiries.slice(-6).reverse(),
    recentLogs: logs,
  };
}

function getOrCreateAdminProfile(adminUser) {
  const rows = readSheetObjects(TABS.ADMIN_USERS);
  const found = rows.find((r) => String(r.email || '').toLowerCase() === adminUser.email);
  if (found) return found;
  const created = {
    uid: adminUser.uid,
    email: adminUser.email,
    name: 'VarAm Administrator',
    designation: 'Administrator',
    mobile: '',
    photoUrl: '',
    role: 'admin',
    isActive: true,
    lastLoginAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  appendObject(TABS.ADMIN_USERS, created);
  return created;
}

function updateAdminProfile(adminUser, profile) {
  const sheet = getSheet(TABS.ADMIN_USERS);
  const headers = HEADERS[TABS.ADMIN_USERS];
  const values = sheet.getDataRange().getValues();
  const emailCol = headers.indexOf('email');

  for (var r = 1; r < values.length; r++) {
    if (String(values[r][emailCol] || '').toLowerCase() === adminUser.email) {
      const updated = {};
      headers.forEach((h, c) => {
        var v = profile[h] !== undefined ? profile[h] : values[r][c];
        if (h === 'uid') v = adminUser.uid;
        if (h === 'email') v = adminUser.email;
        if (h === 'updatedAt') v = new Date().toISOString();
        sheet.getRange(r + 1, c + 1).setValue(sanitizeValue(v));
        updated[h] = v;
      });
      logActivity(adminUser.email, 'UPDATE_ADMIN_PROFILE', 'AdminUsers', adminUser.email, 'Updated admin profile');
      return updated;
    }
  }
  const created = {
    uid: adminUser.uid,
    email: adminUser.email,
    name: sanitizeValue(profile.name || 'VarAm Administrator'),
    designation: sanitizeValue(profile.designation || 'Administrator'),
    mobile: sanitizeValue(profile.mobile || ''),
    photoUrl: sanitizeValue(profile.photoUrl || ''),
    role: 'admin',
    isActive: true,
    lastLoginAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  appendObject(TABS.ADMIN_USERS, created);
  logActivity(adminUser.email, 'UPDATE_ADMIN_PROFILE', 'AdminUsers', adminUser.email, 'Created/updated admin profile');
  return created;
}

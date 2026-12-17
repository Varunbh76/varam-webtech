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
  CUSTOMERS: 'Customers',
  PACKAGES: 'Packages',
  TEMPLATES: 'Templates',
  WEBSITE_CONFIGURATIONS: 'WebsiteConfigurations',
  WEBSITE_PAGES: 'WebsitePages',
  WEBSITE_SECTIONS: 'WebsiteSections',
  CLIENT_ENQUIRIES: 'ClientEnquiries',
  MEDIA_ASSETS: 'MediaAssets',
  PUBLISHING_HISTORY: 'PublishingHistory',
  CLIENT_ACTIVITY_LOGS: 'ClientActivityLogs',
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
  [TABS.CUSTOMERS]: [
    'id', 'tenantId', 'uid', 'email', 'ownerName', 'businessName', 'mobile',
    'category', 'packageId', 'templateId', 'slug', 'status', 'isActive',
    'publishStatus', 'publishedAt', 'lastEditedAt', 'sourceEnquiryId', 'createdAt', 'updatedAt'
  ],
  [TABS.PACKAGES]: [
    'id', 'name', 'slug', 'targetType', 'price', 'currency', 'billingLabel',
    'maxProjects', 'maxProducts', 'maxMedia', 'allowedCategories',
    'allowCustomColors', 'allowRevisionRestore', 'features', 'isActive', 'displayOrder', 'updatedAt'
  ],
  [TABS.TEMPLATES]: [
    'id', 'slug', 'name', 'category', 'designStyle', 'shortDescription',
    'thumbnailUrl', 'palette', 'fontPairId', 'allowedPackages', 'seedData',
    'isActive', 'displayOrder', 'updatedAt'
  ],
  [TABS.WEBSITE_CONFIGURATIONS]: [
    'id', 'tenantId', 'templateId', 'draftJson', 'publishedJson', 'status', 'version', 'updatedAt', 'publishedAt'
  ],
  [TABS.WEBSITE_PAGES]: [
    'id', 'tenantId', 'pageKey', 'title', 'slug', 'isEnabled', 'displayOrder', 'updatedAt'
  ],
  [TABS.WEBSITE_SECTIONS]: [
    'id', 'tenantId', 'pageKey', 'type', 'title', 'isVisible', 'displayOrder',
    'layoutVariant', 'spacing', 'animation', 'bgStyle', 'updatedAt'
  ],
  [TABS.CLIENT_ENQUIRIES]: [
    'id', 'enquiryId', 'tenantId', 'businessSlug', 'visitorName', 'email',
    'mobile', 'businessName', 'subject', 'description', 'sourceType',
    'cartItems', 'status', 'notes', 'createdAt', 'updatedAt'
  ],
  [TABS.MEDIA_ASSETS]: ['id', 'tenantId', 'name', 'mimeType', 'urlOrData', 'sizeBytes', 'createdAt'],
  [TABS.PUBLISHING_HISTORY]: ['id', 'tenantId', 'version', 'snapshotJson', 'note', 'publishedBy', 'publishedAt'],
  [TABS.CLIENT_ACTIVITY_LOGS]: ['id', 'timestamp', 'tenantId', 'actorEmail', 'action', 'entityType', 'entityId', 'summary'],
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
    if (action === 'getTemplateGallery') {
      return jsonResponse({ ok: true, data: buildTemplateGallery() });
    }
    if (action === 'getPublishedSite') {
      return jsonResponse({ ok: true, data: getPublishedClientSite(e.parameter.slug || '') });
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
    if (action === 'createClientEnquiry') {
      return jsonResponse(handleCreateClientEnquiry(body.tenantId, body.slug, body.payload || {}));
    }
    if (action === 'registerSelfServeTenant') {
      return jsonResponse({ ok: true, data: handleRegisterSelfServeTenant(body.authToken, body.customer || {}, body.initialConfig) });
    }

    // Verify cryptographic token and resolve role ('super_admin' | 'client_owner')
    const identity = verifyIdentityAndRole(body.authToken);

    if (action === 'getMySessionRole') {
      return jsonResponse({ ok: true, data: identity });
    }

    // Tenant-scoped actions (Client Owner for own tenant OR Super Admin for target tenant)
    switch (action) {
      case 'getTenantStudio':
        return jsonResponse({ ok: true, data: buildTenantStudio(identity, body.tenantId) });
      case 'saveTenantDraft':
        return jsonResponse({ ok: true, data: handleSaveTenantDraft(identity, body.tenantId, body.config, body.autosave) });
      case 'applyTenantTemplate':
        return jsonResponse({ ok: true, data: handleApplyTenantTemplate(identity, body.tenantId, body.templateId, body.customMeta, body.initialConfig) });
      case 'publishTenantWebsite':
        return jsonResponse({ ok: true, data: handlePublishTenantWebsite(identity, body.tenantId, body.config, body.note) });
      case 'restoreTenantRevision':
        return jsonResponse({ ok: true, data: handleRestoreTenantRevision(identity, body.tenantId, body.revisionId) });
      case 'addTenantMedia':
        return jsonResponse({ ok: true, data: handleAddTenantMedia(identity, body.tenantId, body.asset) });
      case 'deleteTenantMedia':
        return jsonResponse({ ok: true, deleted: handleDeleteTenantMedia(identity, body.tenantId, body.id) });
      case 'getTenantEnquiries':
        return jsonResponse({ ok: true, data: handleGetTenantEnquiries(identity, body.tenantId) });
      case 'updateTenantEnquiry':
        return jsonResponse({ ok: true, data: handleUpdateTenantEnquiry(identity, body.tenantId, body.id, body.updates) });
      case 'deleteTenantEnquiry':
        return jsonResponse({ ok: true, deleted: handleDeleteTenantEnquiry(identity, body.tenantId, body.id) });
      default:
        break;
    }

    // All remaining actions strictly require Super Admin
    if (identity.role !== 'super_admin') {
      throw new Error('Forbidden: Super Admin privileges required.');
    }
    const adminUser = identity;

    switch (action) {
      case 'getBuilderOverview':
        return jsonResponse({ ok: true, data: buildBuilderOverview() });
      case 'createCustomerAccount':
        return jsonResponse({ ok: true, data: handleCreateCustomerAccount(adminUser, body.customer || {}, body.initialConfig) });
      case 'updateCustomerAccount':
        return jsonResponse({ ok: true, data: handleUpdateCustomerAccount(adminUser, body.id, body.updates || {}) });
      case 'deleteCustomerAccount':
        return jsonResponse({ ok: true, deleted: handleDeleteCustomerAccount(adminUser, body.id) });
      case 'upsertPackage':
        return jsonResponse({ ok: true, data: upsertGeneric(TABS.PACKAGES, body.pkg || {}, adminUser, 'Package') });
      case 'deletePackage':
        return jsonResponse({ ok: true, deleted: deleteRowById(TABS.PACKAGES, 'id', body.id, adminUser, 'Package') });
      case 'upsertTemplate':
        return jsonResponse({ ok: true, data: upsertGeneric(TABS.TEMPLATES, body.template || {}, adminUser, 'Template') });
      case 'deleteTemplate':
        return jsonResponse({ ok: true, deleted: deleteRowById(TABS.TEMPLATES, 'id', body.id, adminUser, 'Template') });
      case 'syncBuilderCatalog':
        return jsonResponse({ ok: true, data: handleSyncBuilderCatalog(adminUser, body.packages, body.templates) });
      case 'getPlatformClientEnquiries':
        return jsonResponse({ ok: true, data: handleGetPlatformClientEnquiries(body.tenantId) });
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

function verifyIdentityToken(token) {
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

  return { uid: uid, email: verifiedEmail };
}

function verifyIdentityAndRole(token) {
  const identity = verifyIdentityToken(token);
  const props = PropertiesService.getScriptProperties();
  const allowProp = (props.getProperty('ADMIN_EMAILS') || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const adminRows = readSheetObjects(TABS.ADMIN_USERS);
  const matchedAdmin = adminRows.find(
    (r) => String(r.email || '').toLowerCase() === identity.email && String(r.isActive) !== 'false'
  );

  if (matchedAdmin || allowProp.indexOf(identity.email) !== -1) {
    return {
      role: 'super_admin',
      uid: identity.uid,
      email: identity.email,
      displayName: (matchedAdmin && matchedAdmin.name) || 'VarAm Super Admin',
      tenantId: 'platform',
      customer: null,
      packageInfo: null,
    };
  }

  const customers = readSheetObjects(TABS.CUSTOMERS);
  const customer = customers.find(
    (c) => String(c.email || '').toLowerCase() === identity.email || (c.uid && c.uid === identity.uid)
  );
  if (!customer) {
    throw new Error('Forbidden: Account is not registered as an administrator or active customer.');
  }
  if (String(customer.isActive) === 'false') {
    throw new Error('Forbidden: Customer account is deactivated.');
  }
  const packages = readSheetObjects(TABS.PACKAGES);
  const pkg = packages.find((p) => p.id === customer.packageId) || packages[0] || null;
  return {
    role: 'client_owner',
    uid: identity.uid,
    email: identity.email,
    displayName: customer.ownerName || customer.businessName,
    tenantId: customer.tenantId,
    customer: customer,
    packageInfo: pkg,
  };
}

function verifyAdminAuth(token) {
  const resolved = verifyIdentityAndRole(token);
  if (resolved.role !== 'super_admin') {
    throw new Error('Forbidden: Super Admin privileges required.');
  }
  return { uid: resolved.uid, email: resolved.email };
}

function assertTenantScope(identity, requestedTenantId) {
  if (identity.role === 'super_admin') {
    if (!requestedTenantId) throw new Error('Validation failed: tenantId is required.');
    return requestedTenantId;
  }
  if (identity.role !== 'client_owner' || !identity.tenantId) {
    throw new Error('Forbidden: Tenant access denied.');
  }
  if (requestedTenantId && requestedTenantId !== identity.tenantId) {
    throw new Error('Forbidden: Cross-tenant access is not permitted.');
  }
  return identity.tenantId;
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

/* ---------------- SECTION 14: MULTI-CLIENT BUILDER & TENANT APIS ---------------- */

var RESERVED_SLUGS_GS = ['admin', 'client', 'login', 'api', 'services', 'portfolio', 'about', 'contact', 'process', 'templates', 'pricing'];

function slugifyGs(input) {
  return String(input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
}

function logTenantActivity(tenantId, actorEmail, action, entityType, entityId, summary) {
  appendObject(TABS.CLIENT_ACTIVITY_LOGS, {
    id: Utilities.getUuid(),
    timestamp: new Date().toISOString(),
    tenantId: tenantId,
    actorEmail: actorEmail,
    action: action,
    entityType: entityType,
    entityId: entityId,
    summary: summary,
  });
}

function upsertRowByKey(tabName, keyField, obj) {
  const sheet = getSheet(tabName);
  const headers = HEADERS[tabName];
  const values = sheet.getDataRange().getValues();
  const keyCol = headers.indexOf(keyField);
  const targetKey = obj[keyField];

  for (var r = 1; r < values.length; r++) {
    if (String(values[r][keyCol]) === String(targetKey)) {
      headers.forEach(function (h, c) {
        if (obj[h] !== undefined) {
          var v = obj[h];
          var cellVal = (Array.isArray(v) || (v && typeof v === 'object')) ? JSON.stringify(v) : sanitizeValue(v);
          sheet.getRange(r + 1, c + 1).setValue(cellVal);
        }
      });
      return obj;
    }
  }
  appendObject(tabName, obj);
  return obj;
}

function deleteRowsWhere(tabName, field, matchValue) {
  const sheet = getSheet(tabName);
  const headers = HEADERS[tabName];
  const colIdx = headers.indexOf(field);
  if (colIdx === -1) return 0;
  const values = sheet.getDataRange().getValues();
  var count = 0;
  for (var r = values.length - 1; r >= 1; r--) {
    if (String(values[r][colIdx]) === String(matchValue)) {
      sheet.deleteRow(r + 1);
      count++;
    }
  }
  return count;
}

function assertUniqueSlugGs(slug, ignoreTenantId) {
  var clean = slugifyGs(slug);
  if (!clean || clean.length < 3) {
    throw new Error('Validation failed: URL slug must be at least 3 characters.');
  }
  if (RESERVED_SLUGS_GS.indexOf(clean) !== -1) {
    throw new Error('Validation failed: "' + clean + '" is a reserved system URL.');
  }
  var customers = readSheetObjects(TABS.CUSTOMERS);
  var collision = customers.find(function (c) {
    return slugifyGs(c.slug) === clean && c.tenantId !== ignoreTenantId;
  });
  if (collision) {
    throw new Error('Validation failed: URL slug "' + clean + '" is already taken.');
  }
  return clean;
}

function syncTenantPagesAndSectionsGs(tenantId, config) {
  var now = new Date().toISOString();
  deleteRowsWhere(TABS.WEBSITE_PAGES, 'tenantId', tenantId);
  (config.pages || []).forEach(function (p, idx) {
    appendObject(TABS.WEBSITE_PAGES, {
      id: p.id || (tenantId + '-pg-' + idx),
      tenantId: tenantId,
      pageKey: p.pageKey || 'home',
      title: sanitizeValue(p.title || 'Page'),
      slug: sanitizeValue(p.slug || ''),
      isEnabled: p.isEnabled !== false,
      displayOrder: Number(p.displayOrder || idx + 1),
      updatedAt: now,
    });
  });

  deleteRowsWhere(TABS.WEBSITE_SECTIONS, 'tenantId', tenantId);
  (config.sections || []).forEach(function (s, idx) {
    appendObject(TABS.WEBSITE_SECTIONS, {
      id: s.id || (tenantId + '-sec-' + idx),
      tenantId: tenantId,
      pageKey: s.pageKey || 'home',
      type: s.type || 'about',
      title: sanitizeValue(s.title || 'Section'),
      isVisible: s.isVisible !== false,
      displayOrder: Number(s.displayOrder || idx + 1),
      layoutVariant: s.layoutVariant || 'default',
      spacing: s.spacing || 'normal',
      animation: s.animation || 'smooth',
      bgStyle: s.bgStyle || 'solid',
      updatedAt: now,
    });
  });
}

function provisionFirebaseUserForCustomer(email, password, ownerName) {
  const props = PropertiesService.getScriptProperties();
  const provider = props.getProperty('AUTH_PROVIDER') || 'firebase';
  if (provider !== 'firebase') {
    return 'ext-' + Utilities.getUuid();
  }
  const apiKey = props.getProperty('FIREBASE_API_KEY');
  if (!apiKey) throw new Error('Server misconfigured: FIREBASE_API_KEY missing.');
  const resp = UrlFetchApp.fetch(
    'https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + encodeURIComponent(apiKey),
    {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify({
        email: email,
        password: password,
        displayName: ownerName,
        returnSecureToken: false,
      }),
      muteHttpExceptions: true,
    }
  );
  const data = JSON.parse(resp.getContentText() || '{}');
  if (resp.getResponseCode() === 200 && data.localId) {
    return data.localId;
  }
  const errMsg = (data.error && data.error.message) || '';
  if (errMsg === 'EMAIL_EXISTS') {
    // User already exists in Firebase Auth; link tenant by email seamlessly
    return '';
  }
  throw new Error('Auth provisioning failed: ' + (errMsg || 'Unable to create customer login.'));
}

function buildTemplateGallery() {
  var templates = readSheetObjects(TABS.TEMPLATES).filter(function (t) { return String(t.isActive) !== 'false'; });
  var packages = readSheetObjects(TABS.PACKAGES).filter(function (p) { return String(p.isActive) !== 'false'; });
  return { templates: templates, packages: packages };
}

function getPublishedClientSite(rawSlug) {
  var slug = slugifyGs(rawSlug);
  if (!slug) throw new Error('Website slug is required.');
  var customers = readSheetObjects(TABS.CUSTOMERS);
  var customer = customers.find(function (c) {
    return slugifyGs(c.slug) === slug && String(c.isActive) !== 'false';
  });
  if (!customer) throw new Error('Website not found or currently inactive.');
  if (customer.publishStatus !== 'Published') {
    throw new Error('This website has not been published yet.');
  }
  var cfgs = readSheetObjects(TABS.WEBSITE_CONFIGURATIONS);
  var cfg = cfgs.find(function (w) { return w.tenantId === customer.tenantId; });
  if (!cfg || !cfg.publishedJson) {
    throw new Error('Published website configuration not found.');
  }
  return {
    tenantId: customer.tenantId,
    slug: customer.slug,
    businessName: customer.businessName,
    category: customer.category,
    publishedAt: cfg.publishedAt || customer.publishedAt,
    version: Number(cfg.version || 1),
    config: cfg.publishedJson,
  };
}

function handleCreateClientEnquiry(tenantId, rawSlug, payload) {
  if (payload._hp && String(payload._hp).trim() !== '') {
    throw new Error('Spam check failed.');
  }
  var slug = slugifyGs(rawSlug || '');
  var customers = readSheetObjects(TABS.CUSTOMERS);
  var customer = customers.find(function (c) {
    return (c.tenantId === tenantId || (slug && slugifyGs(c.slug) === slug)) && String(c.isActive) !== 'false';
  });
  if (!customer) throw new Error('Target website tenant not found or inactive.');

  if (!payload.visitorName || !payload.email || !payload.mobile || !payload.description) {
    throw new Error('Validation failed: Name, email, mobile, and enquiry details are required.');
  }
  var emailClean = String(payload.email).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailClean)) {
    throw new Error('Validation failed: Invalid email format.');
  }
  var mobileClean = String(payload.mobile).trim();
  if (!/^[0-9+\-\s()]{7,20}$/.test(mobileClean)) {
    throw new Error('Validation failed: Invalid mobile number format.');
  }

  var now = new Date().toISOString();
  var ymd = now.slice(0, 10).replace(/-/g, '');
  var enquiryId = 'CE-' + ymd + '-' + Math.floor(1000 + Math.random() * 9000);
  var record = {
    id: Utilities.getUuid(),
    enquiryId: enquiryId,
    tenantId: customer.tenantId,
    businessSlug: customer.slug,
    visitorName: sanitizeValue(payload.visitorName),
    email: emailClean,
    mobile: sanitizeValue(mobileClean),
    businessName: sanitizeValue(payload.businessName || ''),
    subject: sanitizeValue(payload.subject || 'Website Enquiry'),
    description: sanitizeValue(payload.description),
    sourceType: sanitizeValue(payload.sourceType || 'contact'),
    cartItems: Array.isArray(payload.cartItems) ? payload.cartItems : [],
    status: 'New',
    notes: '',
    createdAt: now,
    updatedAt: now,
  };
  appendObject(TABS.CLIENT_ENQUIRIES, record);
  logTenantActivity(customer.tenantId, 'public-visitor', 'CREATE_CLIENT_ENQUIRY', 'ClientEnquiry', enquiryId, 'New enquiry from ' + record.visitorName);
  return { ok: true, enquiryId: enquiryId, id: record.id };
}

function buildTenantStudio(identity, requestedTenantId) {
  var tenantId = assertTenantScope(identity, requestedTenantId);
  var customer = readSheetObjects(TABS.CUSTOMERS).find(function (c) { return c.tenantId === tenantId; });
  if (!customer) throw new Error('Customer tenant not found.');
  var packages = readSheetObjects(TABS.PACKAGES);
  var pkg = packages.find(function (p) { return p.id === customer.packageId; }) || packages[0] || null;
  var cfg = readSheetObjects(TABS.WEBSITE_CONFIGURATIONS).find(function (w) { return w.tenantId === tenantId; });
  var allowedCats = (pkg && pkg.allowedCategories) || [];

  var templates = readSheetObjects(TABS.TEMPLATES)
    .filter(function (t) { return String(t.isActive) !== 'false'; })
    .map(function (t) {
      t.unlocked = identity.role === 'super_admin' || !allowedCats.length || allowedCats.indexOf(t.category) !== -1;
      return t;
    });

  return {
    customer: customer,
    packageInfo: pkg,
    templates: templates,
    draftConfig: (cfg && cfg.draftJson) || null,
    publishedConfig: (cfg && cfg.publishedJson) || null,
    version: (cfg && Number(cfg.version || 0)) || 0,
    pages: readSheetObjects(TABS.WEBSITE_PAGES).filter(function (p) { return p.tenantId === tenantId; }),
    sections: readSheetObjects(TABS.WEBSITE_SECTIONS).filter(function (s) { return s.tenantId === tenantId; }),
    mediaAssets: readSheetObjects(TABS.MEDIA_ASSETS).filter(function (m) { return m.tenantId === tenantId; }).reverse(),
    publishingHistory: readSheetObjects(TABS.PUBLISHING_HISTORY).filter(function (h) { return h.tenantId === tenantId; }).reverse(),
    enquiries: readSheetObjects(TABS.CLIENT_ENQUIRIES).filter(function (e) { return e.tenantId === tenantId; }).reverse(),
    activityLogs: readSheetObjects(TABS.CLIENT_ACTIVITY_LOGS).filter(function (l) { return l.tenantId === tenantId; }).reverse().slice(0, 25),
  };
}

function handleSaveTenantDraft(identity, requestedTenantId, config, autosave) {
  var tenantId = assertTenantScope(identity, requestedTenantId);
  var customer = readSheetObjects(TABS.CUSTOMERS).find(function (c) { return c.tenantId === tenantId; });
  if (!customer) throw new Error('Customer not found.');
  var now = new Date().toISOString();
  var cleanSlug = assertUniqueSlugGs((config.businessInfo && config.businessInfo.slug) || customer.slug, tenantId);
  config.businessInfo = config.businessInfo || {};
  config.businessInfo.slug = cleanSlug;
  config.businessInfo.businessName = sanitizeValue(config.businessInfo.businessName || customer.businessName);

  customer.slug = cleanSlug;
  customer.businessName = config.businessInfo.businessName;
  customer.category = config.category || customer.category;
  customer.templateId = config.templateId || customer.templateId;
  customer.lastEditedAt = now;
  customer.updatedAt = now;
  upsertRowByKey(TABS.CUSTOMERS, 'tenantId', customer);

  var existingCfg = readSheetObjects(TABS.WEBSITE_CONFIGURATIONS).find(function (w) { return w.tenantId === tenantId; });
  upsertRowByKey(TABS.WEBSITE_CONFIGURATIONS, 'tenantId', {
    id: (existingCfg && existingCfg.id) || ('wcfg-' + tenantId),
    tenantId: tenantId,
    templateId: customer.templateId,
    draftJson: config,
    publishedJson: (existingCfg && existingCfg.publishedJson) || '',
    status: customer.publishStatus || 'Draft',
    version: (existingCfg && existingCfg.version) || 0,
    updatedAt: now,
    publishedAt: (existingCfg && existingCfg.publishedAt) || '',
  });
  syncTenantPagesAndSectionsGs(tenantId, config);
  if (!autosave) {
    logTenantActivity(tenantId, identity.email, 'SAVE_DRAFT', 'WebsiteConfigurations', tenantId, 'Saved draft configuration');
  }
  return { config: config, slug: cleanSlug, updatedAt: now };
}

function handleApplyTenantTemplate(identity, requestedTenantId, templateId, customMeta, initialConfig) {
  var tenantId = assertTenantScope(identity, requestedTenantId);
  var customer = readSheetObjects(TABS.CUSTOMERS).find(function (c) { return c.tenantId === tenantId; });
  if (!customer) throw new Error('Customer not found.');
  var tpl = readSheetObjects(TABS.TEMPLATES).find(function (t) { return t.id === templateId && String(t.isActive) !== 'false'; });
  if (!tpl && !initialConfig) throw new Error('Template not found.');
  var now = new Date().toISOString();
  var nextConfig = initialConfig || {};
  nextConfig.businessInfo = nextConfig.businessInfo || {};
  nextConfig.businessInfo.slug = customer.slug;

  customer.templateId = templateId;
  customer.category = (tpl && tpl.category) || nextConfig.category || customer.category;
  customer.lastEditedAt = now;
  customer.updatedAt = now;
  upsertRowByKey(TABS.CUSTOMERS, 'tenantId', customer);

  var existingCfg = readSheetObjects(TABS.WEBSITE_CONFIGURATIONS).find(function (w) { return w.tenantId === tenantId; });
  upsertRowByKey(TABS.WEBSITE_CONFIGURATIONS, 'tenantId', {
    id: (existingCfg && existingCfg.id) || ('wcfg-' + tenantId),
    tenantId: tenantId,
    templateId: templateId,
    draftJson: nextConfig,
    publishedJson: (existingCfg && existingCfg.publishedJson) || '',
    status: customer.publishStatus || 'Draft',
    version: (existingCfg && existingCfg.version) || 0,
    updatedAt: now,
    publishedAt: (existingCfg && existingCfg.publishedAt) || '',
  });
  syncTenantPagesAndSectionsGs(tenantId, nextConfig);
  logTenantActivity(tenantId, identity.email, 'APPLY_TEMPLATE', 'Templates', templateId, 'Applied template ' + ((tpl && tpl.name) || templateId));
  return nextConfig;
}

function handlePublishTenantWebsite(identity, requestedTenantId, config, note) {
  var tenantId = assertTenantScope(identity, requestedTenantId);
  var customer = readSheetObjects(TABS.CUSTOMERS).find(function (c) { return c.tenantId === tenantId; });
  if (!customer) throw new Error('Customer not found.');
  var existingCfg = readSheetObjects(TABS.WEBSITE_CONFIGURATIONS).find(function (w) { return w.tenantId === tenantId; });
  var finalConfig = config || (existingCfg && existingCfg.draftJson);
  if (!finalConfig) throw new Error('No website configuration found to publish.');

  var cleanSlug = assertUniqueSlugGs((finalConfig.businessInfo && finalConfig.businessInfo.slug) || customer.slug, tenantId);
  if (!finalConfig.businessInfo || !finalConfig.businessInfo.businessName) {
    throw new Error('Validation failed: Business Name is required.');
  }
  finalConfig.businessInfo.slug = cleanSlug;

  var now = new Date().toISOString();
  var nextVersion = Number((existingCfg && existingCfg.version) || 0) + 1;

  upsertRowByKey(TABS.WEBSITE_CONFIGURATIONS, 'tenantId', {
    id: (existingCfg && existingCfg.id) || ('wcfg-' + tenantId),
    tenantId: tenantId,
    templateId: finalConfig.templateId || customer.templateId,
    draftJson: finalConfig,
    publishedJson: finalConfig,
    status: 'Published',
    version: nextVersion,
    updatedAt: now,
    publishedAt: now,
  });

  customer.slug = cleanSlug;
  customer.businessName = sanitizeValue(finalConfig.businessInfo.businessName);
  customer.publishStatus = 'Published';
  customer.publishedAt = now;
  customer.updatedAt = now;
  upsertRowByKey(TABS.CUSTOMERS, 'tenantId', customer);

  var rev = {
    id: 'rev-' + Date.now(),
    tenantId: tenantId,
    version: nextVersion,
    snapshotJson: finalConfig,
    note: sanitizeValue(note || ('Published v' + nextVersion)),
    publishedBy: identity.email,
    publishedAt: now,
  };
  appendObject(TABS.PUBLISHING_HISTORY, rev);
  syncTenantPagesAndSectionsGs(tenantId, finalConfig);
  logTenantActivity(tenantId, identity.email, 'PUBLISH_WEBSITE', 'WebsiteConfigurations', tenantId, 'Published v' + nextVersion + ' at /client/' + cleanSlug);

  return {
    version: nextVersion,
    slug: cleanSlug,
    publishedAt: now,
    revision: rev,
    publishedUrl: '/client/' + cleanSlug,
  };
}

function handleRestoreTenantRevision(identity, requestedTenantId, revisionId) {
  var tenantId = assertTenantScope(identity, requestedTenantId);
  var rev = readSheetObjects(TABS.PUBLISHING_HISTORY).find(function (h) {
    return h.id === revisionId && h.tenantId === tenantId;
  });
  if (!rev || !rev.snapshotJson) throw new Error('Revision snapshot not found for this tenant.');
  var now = new Date().toISOString();
  var existingCfg = readSheetObjects(TABS.WEBSITE_CONFIGURATIONS).find(function (w) { return w.tenantId === tenantId; });
  upsertRowByKey(TABS.WEBSITE_CONFIGURATIONS, 'tenantId', {
    id: (existingCfg && existingCfg.id) || ('wcfg-' + tenantId),
    tenantId: tenantId,
    templateId: rev.snapshotJson.templateId || (existingCfg && existingCfg.templateId) || '',
    draftJson: rev.snapshotJson,
    publishedJson: (existingCfg && existingCfg.publishedJson) || '',
    status: (existingCfg && existingCfg.status) || 'Published',
    version: (existingCfg && existingCfg.version) || 1,
    updatedAt: now,
    publishedAt: (existingCfg && existingCfg.publishedAt) || '',
  });
  syncTenantPagesAndSectionsGs(tenantId, rev.snapshotJson);
  logTenantActivity(tenantId, identity.email, 'RESTORE_REVISION', 'PublishingHistory', revisionId, 'Restored v' + rev.version + ' to draft');
  return rev.snapshotJson;
}

function handleAddTenantMedia(identity, requestedTenantId, asset) {
  var tenantId = assertTenantScope(identity, requestedTenantId);
  if (!asset || !asset.urlOrData) throw new Error('Media data or URL required.');
  var record = {
    id: 'med-' + Date.now(),
    tenantId: tenantId,
    name: sanitizeValue(asset.name || 'Image Asset'),
    mimeType: sanitizeValue(asset.mimeType || 'image/webp'),
    urlOrData: String(asset.urlOrData),
    sizeBytes: Number(asset.sizeBytes || 0),
    createdAt: new Date().toISOString(),
  };
  appendObject(TABS.MEDIA_ASSETS, record);
  return record;
}

function handleDeleteTenantMedia(identity, requestedTenantId, assetId) {
  var tenantId = assertTenantScope(identity, requestedTenantId);
  var rows = readSheetObjects(TABS.MEDIA_ASSETS);
  var target = rows.find(function (m) { return m.id === assetId && m.tenantId === tenantId; });
  if (!target) throw new Error('Media asset not found for this tenant.');
  deleteRowsWhere(TABS.MEDIA_ASSETS, 'id', assetId);
  return true;
}

function handleGetTenantEnquiries(identity, requestedTenantId) {
  var tenantId = assertTenantScope(identity, requestedTenantId);
  return readSheetObjects(TABS.CLIENT_ENQUIRIES).filter(function (e) { return e.tenantId === tenantId; }).reverse();
}

function handleUpdateTenantEnquiry(identity, requestedTenantId, id, updates) {
  var tenantId = assertTenantScope(identity, requestedTenantId);
  var row = readSheetObjects(TABS.CLIENT_ENQUIRIES).find(function (e) { return e.id === id && e.tenantId === tenantId; });
  if (!row) throw new Error('Enquiry not found for this tenant.');
  row.status = sanitizeValue((updates && updates.status) || row.status);
  row.notes = sanitizeValue((updates && updates.notes !== undefined) ? updates.notes : row.notes);
  row.updatedAt = new Date().toISOString();
  upsertRowByKey(TABS.CLIENT_ENQUIRIES, 'id', row);
  return row;
}

function handleDeleteTenantEnquiry(identity, requestedTenantId, id) {
  var tenantId = assertTenantScope(identity, requestedTenantId);
  var row = readSheetObjects(TABS.CLIENT_ENQUIRIES).find(function (e) { return e.id === id && e.tenantId === tenantId; });
  if (!row) throw new Error('Enquiry not found for this tenant.');
  deleteRowsWhere(TABS.CLIENT_ENQUIRIES, 'id', id);
  return true;
}

function buildBuilderOverview() {
  var customers = readSheetObjects(TABS.CUSTOMERS);
  var packages = readSheetObjects(TABS.PACKAGES);
  var templates = readSheetObjects(TABS.TEMPLATES);
  var clientEnquiries = readSheetObjects(TABS.CLIENT_ENQUIRIES);
  var logs = readSheetObjects(TABS.CLIENT_ACTIVITY_LOGS).reverse().slice(0, 30);

  var countMap = {};
  clientEnquiries.forEach(function (e) {
    countMap[e.tenantId] = (countMap[e.tenantId] || 0) + 1;
  });

  return {
    stats: {
      totalCustomers: customers.length,
      activeCustomers: customers.filter(function (c) { return String(c.isActive) !== 'false'; }).length,
      publishedWebsites: customers.filter(function (c) { return c.publishStatus === 'Published'; }).length,
      totalClientEnquiries: clientEnquiries.length,
      totalTemplates: templates.length,
      activePackages: packages.filter(function (p) { return String(p.isActive) !== 'false'; }).length,
    },
    customers: customers.slice().reverse(),
    packages: packages,
    templates: templates,
    recentClientLogs: logs,
    clientEnquiriesCountByTenant: countMap,
  };
}

function sendClientWelcomeCredentialsEmail(customerRecord, plainPassword, siteUrl) {
  var sent = false;
  try {
    var baseUrl = String(siteUrl || 'https://varamwebtech.pages.dev').replace(/\/$/, '');
    var loginUrl = baseUrl + '/client/login';
    var publicUrl = baseUrl + '/client/' + customerRecord.slug;
    var pwdDisplay = plainPassword ? String(plainPassword) : '(the password you set during registration)';

    if (MailApp.getRemainingDailyQuota() > 1) {
      var textBody =
        'Hello ' + customerRecord.ownerName + ',\n\n' +
        'Welcome to VarAm WebTech Website Studio! Your website workspace for "' + customerRecord.businessName + '" is ready.\n\n' +
        '--- WEBSITE OWNER LOGIN CREDENTIALS ---\n' +
        'Website Owner Login Portal: ' + loginUrl + '\n' +
        'Username (Email): ' + customerRecord.email + '\n' +
        'Password: ' + pwdDisplay + '\n\n' +
        '--- YOUR WEBSITE DETAILS ---\n' +
        'Category: ' + customerRecord.category + '\n' +
        'Dedicated Public URL (once published): ' + publicUrl + '\n\n' +
        'Quick Start Steps:\n' +
        '1. Sign in at ' + loginUrl + '\n' +
        '2. Customise your logo, colours, sections, and offerings\n' +
        '3. Click "Publish Site" to go live instantly!\n\n' +
        'Best regards,\nVarAm WebTech Team';

      var htmlBody =
        '<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;">' +
        '<h2 style="color:#4f46e5;margin-top:0;">Welcome to VarAm WebTech Studio</h2>' +
        '<p>Hello <strong>' + sanitizeValue(customerRecord.ownerName) + '</strong>,</p>' +
        '<p>Your Website Owner account for <strong>' + sanitizeValue(customerRecord.businessName) + '</strong> (' + sanitizeValue(customerRecord.category) + ') is active.</p>' +
        '<div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:10px;padding:16px;margin:16px 0;">' +
        '<p style="margin:6px 0;"><strong>Login Portal:</strong> <a href="' + loginUrl + '">' + loginUrl + '</a></p>' +
        '<p style="margin:6px 0;"><strong>Username (Email):</strong> ' + sanitizeValue(customerRecord.email) + '</p>' +
        '<p style="margin:6px 0;"><strong>Password:</strong> <code>' + sanitizeValue(pwdDisplay) + '</code></p>' +
        '<p style="margin:6px 0;"><strong>Your Website URL (after Publish):</strong> <a href="' + publicUrl + '">' + publicUrl + '</a></p>' +
        '</div>' +
        '<p style="font-size:13px;color:#475569;">Sign in to edit pages, upload your logo, add offerings, and click Publish to make your website live.</p>' +
        '<p style="font-size:12px;color:#94a3b8;margin-top:24px;">VarAm WebTech Website Builder</p>' +
        '</div>';

      MailApp.sendEmail({
        to: customerRecord.email,
        subject: 'Your VarAm WebTech Website Owner Login Details — ' + customerRecord.businessName,
        body: textBody,
        htmlBody: htmlBody,
      });
      sent = true;
    }

    var settings = readSettingsObject();
    var notifyAdminEmail = settings.notifications && settings.notifications.notifyAdminEmail;
    if (notifyAdminEmail && MailApp.getRemainingDailyQuota() > 1) {
      MailApp.sendEmail({
        to: notifyAdminEmail,
        subject: '[New Website Client] ' + customerRecord.businessName + ' (' + customerRecord.category + ')',
        body: 'Owner: ' + customerRecord.ownerName + '\nEmail: ' + customerRecord.email + '\nMobile: ' + customerRecord.mobile + '\nURL Slug: /client/' + customerRecord.slug,
      });
    }
  } catch (e) {
    // Do not fail account creation if MailApp quota is exhausted
  }
  return sent;
}

function handleCreateCustomerAccount(adminUser, customerInput, initialConfig) {
  var email = sanitizeValue(customerInput.email || '').toLowerCase();
  var businessName = sanitizeValue(customerInput.businessName || '');
  var ownerName = sanitizeValue(customerInput.ownerName || '');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Validation failed: Valid customer email is required.');
  }
  if (!businessName || !ownerName) {
    throw new Error('Validation failed: Business Name and Owner Name are required.');
  }
  if (!customerInput.password || String(customerInput.password).length < 8) {
    throw new Error('Validation failed: Initial password must be at least 8 characters.');
  }
  var existingCustomers = readSheetObjects(TABS.CUSTOMERS);
  if (existingCustomers.some(function (c) { return String(c.email || '').toLowerCase() === email; })) {
    throw new Error('A customer account with this email already exists.');
  }

  var cleanSlug = assertUniqueSlugGs(customerInput.slug || businessName, null);
  var uid = provisionFirebaseUserForCustomer(email, String(customerInput.password), ownerName);
  var now = new Date().toISOString();
  var tenantId = 'ten-' + Date.now() + '-' + Math.floor(100 + Math.random() * 900);

  var customerRecord = {
    id: 'cust-' + Date.now(),
    tenantId: tenantId,
    uid: uid || ('ext-' + Utilities.getUuid()),
    email: email,
    ownerName: ownerName,
    businessName: businessName,
    mobile: sanitizeValue(customerInput.mobile || ''),
    category: sanitizeValue(customerInput.category || 'Corporate Business'),
    packageId: sanitizeValue(customerInput.packageId || 'pkg-business'),
    templateId: sanitizeValue(customerInput.templateId || 'tpl-corporate-stratos'),
    slug: cleanSlug,
    status: 'Active',
    isActive: customerInput.isActive !== false,
    publishStatus: 'Draft',
    publishedAt: '',
    lastEditedAt: now,
    sourceEnquiryId: sanitizeValue(customerInput.sourceEnquiryId || ''),
    createdAt: now,
    updatedAt: now,
  };
  appendObject(TABS.CUSTOMERS, customerRecord);

  var draftCfg = initialConfig || {
    templateId: customerRecord.templateId,
    category: customerRecord.category,
    businessInfo: {
      businessName: businessName,
      slug: cleanSlug,
      ownerName: ownerName,
      email: email,
      phone: customerRecord.mobile,
      whatsappNumber: customerRecord.mobile,
    },
    sections: [],
    pages: [],
  };
  draftCfg.businessInfo = draftCfg.businessInfo || {};
  draftCfg.businessInfo.slug = cleanSlug;

  appendObject(TABS.WEBSITE_CONFIGURATIONS, {
    id: 'wcfg-' + tenantId,
    tenantId: tenantId,
    templateId: customerRecord.templateId,
    draftJson: draftCfg,
    publishedJson: '',
    status: 'Draft',
    version: 0,
    updatedAt: now,
    publishedAt: '',
  });
  syncTenantPagesAndSectionsGs(tenantId, draftCfg);

  if (customerRecord.sourceEnquiryId) {
    try {
      handleUpdateEnquiry(customerRecord.sourceEnquiryId, { leadStatus: 'Converted' }, adminUser);
    } catch (e) {}
  }

  logActivity(adminUser.email, 'CREATE_CUSTOMER', 'Customers', tenantId, 'Provisioned tenant ' + businessName);
  logTenantActivity(tenantId, adminUser.email, 'ACCOUNT_CREATED', 'Customers', tenantId, 'Provisioned by Super Admin');
  customerRecord.welcomeEmailSent = sendClientWelcomeCredentialsEmail(customerRecord, String(customerInput.password || ''), customerInput.siteUrl);
  return customerRecord;
}

function handleUpdateCustomerAccount(adminUser, id, updates) {
  var customers = readSheetObjects(TABS.CUSTOMERS);
  var cur = customers.find(function (c) { return c.id === id || c.tenantId === id; });
  if (!cur) throw new Error('Customer not found.');
  var now = new Date().toISOString();
  var nextSlug = cur.slug;
  if (updates.slug && slugifyGs(updates.slug) !== slugifyGs(cur.slug)) {
    nextSlug = assertUniqueSlugGs(updates.slug, cur.tenantId);
  }
  cur.ownerName = updates.ownerName !== undefined ? sanitizeValue(updates.ownerName) : cur.ownerName;
  cur.businessName = updates.businessName !== undefined ? sanitizeValue(updates.businessName) : cur.businessName;
  cur.mobile = updates.mobile !== undefined ? sanitizeValue(updates.mobile) : cur.mobile;
  cur.category = updates.category !== undefined ? sanitizeValue(updates.category) : cur.category;
  cur.packageId = updates.packageId !== undefined ? updates.packageId : cur.packageId;
  cur.templateId = updates.templateId !== undefined ? updates.templateId : cur.templateId;
  cur.slug = nextSlug;
  cur.isActive = updates.isActive !== undefined ? Boolean(updates.isActive) : cur.isActive;
  cur.status = cur.isActive === false ? 'Inactive' : 'Active';
  cur.updatedAt = now;
  upsertRowByKey(TABS.CUSTOMERS, 'tenantId', cur);
  logActivity(adminUser.email, 'UPDATE_CUSTOMER', 'Customers', cur.tenantId, 'Updated customer ' + cur.businessName);
  return cur;
}

function handleDeleteCustomerAccount(adminUser, id) {
  var customers = readSheetObjects(TABS.CUSTOMERS);
  var cur = customers.find(function (c) { return c.id === id || c.tenantId === id; });
  if (!cur) throw new Error('Customer not found.');
  var tid = cur.tenantId;
  deleteRowsWhere(TABS.CUSTOMERS, 'tenantId', tid);
  deleteRowsWhere(TABS.WEBSITE_CONFIGURATIONS, 'tenantId', tid);
  deleteRowsWhere(TABS.WEBSITE_PAGES, 'tenantId', tid);
  deleteRowsWhere(TABS.WEBSITE_SECTIONS, 'tenantId', tid);
  deleteRowsWhere(TABS.CLIENT_ENQUIRIES, 'tenantId', tid);
  deleteRowsWhere(TABS.MEDIA_ASSETS, 'tenantId', tid);
  deleteRowsWhere(TABS.PUBLISHING_HISTORY, 'tenantId', tid);
  logActivity(adminUser.email, 'DELETE_CUSTOMER', 'Customers', tid, 'Deleted customer tenant ' + cur.businessName);
  return true;
}

function handleSyncBuilderCatalog(adminUser, packages, templates) {
  if (Array.isArray(packages)) replaceTabRows(TABS.PACKAGES, packages);
  if (Array.isArray(templates)) replaceTabRows(TABS.TEMPLATES, templates);
  logActivity(adminUser.email, 'SYNC_BUILDER_CATALOG', 'Templates', 'catalog', 'Synced builder templates & packages');
  return buildTemplateGallery();
}

function handleGetPlatformClientEnquiries(tenantId) {
  var rows = readSheetObjects(TABS.CLIENT_ENQUIRIES);
  if (tenantId) rows = rows.filter(function (e) { return e.tenantId === tenantId; });
  return rows.reverse();
}

function handleRegisterSelfServeTenant(authToken, customerInput, initialConfig) {
  var identity = verifyIdentityToken(authToken);
  var email = identity.email;
  var existingCustomers = readSheetObjects(TABS.CUSTOMERS);
  var found = existingCustomers.find(function (c) {
    return String(c.email || '').toLowerCase() === email;
  });
  if (found) return found;

  var businessName = sanitizeValue(customerInput.businessName || 'My Business');
  var ownerName = sanitizeValue(customerInput.ownerName || businessName);
  var cleanSlug = assertUniqueSlugGs(customerInput.slug || businessName, null);
  var now = new Date().toISOString();
  var tenantId = 'ten-' + Date.now() + '-' + Math.floor(100 + Math.random() * 900);

  var customerRecord = {
    id: 'cust-' + Date.now(),
    tenantId: tenantId,
    uid: identity.uid,
    email: email,
    ownerName: ownerName,
    businessName: businessName,
    mobile: sanitizeValue(customerInput.mobile || ''),
    category: sanitizeValue(customerInput.category || 'Corporate Business'),
    packageId: sanitizeValue(customerInput.packageId || 'pkg-business'),
    templateId: sanitizeValue(customerInput.templateId || 'tpl-corporate-stratos'),
    slug: cleanSlug,
    status: 'Active',
    isActive: true,
    publishStatus: 'Draft',
    publishedAt: '',
    lastEditedAt: now,
    sourceEnquiryId: '',
    createdAt: now,
    updatedAt: now,
  };
  appendObject(TABS.CUSTOMERS, customerRecord);

  var draftCfg = initialConfig || {
    templateId: customerRecord.templateId,
    category: customerRecord.category,
    businessInfo: {
      businessName: businessName,
      slug: cleanSlug,
      ownerName: ownerName,
      email: email,
      phone: customerRecord.mobile,
      whatsappNumber: customerRecord.mobile,
    },
    sections: [],
    pages: [],
  };
  draftCfg.businessInfo = draftCfg.businessInfo || {};
  draftCfg.businessInfo.slug = cleanSlug;

  appendObject(TABS.WEBSITE_CONFIGURATIONS, {
    id: 'wcfg-' + tenantId,
    tenantId: tenantId,
    templateId: customerRecord.templateId,
    draftJson: draftCfg,
    publishedJson: '',
    status: 'Draft',
    version: 0,
    updatedAt: now,
    publishedAt: '',
  });
  syncTenantPagesAndSectionsGs(tenantId, draftCfg);
  logActivity(email, 'SELF_SERVE_SIGNUP', 'Customers', tenantId, 'Customer self-registered ' + businessName);
  logTenantActivity(tenantId, email, 'ACCOUNT_CREATED', 'Customers', tenantId, 'Created account via self-serve signup');
  customerRecord.welcomeEmailSent = sendClientWelcomeCredentialsEmail(customerRecord, String(customerInput.password || ''), customerInput.siteUrl);
  return customerRecord;
}

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { DEFAULT_SITE_DATA } from '../src/data/defaultSiteData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');
const PORT = Number(process.env.LOCAL_API_PORT || 8787);

// Ephemeral per-process or persisted HMAC secret (never in frontend JS)
const SECRET_PATH = path.join(DATA_DIR, 'jwt.secret');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function getHmacSecret() {
  ensureDataDir();
  if (fs.existsSync(SECRET_PATH)) {
    return fs.readFileSync(SECRET_PATH, 'utf8');
  }
  const secret = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(SECRET_PATH, secret, 'utf8');
  return secret;
}

function readStore() {
  ensureDataDir();
  if (!fs.existsSync(STORE_PATH)) {
    const initial = {
      settings: structuredClone(DEFAULT_SITE_DATA.settings),
      content: structuredClone(DEFAULT_SITE_DATA.content),
      services: structuredClone(DEFAULT_SITE_DATA.services),
      portfolio: structuredClone(DEFAULT_SITE_DATA.portfolio),
      testimonials: structuredClone(DEFAULT_SITE_DATA.testimonials),
      faqs: structuredClone(DEFAULT_SITE_DATA.faqs),
      enquiries: [],
      adminUsers: [],
      activityLogs: [],
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  return JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
}

function writeStore(data) {
  ensureDataDir();
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, keyHex] = String(stored || '').split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function signToken(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(
    JSON.stringify({ ...payload, exp: Date.now() + 12 * 60 * 60 * 1000 })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getHmacSecret())
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${sig}`;
}

function verifyToken(token) {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expected = crypto
    .createHmac('sha256', getHmacSecret())
    .update(`${header}.${body}`)
    .digest('base64url');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  if (!parsed.exp || Date.now() > parsed.exp) return null;
  return parsed;
}

function sanitize(val) {
  if (typeof val !== 'string') return val;
  return val.replace(/<[^>]*>?/gm, '').trim();
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 2 * 1024 * 1024) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(new Error('Invalid JSON payload'));
      }
    });
  });
}

function addLog(store, actorEmail, action, entityType, entityId, summary) {
  store.activityLogs.push({
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    actorEmail,
    action,
    entityType,
    entityId,
    summary,
  });
}

function requireAuth(req, body) {
  const authHeader = req.headers.authorization || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const token = bearer || body?.authToken;
  const claims = verifyToken(token);
  if (!claims) throw new Error('Unauthorized: Valid admin token required.');
  const store = readStore();
  const admin = store.adminUsers.find(
    (u) => u.email.toLowerCase() === claims.email.toLowerCase() && u.isActive !== false
  );
  if (!admin) throw new Error('Forbidden: Admin account inactive or missing.');
  return admin;
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    return sendJson(res, 204, {});
  }

  const url = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = url.pathname;

  try {
    // Auth endpoints for local_api
    if (pathname === '/api/local/auth/status' && req.method === 'GET') {
      const store = readStore();
      return sendJson(res, 200, { ok: true, needsSetup: store.adminUsers.length === 0 });
    }

    if (pathname === '/api/local/auth/setup-first-admin' && req.method === 'POST') {
      const body = await readBody(req);
      const store = readStore();
      if (store.adminUsers.length > 0) {
        return sendJson(res, 403, { ok: false, error: 'Admin already initialized.' });
      }
      if (!body.email || !body.password || body.password.length < 8) {
        return sendJson(res, 400, { ok: false, error: 'Valid email and password (8+ chars) required.' });
      }
      const admin = {
        uid: crypto.randomUUID(),
        email: sanitize(body.email).toLowerCase(),
        name: sanitize(body.name || 'VarAm Admin'),
        designation: 'Principal Administrator',
        mobile: '',
        photoUrl: '',
        role: 'admin',
        isActive: true,
        passwordHash: hashPassword(body.password),
        updatedAt: new Date().toISOString(),
      };
      store.adminUsers.push(admin);
      addLog(store, admin.email, 'INIT_ADMIN', 'AdminUsers', admin.uid, 'Initialized first admin account');
      writeStore(store);
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/local/auth/login' && req.method === 'POST') {
      const body = await readBody(req);
      const store = readStore();
      const email = String(body.email || '').trim().toLowerCase();
      const admin = store.adminUsers.find((u) => u.email === email && u.isActive !== false);
      if (!admin || !verifyPassword(body.password || '', admin.passwordHash)) {
        return sendJson(res, 401, { ok: false, error: 'Invalid email or password.' });
      }
      const token = signToken({ uid: admin.uid, email: admin.email });
      admin.lastLoginAt = new Date().toISOString();
      writeStore(store);
      return sendJson(res, 200, {
        ok: true,
        token,
        user: { uid: admin.uid, email: admin.email, displayName: admin.name },
      });
    }

    if (pathname === '/api/local/auth/me' && req.method === 'GET') {
      const admin = requireAuth(req, {});
      return sendJson(res, 200, {
        ok: true,
        user: { uid: admin.uid, email: admin.email, displayName: admin.name },
      });
    }

    if (pathname === '/api/local/auth/change-password' && req.method === 'POST') {
      const body = await readBody(req);
      const admin = requireAuth(req, body);
      const store = readStore();
      const record = store.adminUsers.find((u) => u.uid === admin.uid);
      if (!verifyPassword(body.currentPassword || '', record.passwordHash)) {
        return sendJson(res, 400, { ok: false, error: 'Current password is incorrect.' });
      }
      if (!body.newPassword || body.newPassword.length < 8) {
        return sendJson(res, 400, { ok: false, error: 'New password must be at least 8 characters.' });
      }
      record.passwordHash = hashPassword(body.newPassword);
      record.updatedAt = new Date().toISOString();
      addLog(store, admin.email, 'CHANGE_PASSWORD', 'AdminUsers', admin.uid, 'Updated admin password');
      writeStore(store);
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/local/auth/logout' && req.method === 'POST') {
      return sendJson(res, 200, { ok: true });
    }

    // Unified RPC endpoint matching Code.gs
    if (pathname === '/api/local' && req.method === 'GET') {
      const action = url.searchParams.get('action') || 'getPublicBundle';
      if (action === 'getPublicBundle') {
        const store = readStore();
        const safeSettings = structuredClone(store.settings);
        if (safeSettings.notifications) delete safeSettings.notifications.notifyAdminEmail;
        return sendJson(res, 200, {
          ok: true,
          data: {
            settings: safeSettings,
            content: store.content,
            services: store.services,
            portfolio: store.portfolio,
            testimonials: store.testimonials,
            faqs: store.faqs,
          },
        });
      }
      return sendJson(res, 400, { ok: false, error: 'Unknown GET action' });
    }

    if (pathname === '/api/local' && req.method === 'POST') {
      const body = await readBody(req);
      const action = body.action;
      const store = readStore();

      if (action === 'createEnquiry') {
        const p = body.payload || {};
        const reqFields = ['fullName', 'businessName', 'email', 'mobile', 'businessType', 'websiteType', 'budget', 'projectDescription'];
        for (const f of reqFields) {
          if (!p[f] || !String(p[f]).trim()) {
            return sendJson(res, 400, { ok: false, error: `Missing required field: ${f}` });
          }
        }
        const emailClean = sanitize(p.email).toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailClean)) {
          return sendJson(res, 400, { ok: false, error: 'Validation failed: Invalid email format.' });
        }
        const mobileClean = sanitize(p.mobile);
        if (!/^[0-9+\-\s()]{7,20}$/.test(mobileClean)) {
          return sendJson(res, 400, { ok: false, error: 'Validation failed: Invalid mobile number format.' });
        }
        if (sanitize(p.projectDescription).length < 15) {
          return sendJson(res, 400, { ok: false, error: 'Validation failed: Project description must be at least 15 characters.' });
        }
        const refUrlClean = sanitize(p.referenceUrl || '');
        if (refUrlClean && !/^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w\-./?%&=]*)?$/i.test(refUrlClean)) {
          return sendJson(res, 400, { ok: false, error: 'Validation failed: Invalid Reference Website URL.' });
        }
        const now = new Date();
        const ymd = now.toISOString().slice(0, 10).replace(/-/g, '');
        const enquiryId = `VW-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
        const record = {
          id: crypto.randomUUID(),
          enquiryId,
          fullName: sanitize(p.fullName),
          businessName: sanitize(p.businessName),
          email: sanitize(p.email).toLowerCase(),
          mobile: sanitize(p.mobile),
          businessType: sanitize(p.businessType),
          websiteType: sanitize(p.websiteType),
          servicesInterested: Array.isArray(p.servicesInterested) ? p.servicesInterested.map(sanitize) : [],
          budget: sanitize(p.budget),
          preferredContact: sanitize(p.preferredContact || 'Email'),
          projectDescription: sanitize(p.projectDescription),
          referenceUrl: sanitize(p.referenceUrl || ''),
          additionalRequirements: sanitize(p.additionalRequirements || ''),
          leadStatus: 'New',
          assignedPerson: '',
          internalNotes: '',
          createdAt: now.toISOString(),
          updatedAt: now.toISOString(),
        };
        store.enquiries.push(record);
        addLog(store, 'public-visitor', 'CREATE_ENQUIRY', 'Enquiry', enquiryId, `New enquiry from ${record.businessName}`);
        writeStore(store);
        return sendJson(res, 200, { ok: true, enquiryId, id: record.id, emailAckSent: false });
      }

      // Admin Protected Actions
      const admin = requireAuth(req, body);

      if (action === 'getDashboardStats') {
        const byStatus = {};
        const byBiz = {};
        let newCount = 0, contactedCount = 0, inProgressCount = 0, convertedCount = 0, closedCount = 0;
        for (const e of store.enquiries) {
          const s = e.leadStatus || 'New';
          byStatus[s] = (byStatus[s] || 0) + 1;
          const b = e.businessType || 'Other';
          byBiz[b] = (byBiz[b] || 0) + 1;
          if (s === 'New') newCount++;
          else if (s === 'Contacted') contactedCount++;
          else if (['Discussion', 'Quotation Sent', 'Negotiation'].includes(s)) inProgressCount++;
          else if (s === 'Converted') convertedCount++;
          else if (['Rejected', 'Closed'].includes(s)) closedCount++;
        }
        return sendJson(res, 200, {
          ok: true,
          data: {
            totalEnquiries: store.enquiries.length,
            newEnquiries: newCount,
            contactedEnquiries: contactedCount,
            inProgressEnquiries: inProgressCount,
            convertedLeads: convertedCount,
            closedEnquiries: closedCount,
            portfolioProjects: store.portfolio.length,
            byStatus: Object.entries(byStatus).map(([name, count]) => ({ name, count })),
            byBusinessType: Object.entries(byBiz).map(([name, count]) => ({ name, count })),
            recentEnquiries: [...store.enquiries].reverse().slice(0, 6),
            recentLogs: [...store.activityLogs].reverse().slice(0, 15),
          },
        });
      }

      if (action === 'getEnquiries') {
        return sendJson(res, 200, { ok: true, data: [...store.enquiries].reverse() });
      }

      if (action === 'updateEnquiry') {
        const idx = store.enquiries.findIndex((e) => e.id === body.id);
        if (idx === -1) return sendJson(res, 404, { ok: false, error: 'Enquiry not found' });
        store.enquiries[idx] = {
          ...store.enquiries[idx],
          ...(body.updates || {}),
          updatedAt: new Date().toISOString(),
        };
        addLog(store, admin.email, 'UPDATE_ENQUIRY', 'Enquiry', store.enquiries[idx].enquiryId, 'Updated enquiry');
        writeStore(store);
        return sendJson(res, 200, { ok: true, data: store.enquiries[idx] });
      }

      if (action === 'deleteEnquiry') {
        const prevLen = store.enquiries.length;
        store.enquiries = store.enquiries.filter((e) => e.id !== body.id);
        if (store.enquiries.length === prevLen) return sendJson(res, 404, { ok: false, error: 'Not found' });
        addLog(store, admin.email, 'DELETE_ENQUIRY', 'Enquiry', body.id, 'Deleted enquiry');
        writeStore(store);
        return sendJson(res, 200, { ok: true, deleted: true });
      }

      const upsertList = (listKey, item, prefix) => {
        const record = { ...item, id: item.id || `${prefix}-${Date.now()}`, updatedAt: new Date().toISOString() };
        const idx = store[listKey].findIndex((x) => x.id === record.id);
        if (idx === -1) store[listKey].push(record);
        else store[listKey][idx] = record;
        addLog(store, admin.email, `UPSERT_${prefix.toUpperCase()}`, listKey, record.id, `Saved ${listKey} item`);
        writeStore(store);
        return record;
      };

      const deleteList = (listKey, id, prefix) => {
        store[listKey] = store[listKey].filter((x) => x.id !== id);
        addLog(store, admin.email, `DELETE_${prefix.toUpperCase()}`, listKey, id, `Deleted ${listKey} item`);
        writeStore(store);
        return true;
      };

      if (action === 'upsertService') return sendJson(res, 200, { ok: true, data: upsertList('services', body.service, 'srv') });
      if (action === 'deleteService') return sendJson(res, 200, { ok: true, deleted: deleteList('services', body.id, 'srv') });
      if (action === 'upsertPortfolio') return sendJson(res, 200, { ok: true, data: upsertList('portfolio', body.project, 'port') });
      if (action === 'deletePortfolio') return sendJson(res, 200, { ok: true, deleted: deleteList('portfolio', body.id, 'port') });
      if (action === 'upsertTestimonial') return sendJson(res, 200, { ok: true, data: upsertList('testimonials', body.testimonial, 'test') });
      if (action === 'deleteTestimonial') return sendJson(res, 200, { ok: true, deleted: deleteList('testimonials', body.id, 'test') });
      if (action === 'upsertFaq') return sendJson(res, 200, { ok: true, data: upsertList('faqs', body.faq, 'faq') });
      if (action === 'deleteFaq') return sendJson(res, 200, { ok: true, deleted: deleteList('faqs', body.id, 'faq') });

      if (action === 'updateWebsiteContent') {
        store.content = { ...store.content, ...(body.content || {}) };
        addLog(store, admin.email, 'UPDATE_WEBSITE_CONTENT', 'WebsiteContent', 'all', 'Updated CMS content');
        writeStore(store);
        return sendJson(res, 200, { ok: true, data: store.content });
      }

      if (action === 'updateWebsiteSettings') {
        store.settings = { ...store.settings, ...(body.settings || {}) };
        addLog(store, admin.email, 'UPDATE_WEBSITE_SETTINGS', 'WebsiteSettings', 'all', 'Updated settings');
        writeStore(store);
        return sendJson(res, 200, { ok: true, data: store.settings });
      }

      if (action === 'syncDefaultBundle') {
        const b = body.bundle || {};
        if (b.settings) store.settings = b.settings;
        if (b.content) store.content = b.content;
        if (Array.isArray(b.services)) store.services = b.services;
        if (Array.isArray(b.portfolio)) store.portfolio = b.portfolio;
        if (Array.isArray(b.testimonials)) store.testimonials = b.testimonials;
        if (Array.isArray(b.faqs)) store.faqs = b.faqs;
        addLog(store, admin.email, 'SYNC_STANDARD_DATA', 'AllTabs', 'standard-company', 'Synced standard company data');
        writeStore(store);
        return sendJson(res, 200, {
          ok: true,
          data: {
            settings: store.settings,
            content: store.content,
            services: store.services,
            portfolio: store.portfolio,
            testimonials: store.testimonials,
            faqs: store.faqs,
          },
        });
      }

      if (action === 'getAdminProfile') {
        const { passwordHash, ...safeProfile } = admin;
        return sendJson(res, 200, { ok: true, data: safeProfile });
      }

      if (action === 'updateAdminProfile') {
        const idx = store.adminUsers.findIndex((u) => u.uid === admin.uid);
        if (idx !== -1) {
          const { passwordHash, uid, role, email: _ignoreEmail, ...allowed } = body.profile || {};
          store.adminUsers[idx] = {
            ...store.adminUsers[idx],
            ...allowed,
            updatedAt: new Date().toISOString(),
          };
          addLog(store, admin.email, 'UPDATE_PROFILE', 'AdminUsers', admin.uid, 'Updated admin profile');
          writeStore(store);
          const { passwordHash: _ph, ...safe } = store.adminUsers[idx];
          return sendJson(res, 200, { ok: true, data: safe });
        }
      }

      return sendJson(res, 400, { ok: false, error: `Unknown action: ${action}` });
    }

    return sendJson(res, 404, { ok: false, error: 'Route not found' });
  } catch (err) {
    const status = err.message.startsWith('Unauthorized') ? 401 : err.message.startsWith('Forbidden') ? 403 : 500;
    return sendJson(res, status, { ok: false, error: err.message });
  }
});

server.listen(PORT, () => {
  console.log(`VarAm WebTech Local API server listening on http://localhost:${PORT}`);
});

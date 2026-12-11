import { getActiveToken } from './authService';

const BACKEND_MODE = import.meta.env.VITE_BACKEND_MODE || 'apps_script';
const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL || '';

function isAppsScriptConfigured() {
  return (
    BACKEND_MODE === 'apps_script' &&
    Boolean(APPS_SCRIPT_URL) &&
    !APPS_SCRIPT_URL.includes('YOUR_DEPLOYMENT_ID')
  );
}

async function callBackend(action, payload = {}, { requiresAuth = false, method = 'POST' } = {}) {
  let authToken = null;
  if (requiresAuth) {
    authToken = await getActiveToken();
    if (!authToken) {
      throw new Error('Unauthorized: Please sign in as an administrator.');
    }
  }

  if (BACKEND_MODE === 'local_api') {
    const url =
      method === 'GET'
        ? `/api/local?action=${encodeURIComponent(action)}`
        : '/api/local';
    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      ...(method === 'POST' ? { body: JSON.stringify({ action, authToken, ...payload }) } : {}),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.error || `API request failed (${res.status})`);
    }
    return data;
  }

  if (!isAppsScriptConfigured()) {
    throw new Error(
      'Google Apps Script URL is not configured yet. Configure VITE_APPS_SCRIPT_URL in .env or run local dev server with VITE_BACKEND_MODE=local_api.'
    );
  }

  if (method === 'GET') {
    const res = await fetch(`${APPS_SCRIPT_URL}?action=${encodeURIComponent(action)}`);
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'Failed to load data from Apps Script');
    return data;
  }

  // Google Apps Script requires text/plain to avoid CORS preflight failures
  const res = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action, authToken, ...payload }),
  });
  const data = await res.json();
  if (!data.ok) throw new Error(data.error || 'Apps Script request failed');
  return data;
}

export const apiClient = {
  isBackendConnected: () => BACKEND_MODE === 'local_api' || isAppsScriptConfigured(),
  getBackendMode: () => BACKEND_MODE,

  // Public
  getPublicBundle: () => callBackend('getPublicBundle', {}, { method: 'GET' }),
  createEnquiry: (enquiry) => callBackend('createEnquiry', { payload: enquiry }),

  // Admin Dashboard & Enquiries
  getDashboardStats: () => callBackend('getDashboardStats', {}, { requiresAuth: true }),
  getEnquiries: (filters = {}) => callBackend('getEnquiries', { filters }, { requiresAuth: true }),
  updateEnquiry: (id, updates) => callBackend('updateEnquiry', { id, updates }, { requiresAuth: true }),
  deleteEnquiry: (id) => callBackend('deleteEnquiry', { id }, { requiresAuth: true }),

  // Admin CMS
  upsertService: (service) => callBackend('upsertService', { service }, { requiresAuth: true }),
  deleteService: (id) => callBackend('deleteService', { id }, { requiresAuth: true }),

  upsertPortfolio: (project) => callBackend('upsertPortfolio', { project }, { requiresAuth: true }),
  deletePortfolio: (id) => callBackend('deletePortfolio', { id }, { requiresAuth: true }),

  upsertTestimonial: (testimonial) => callBackend('upsertTestimonial', { testimonial }, { requiresAuth: true }),
  deleteTestimonial: (id) => callBackend('deleteTestimonial', { id }, { requiresAuth: true }),

  upsertFaq: (faq) => callBackend('upsertFaq', { faq }, { requiresAuth: true }),
  deleteFaq: (id) => callBackend('deleteFaq', { id }, { requiresAuth: true }),

  updateWebsiteContent: (content) => callBackend('updateWebsiteContent', { content }, { requiresAuth: true }),
  updateWebsiteSettings: (settings) => callBackend('updateWebsiteSettings', { settings }, { requiresAuth: true }),
  syncDefaultBundle: (bundle) => callBackend('syncDefaultBundle', { bundle }, { requiresAuth: true }),

  // Admin Profile
  getAdminProfile: () => callBackend('getAdminProfile', {}, { requiresAuth: true }),
  updateAdminProfile: (profile) => callBackend('updateAdminProfile', { profile }, { requiresAuth: true }),
};

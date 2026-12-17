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

async function callBackend(action, payload = {}, { requiresAuth = false, method = 'POST', query = {} } = {}) {
  let authToken = null;
  if (requiresAuth) {
    authToken = await getActiveToken();
    if (!authToken) {
      throw new Error('Unauthorized: Please sign in to continue.');
    }
  }

  if (BACKEND_MODE === 'local_api') {
    const params = new URLSearchParams({ action, ...query });
    const url = method === 'GET' ? `/api/local?${params.toString()}` : '/api/local';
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
    const params = new URLSearchParams({ action, ...query });
    const res = await fetch(`${APPS_SCRIPT_URL}?${params.toString()}`);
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

  // Public Agency
  getPublicBundle: () => callBackend('getPublicBundle', {}, { method: 'GET' }),
  createEnquiry: (enquiry) => callBackend('createEnquiry', { payload: enquiry }),

  // Public SaaS Builder & Published Tenant Sites
  getTemplateGallery: () => callBackend('getTemplateGallery', {}, { method: 'GET' }),
  getPublishedSite: (slug) => callBackend('getPublishedSite', {}, { method: 'GET', query: { slug } }),
  createClientEnquiry: (tenantId, slug, payload) =>
    callBackend('createClientEnquiry', { tenantId, slug, payload }),

  // Session Role & Tenant Resolution
  getMySessionRole: () => callBackend('getMySessionRole', {}, { requiresAuth: true }),
  registerSelfServeTenant: (customer, initialConfig = null) =>
    callBackend('registerSelfServeTenant', { customer, initialConfig }, { requiresAuth: true }),

  // Client / Tenant Owner Studio & Portal
  getTenantStudio: (tenantId) => callBackend('getTenantStudio', { tenantId }, { requiresAuth: true }),
  saveTenantDraft: (tenantId, config, { autosave = false } = {}) =>
    callBackend('saveTenantDraft', { tenantId, config, autosave }, { requiresAuth: true }),
  applyTenantTemplate: (tenantId, templateId, customMeta = {}, initialConfig = null) =>
    callBackend('applyTenantTemplate', { tenantId, templateId, customMeta, initialConfig }, { requiresAuth: true }),
  publishTenantWebsite: (tenantId, config, note = '') =>
    callBackend('publishTenantWebsite', { tenantId, config, note }, { requiresAuth: true }),
  restoreTenantRevision: (tenantId, revisionId) =>
    callBackend('restoreTenantRevision', { tenantId, revisionId }, { requiresAuth: true }),
  addTenantMedia: (tenantId, asset) =>
    callBackend('addTenantMedia', { tenantId, asset }, { requiresAuth: true }),
  deleteTenantMedia: (tenantId, id) =>
    callBackend('deleteTenantMedia', { tenantId, id }, { requiresAuth: true }),
  getTenantEnquiries: (tenantId) =>
    callBackend('getTenantEnquiries', { tenantId }, { requiresAuth: true }),
  updateTenantEnquiry: (tenantId, id, updates) =>
    callBackend('updateTenantEnquiry', { tenantId, id, updates }, { requiresAuth: true }),
  deleteTenantEnquiry: (tenantId, id) =>
    callBackend('deleteTenantEnquiry', { tenantId, id }, { requiresAuth: true }),

  // Super Admin Agency Dashboard & Enquiries
  getDashboardStats: () => callBackend('getDashboardStats', {}, { requiresAuth: true }),
  getEnquiries: (filters = {}) => callBackend('getEnquiries', { filters }, { requiresAuth: true }),
  updateEnquiry: (id, updates) => callBackend('updateEnquiry', { id, updates }, { requiresAuth: true }),
  deleteEnquiry: (id) => callBackend('deleteEnquiry', { id }, { requiresAuth: true }),

  // Super Admin Builder & Customer Management
  getBuilderOverview: () => callBackend('getBuilderOverview', {}, { requiresAuth: true }),
  createCustomerAccount: (customer, initialConfig = null) =>
    callBackend('createCustomerAccount', { customer, initialConfig }, { requiresAuth: true }),
  updateCustomerAccount: (id, updates) =>
    callBackend('updateCustomerAccount', { id, updates }, { requiresAuth: true }),
  deleteCustomerAccount: (id) =>
    callBackend('deleteCustomerAccount', { id }, { requiresAuth: true }),
  upsertPackage: (pkg) => callBackend('upsertPackage', { pkg }, { requiresAuth: true }),
  deletePackage: (id) => callBackend('deletePackage', { id }, { requiresAuth: true }),
  upsertTemplate: (template) => callBackend('upsertTemplate', { template }, { requiresAuth: true }),
  deleteTemplate: (id) => callBackend('deleteTemplate', { id }, { requiresAuth: true }),
  syncBuilderCatalog: (packages, templates) =>
    callBackend('syncBuilderCatalog', { packages, templates }, { requiresAuth: true }),
  getPlatformClientEnquiries: (tenantId = '') =>
    callBackend('getPlatformClientEnquiries', { tenantId }, { requiresAuth: true }),

  // Super Admin Agency CMS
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

import React, { useEffect, useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Users,
  Plus,
  Search,
  ExternalLink,
  Palette,
  Power,
  Trash2,
  Package,
  LayoutTemplate,
  Inbox,
  Activity,
  Copy,
  Check,
  Edit3,
  RefreshCw,
  X,
} from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import { useToast } from '../../components/common/ToastProvider';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import {
  DEFAULT_PACKAGES,
  DEFAULT_TEMPLATES,
  TEMPLATE_CATEGORIES,
  createInitialSiteConfig,
  slugifyText,
} from '../../data/builderTemplates';

const EMPTY_CUSTOMER_FORM = {
  ownerName: '',
  businessName: '',
  email: '',
  mobile: '',
  password: '',
  slug: '',
  category: 'Corporate Business',
  packageId: 'pkg-business',
  templateId: 'tpl-corporate-stratos',
  sourceEnquiryId: '',
};

export function AdminBuilderPage() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [tab, setTab] = useState('customers');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [clientEnquiries, setClientEnquiries] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modals
  const [createOpen, setCreateOpen] = useState(false);
  const [customerForm, setCustomerForm] = useState(EMPTY_CUSTOMER_FORM);
  const [createdCreds, setCreatedCreds] = useState(null);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [deleteCustId, setDeleteCustId] = useState(null);

  const [editingPkg, setEditingPkg] = useState(null);
  const [editingTpl, setEditingTpl] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [copiedCreds, setCopiedCreds] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [ovRes, enqRes] = await Promise.all([
        apiClient.getBuilderOverview(),
        apiClient.getPlatformClientEnquiries(),
      ]);
      setOverview(ovRes.data || {});
      setClientEnquiries(enqRes.data || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load builder overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Pre-fill customer creation if opened from an Agency Enquiry
  useEffect(() => {
    if (searchParams.get('provision') !== '1') return;
    const ownerName = searchParams.get('ownerName') || '';
    const businessName = searchParams.get('businessName') || '';
    const email = searchParams.get('email') || '';
    const mobile = searchParams.get('mobile') || '';
    const category = TEMPLATE_CATEGORIES.includes(searchParams.get('category'))
      ? searchParams.get('category')
      : 'Corporate Business';
    const matchedTpl = DEFAULT_TEMPLATES.find((t) => t.category === category) || DEFAULT_TEMPLATES[0];

    setCustomerForm({
      ownerName,
      businessName,
      email,
      mobile,
      password: '',
      slug: slugifyText(businessName),
      category,
      packageId: category === 'E-commerce' ? 'pkg-all-access' : 'pkg-business',
      templateId: matchedTpl.id,
      sourceEnquiryId: searchParams.get('sourceEnquiryId') || '',
    });
    setCreateOpen(true);
    setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);

  const customers = overview?.customers || [];
  const packages = overview?.packages?.length ? overview.packages : DEFAULT_PACKAGES;
  const templates = overview?.templates?.length ? overview.templates : DEFAULT_TEMPLATES;
  const stats = overview?.stats || {};
  const enqCounts = overview?.clientEnquiriesCountByTenant || {};
  const logs = overview?.recentClientLogs || [];

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      const sOk =
        statusFilter === 'All' ||
        (statusFilter === 'Published' && c.publishStatus === 'Published') ||
        (statusFilter === 'Draft' && c.publishStatus !== 'Published') ||
        (statusFilter === 'Inactive' && c.isActive === false);
      const qOk =
        !q ||
        (c.businessName || '').toLowerCase().includes(q) ||
        (c.ownerName || '').toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (c.slug || '').toLowerCase().includes(q) ||
        (c.category || '').toLowerCase().includes(q);
      return sOk && qOk;
    });
  }, [customers, search, statusFilter]);

  const handleCreateCustomer = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const tpl = templates.find((t) => t.id === customerForm.templateId) || DEFAULT_TEMPLATES[0];
      const initialConfig = createInitialSiteConfig(tpl, {
        businessName: customerForm.businessName,
        slug: customerForm.slug || slugifyText(customerForm.businessName),
        ownerName: customerForm.ownerName,
        email: customerForm.email,
        phone: customerForm.mobile,
        whatsappNumber: customerForm.mobile,
        category: customerForm.category,
      });
      const res = await apiClient.createCustomerAccount(
        {
          ...customerForm,
          siteUrl: typeof window !== 'undefined' ? window.location.origin : '',
        },
        initialConfig
      );
      toast.success(
        res.data?.welcomeEmailSent
          ? `Account created for ${customerForm.businessName} and credentials emailed!`
          : `Customer account created for ${customerForm.businessName}!`
      );
      setCreatedCreds({
        email: customerForm.email,
        password: customerForm.password,
        slug: res.data?.slug || customerForm.slug,
        businessName: customerForm.businessName,
      });
      setCreateOpen(false);
      setCustomerForm(EMPTY_CUSTOMER_FORM);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Unable to create customer account.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (cust) => {
    try {
      await apiClient.updateCustomerAccount(cust.tenantId, { isActive: cust.isActive === false });
      toast.success(cust.isActive === false ? 'Customer activated.' : 'Customer deactivated.');
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to update status.');
    }
  };

  const handleSaveEditCustomer = async (e) => {
    e.preventDefault();
    if (!editingCustomer) return;
    setSubmitting(true);
    try {
      await apiClient.updateCustomerAccount(editingCustomer.tenantId, editingCustomer);
      toast.success('Customer updated.');
      setEditingCustomer(null);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to update customer.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCustomer = async () => {
    if (!deleteCustId) return;
    try {
      await apiClient.deleteCustomerAccount(deleteCustId);
      toast.success('Customer and tenant site deleted.');
      setDeleteCustId(null);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Delete failed.');
    }
  };

  const handleSyncCatalog = async () => {
    setSubmitting(true);
    try {
      await apiClient.syncBuilderCatalog(DEFAULT_PACKAGES, DEFAULT_TEMPLATES);
      toast.success('Synced 12 templates & 3 packages to backend.');
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Sync failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSavePackage = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiClient.upsertPackage(editingPkg);
      toast.success('Package saved.');
      setEditingPkg(null);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Save package failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveTemplate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiClient.upsertTemplate(editingTpl);
      toast.success('Template saved.');
      setEditingTpl(null);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Save template failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const origin =
    import.meta.env.VITE_SITE_URL ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://varamwebtech.pages.dev');

  const inputCls =
    'w-full px-3 py-2 rounded-xl bg-[#080D1C] border border-white/15 text-xs text-white outline-none focus:border-cyan-400';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Multi-Client Website Builder Console
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Provision customer logins, assign templates & packages, monitor published sites, and track platform enquiries.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={submitting}
            onClick={handleSyncCatalog}
            className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-cyan-300 inline-flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${submitting ? 'animate-spin' : ''}`} />
            Sync 12 Templates & Packages
          </button>
          <button
            type="button"
            onClick={() => {
              setCustomerForm(EMPTY_CUSTOMER_FORM);
              setCreateOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:opacity-95 text-xs font-semibold text-white inline-flex items-center gap-1.5 shadow-lg shadow-blue-600/20"
          >
            <Plus className="w-4 h-4" /> Create Customer Account
          </button>
        </div>
      </div>

      {/* Created Credentials Notice */}
      {createdCreds && (
        <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 text-xs">
            <div className="font-bold text-emerald-300 text-sm">
              Customer Account Ready — Share Login Access With {createdCreds.businessName}
            </div>
            <div className="text-slate-200 font-mono">
              Login URL: {origin}/client/login | Email: {createdCreds.email} | Password: {createdCreds.password} | Site: {origin}/client/{createdCreds.slug}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                const msg = `VarAm WebTech Website Studio Access\nLogin Portal: ${origin}/client/login\nEmail: ${createdCreds.email}\nPassword: ${createdCreds.password}\nYour Website URL (once published): ${origin}/client/${createdCreds.slug}`;
                await navigator.clipboard.writeText(msg);
                setCopiedCreds(true);
                toast.success('Credentials copied!');
                setTimeout(() => setCopiedCreds(false), 2000);
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
            >
              {copiedCreds ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              Copy Access Details
            </button>
            <button type="button" onClick={() => setCreatedCreds(null)} className="p-2 text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Stats Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Customers', val: stats.totalCustomers ?? customers.length },
          { label: 'Active Accounts', val: stats.activeCustomers ?? customers.filter((c) => c.isActive !== false).length },
          { label: 'Published Sites', val: stats.publishedWebsites ?? customers.filter((c) => c.publishStatus === 'Published').length },
          { label: 'Client Enquiries', val: stats.totalClientEnquiries ?? clientEnquiries.length },
          { label: 'Templates', val: stats.totalTemplates ?? templates.length },
          { label: 'Active Packages', val: stats.activePackages ?? packages.length },
        ].map((s) => (
          <div key={s.label} className="p-4 rounded-2xl bg-[#0B1224] border border-white/10">
            <div className="text-[11px] text-slate-400">{s.label}</div>
            <div className="text-2xl font-extrabold text-white mt-1">{s.val}</div>
          </div>
        ))}
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
        {[
          { id: 'customers', label: 'Customers & Websites', icon: Users },
          { id: 'packages', label: 'Packages', icon: Package },
          { id: 'templates', label: 'Templates & Categories', icon: LayoutTemplate },
          { id: 'enquiries', label: 'Platform Client Enquiries', icon: Inbox },
          { id: 'activity', label: 'Customer Activity', icon: Activity },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition ${
                tab === t.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#0B1224] text-slate-300 border border-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-slate-400">Loading platform builder data...</div>
      ) : (
        <>
          {/* CUSTOMERS TAB */}
          {tab === 'customers' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search customer, business, email, slug or category..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0B1224] border border-white/15 text-xs text-white outline-none"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#0B1224] border border-white/15 text-xs text-white"
                >
                  <option value="All">All Statuses</option>
                  <option value="Published">Published</option>
                  <option value="Draft">Draft Only</option>
                  <option value="Inactive">Deactivated</option>
                </select>
              </div>

              <div className="rounded-2xl bg-[#0B1224] border border-white/10 overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400 bg-white/[0.02]">
                      <th className="p-3.5">Business & Owner</th>
                      <th className="p-3.5">Category & Package</th>
                      <th className="p-3.5">Assigned URL</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5">Enquiries</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCustomers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-slate-400">
                          No customer accounts yet. Click <strong>Create Customer Account</strong> to onboard your first client.
                        </td>
                      </tr>
                    ) : (
                      filteredCustomers.map((c) => {
                        const pkgName = packages.find((p) => p.id === c.packageId)?.name || c.packageId;
                        return (
                          <tr key={c.tenantId} className="border-b border-white/5 hover:bg-white/[0.02]">
                            <td className="p-3.5">
                              <div className="font-bold text-white">{c.businessName}</div>
                              <div className="text-[11px] text-slate-400">
                                {c.ownerName} • {c.email}
                              </div>
                            </td>
                            <td className="p-3.5">
                              <div className="text-cyan-300 font-semibold">{c.category}</div>
                              <div className="text-[11px] text-slate-400">{pkgName}</div>
                            </td>
                            <td className="p-3.5 font-mono text-[11px]">
                              {c.publishStatus === 'Published' ? (
                                <Link
                                  to={`/client/${c.slug}`}
                                  target="_blank"
                                  className="text-emerald-300 hover:underline inline-flex items-center gap-1"
                                >
                                  /client/{c.slug} <ExternalLink className="w-3 h-3" />
                                </Link>
                              ) : (
                                <span className="text-slate-400">/client/{c.slug}</span>
                              )}
                            </td>
                            <td className="p-3.5 space-x-1">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  c.isActive !== false ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                                }`}
                              >
                                {c.isActive !== false ? 'Active' : 'Inactive'}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  c.publishStatus === 'Published' ? 'bg-blue-500/20 text-cyan-300' : 'bg-amber-500/20 text-amber-300'
                                }`}
                              >
                                {c.publishStatus || 'Draft'}
                              </span>
                            </td>
                            <td className="p-3.5 font-semibold text-white">
                              {enqCounts[c.tenantId] || 0}
                            </td>
                            <td className="p-3.5 text-right space-x-1 whitespace-nowrap">
                              <Link
                                to={`/client?tenantId=${encodeURIComponent(c.tenantId)}`}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/35 text-cyan-300 text-[11px] font-semibold"
                                title="Open Website Builder as Super Admin"
                              >
                                <Palette className="w-3 h-3" /> Builder
                              </Link>
                              <button
                                type="button"
                                onClick={() => setEditingCustomer({ ...c })}
                                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200"
                                title="Edit / Assign Package & Template"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleActive(c)}
                                className={`p-1.5 rounded-lg ${
                                  c.isActive !== false ? 'bg-amber-500/15 text-amber-300' : 'bg-emerald-500/15 text-emerald-300'
                                }`}
                                title={c.isActive !== false ? 'Deactivate Account' : 'Activate Account'}
                              >
                                <Power className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteCustId(c.tenantId)}
                                className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                                title="Delete Customer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PACKAGES TAB */}
          {tab === 'packages' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    setEditingPkg({
                      id: '',
                      name: '',
                      targetType: 'Business Owners',
                      price: 1999,
                      currency: 'INR',
                      billingLabel: 'Lifetime Access',
                      maxProjects: 15,
                      maxProducts: 20,
                      maxMedia: 25,
                      allowedCategories: [...TEMPLATE_CATEGORIES],
                      features: ['Dedicated URL', 'Customisation Studio'],
                      isActive: true,
                    })
                  }
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Add Package
                </button>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                {packages.map((p) => (
                  <div key={p.id} className="p-5 rounded-2xl bg-[#0B1224] border border-white/10 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] text-cyan-300 font-semibold">{p.targetType}</span>
                        <h3 className="text-lg font-bold text-white">{p.name}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingPkg({ ...p })}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-2xl font-extrabold text-white">₹{Number(p.price || 0).toLocaleString()}</div>
                    <div className="text-[11px] text-slate-400">
                      {(p.allowedCategories || []).length} categories unlocked • Max {p.maxProducts} items / {p.maxMedia} media
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TEMPLATES TAB */}
          {tab === 'templates' && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {templates.map((t) => (
                <div key={t.id} className="p-5 rounded-2xl bg-[#0B1224] border border-white/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-600/20 text-cyan-300">
                      {t.category}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        t.isActive !== false ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {t.isActive !== false ? 'Available' : 'Disabled'}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">{t.name}</h3>
                    <div className="text-[11px] text-slate-400">{t.designStyle}</div>
                  </div>
                  <p className="text-xs text-slate-300">{t.shortDescription}</p>
                  <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => setEditingTpl({ ...t })}
                      className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white inline-flex items-center gap-1"
                    >
                      <Edit3 className="w-3 h-3" /> Edit / Toggle
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* PLATFORM ENQUIRIES TAB */}
          {tab === 'enquiries' && (
            <div className="rounded-2xl bg-[#0B1224] border border-white/10 overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400 bg-white/[0.02]">
                    <th className="p-3.5">Enquiry ID</th>
                    <th className="p-3.5">Customer Website</th>
                    <th className="p-3.5">Visitor</th>
                    <th className="p-3.5">Subject</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {clientEnquiries.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400">
                        No enquiries submitted on customer websites yet.
                      </td>
                    </tr>
                  ) : (
                    clientEnquiries.map((e) => (
                      <tr key={e.id} className="border-b border-white/5">
                        <td className="p-3.5 font-mono text-cyan-300">{e.enquiryId}</td>
                        <td className="p-3.5 font-semibold text-white">/client/{e.businessSlug}</td>
                        <td className="p-3.5 text-slate-300">{e.visitorName} ({e.mobile})</td>
                        <td className="p-3.5 text-slate-300">{e.subject}</td>
                        <td className="p-3.5">
                          <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-cyan-300 text-[10px] font-bold">
                            {e.status}
                          </span>
                        </td>
                        <td className="p-3.5 text-slate-400">{new Date(e.createdAt).toLocaleString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* ACTIVITY TAB */}
          {tab === 'activity' && (
            <div className="space-y-2.5">
              {logs.length === 0 ? (
                <div className="p-8 rounded-2xl bg-[#0B1224] border border-white/10 text-center text-xs text-slate-400">
                  No tenant activity recorded yet.
                </div>
              ) : (
                logs.map((l) => (
                  <div key={l.id} className="p-4 rounded-xl bg-[#0B1224] border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-bold text-white">{l.summary}</span>
                      <span className="text-slate-400 ml-2">({l.actorEmail} • Tenant {l.tenantId})</span>
                    </div>
                    <span className="text-[11px] text-cyan-300">{new Date(l.timestamp).toLocaleString()}</span>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}

      {/* CREATE CUSTOMER MODAL */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateCustomer}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0B1224] border border-white/15 p-6 space-y-4 text-white"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Create Customer Website Account</h3>
              <button type="button" onClick={() => setCreateOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Owner Name *</label>
                <input
                  required
                  value={customerForm.ownerName}
                  onChange={(e) => setCustomerForm((f) => ({ ...f, ownerName: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Business / Brand Name *</label>
                <input
                  required
                  value={customerForm.businessName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCustomerForm((f) => ({
                      ...f,
                      businessName: val,
                      slug: f.slug ? f.slug : slugifyText(val),
                    }));
                  }}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Customer Login Email *</label>
                <input
                  type="email"
                  required
                  value={customerForm.email}
                  onChange={(e) => setCustomerForm((f) => ({ ...f, email: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Initial Password (8+ chars) *</label>
                <input
                  type="text"
                  required
                  minLength={8}
                  value={customerForm.password}
                  onChange={(e) => setCustomerForm((f) => ({ ...f, password: e.target.value }))}
                  placeholder="TempPass@2026"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Mobile Number</label>
                <input
                  value={customerForm.mobile}
                  onChange={(e) => setCustomerForm((f) => ({ ...f, mobile: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Assigned URL Slug *</label>
                <input
                  required
                  value={customerForm.slug}
                  onChange={(e) => setCustomerForm((f) => ({ ...f, slug: slugifyText(e.target.value) }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Business Category</label>
                <select
                  value={customerForm.category}
                  onChange={(e) => {
                    const cat = e.target.value;
                    const tpl = templates.find((t) => t.category === cat) || templates[0];
                    setCustomerForm((f) => ({ ...f, category: cat, templateId: tpl?.id || f.templateId }));
                  }}
                  className={inputCls}
                >
                  {TEMPLATE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Package Plan</label>
                <select
                  value={customerForm.packageId}
                  onChange={(e) => setCustomerForm((f) => ({ ...f, packageId: e.target.value }))}
                  className={inputCls}
                >
                  {packages.map((p) => <option key={p.id} value={p.id}>{p.name} (₹{p.price})</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Starter Template</label>
                <select
                  value={customerForm.templateId}
                  onChange={(e) => setCustomerForm((f) => ({ ...f, templateId: e.target.value }))}
                  className={inputCls}
                >
                  {templates.map((t) => <option key={t.id} value={t.id}>{t.name} — {t.category}</option>)}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setCreateOpen(false)} className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold">
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-xs font-semibold"
              >
                {submitting ? 'Provisioning...' : 'Create Customer Account'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* EDIT CUSTOMER MODAL */}
      {editingCustomer && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form onSubmit={handleSaveEditCustomer} className="w-full max-w-md rounded-2xl bg-[#0B1224] border border-white/15 p-6 space-y-4 text-white">
            <h3 className="text-lg font-bold">Edit Customer & Assignment</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Business Name</label>
                <input value={editingCustomer.businessName || ''} onChange={(e) => setEditingCustomer((c) => ({ ...c, businessName: e.target.value }))} className={inputCls} />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">URL Slug</label>
                <input value={editingCustomer.slug || ''} onChange={(e) => setEditingCustomer((c) => ({ ...c, slug: slugifyText(e.target.value) }))} className={inputCls} />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Package</label>
                <select value={editingCustomer.packageId || ''} onChange={(e) => setEditingCustomer((c) => ({ ...c, packageId: e.target.value }))} className={inputCls}>
                  {packages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Assigned Template</label>
                <select value={editingCustomer.templateId || ''} onChange={(e) => setEditingCustomer((c) => ({ ...c, templateId: e.target.value }))} className={inputCls}>
                  {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditingCustomer(null)} className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold">Cancel</button>
              <button type="submit" disabled={submitting} className="px-4 py-2 rounded-xl bg-blue-600 text-xs font-semibold">Save</button>
            </div>
          </form>
        </div>
      )}

      {/* EDIT PACKAGE MODAL */}
      {editingPkg && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form onSubmit={handleSavePackage} className="w-full max-w-lg rounded-2xl bg-[#0B1224] border border-white/15 p-6 space-y-4 text-white">
            <h3 className="text-lg font-bold">Configure Website Package</h3>
            <div className="grid grid-cols-2 gap-3">
              <input required placeholder="Package Name" value={editingPkg.name || ''} onChange={(e) => setEditingPkg((p) => ({ ...p, name: e.target.value }))} className={`${inputCls} col-span-2`} />
              <input placeholder="Target Audience" value={editingPkg.targetType || ''} onChange={(e) => setEditingPkg((p) => ({ ...p, targetType: e.target.value }))} className={inputCls} />
              <input type="number" placeholder="Price (INR)" value={editingPkg.price || 0} onChange={(e) => setEditingPkg((p) => ({ ...p, price: Number(e.target.value) }))} className={inputCls} />
              <input type="number" placeholder="Max Projects/Items" value={editingPkg.maxProjects || 10} onChange={(e) => setEditingPkg((p) => ({ ...p, maxProjects: Number(e.target.value), maxProducts: Number(e.target.value) }))} className={inputCls} />
              <input type="number" placeholder="Max Media Assets" value={editingPkg.maxMedia || 20} onChange={(e) => setEditingPkg((p) => ({ ...p, maxMedia: Number(e.target.value) }))} className={inputCls} />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditingPkg(null)} className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold">Cancel</button>
              <button type="submit" disabled={submitting} className="px-4 py-2 rounded-xl bg-blue-600 text-xs font-semibold">Save Package</button>
            </div>
          </form>
        </div>
      )}

      {/* EDIT TEMPLATE MODAL */}
      {editingTpl && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form onSubmit={handleSaveTemplate} className="w-full max-w-md rounded-2xl bg-[#0B1224] border border-white/15 p-6 space-y-4 text-white">
            <h3 className="text-lg font-bold">Manage Website Template</h3>
            <div className="space-y-3">
              <input required placeholder="Template Name" value={editingTpl.name || ''} onChange={(e) => setEditingTpl((t) => ({ ...t, name: e.target.value }))} className={inputCls} />
              <select value={editingTpl.category || ''} onChange={(e) => setEditingTpl((t) => ({ ...t, category: e.target.value }))} className={inputCls}>
                {TEMPLATE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input placeholder="Design Style" value={editingTpl.designStyle || ''} onChange={(e) => setEditingTpl((t) => ({ ...t, designStyle: e.target.value }))} className={inputCls} />
              <textarea rows={2} placeholder="Short Description" value={editingTpl.shortDescription || ''} onChange={(e) => setEditingTpl((t) => ({ ...t, shortDescription: e.target.value }))} className={inputCls} />
              <label className="inline-flex items-center gap-2 text-xs text-slate-300">
                <input type="checkbox" checked={editingTpl.isActive !== false} onChange={(e) => setEditingTpl((t) => ({ ...t, isActive: e.target.checked }))} />
                Template Available to Customers
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditingTpl(null)} className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold">Cancel</button>
              <button type="submit" disabled={submitting} className="px-4 py-2 rounded-xl bg-blue-600 text-xs font-semibold">Save Template</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteCustId)}
        title="Delete Customer Account & Website?"
        message="This removes the customer tenant, website drafts, published site, enquiries, and revision history."
        confirmLabel="Delete Tenant"
        onCancel={() => setDeleteCustId(null)}
        onConfirm={handleDeleteCustomer}
      />
    </div>
  );
}

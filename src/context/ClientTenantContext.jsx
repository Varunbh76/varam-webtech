import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { apiClient } from '../services/apiClient';
import { useAuth } from './AuthContext';
import { useToast } from '../components/common/ToastProvider';
import { createInitialSiteConfig, DEFAULT_TEMPLATES } from '../data/builderTemplates';
import { validatePublishReadiness } from '../utils/tenantSeoHelpers';

const ClientTenantContext = createContext(null);

export function ClientTenantProvider({ tenantOverride = null, children }) {
  const { tenantId: authTenantId, role } = useAuth();
  const toast = useToast();

  const effectiveTenantId =
    role === 'super_admin' && tenantOverride ? tenantOverride : authTenantId;

  const [studio, setStudio] = useState(null);
  const [config, setConfigState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [error, setError] = useState('');

  const autosaveTimer = useRef(null);

  const loadStudio = useCallback(async ({ silent = false } = {}) => {
    if (!effectiveTenantId || effectiveTenantId === 'platform') {
      setLoading(false);
      return;
    }
    if (!silent) setLoading(true);
    setError('');
    try {
      const res = await apiClient.getTenantStudio(effectiveTenantId);
      const data = res.data || {};
      setStudio(data);
      const initialCfg =
        data.draftConfig && data.draftConfig.sections?.length
          ? data.draftConfig
          : createInitialSiteConfig(
              data.templates?.find((t) => t.id === data.customer?.templateId) || DEFAULT_TEMPLATES[0],
              {
                businessName: data.customer?.businessName,
                slug: data.customer?.slug,
                ownerName: data.customer?.ownerName,
                email: data.customer?.email,
                phone: data.customer?.mobile,
                whatsappNumber: data.customer?.mobile,
                category: data.customer?.category,
              }
            );
      setConfigState(initialCfg);
      setDirty(false);
      setLastSavedAt(data.customer?.lastEditedAt || null);
    } catch (err) {
      setError(err.message || 'Unable to load website studio.');
    } finally {
      setLoading(false);
    }
  }, [effectiveTenantId]);

  useEffect(() => {
    loadStudio();
    return () => {
      if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    };
  }, [loadStudio]);

  const saveDraft = useCallback(
    async (nextCfg = config, { autosave = false } = {}) => {
      if (!effectiveTenantId || !nextCfg) return null;
      setSaving(true);
      try {
        const res = await apiClient.saveTenantDraft(effectiveTenantId, nextCfg, { autosave });
        setDirty(false);
        setLastSavedAt(res.data?.updatedAt || new Date().toISOString());
        if (res.data?.slug) {
          setStudio((prev) =>
            prev
              ? {
                  ...prev,
                  customer: {
                    ...prev.customer,
                    slug: res.data.slug,
                    businessName: nextCfg.businessInfo?.businessName || prev.customer.businessName,
                  },
                }
              : prev
          );
        }
        if (!autosave) toast.success('Draft saved successfully.');
        return res.data;
      } catch (err) {
        if (!autosave) toast.error(err.message || 'Failed to save draft.');
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [effectiveTenantId, config, toast]
  );

  // Update draft config and queue debounced autosave
  const updateConfig = useCallback(
    (updater, { immediateAutosave = false } = {}) => {
      setConfigState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        setDirty(true);
        if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
        autosaveTimer.current = setTimeout(() => {
          saveDraft(next, { autosave: true }).catch(() => {});
        }, immediateAutosave ? 800 : 2500);
        return next;
      });
    },
    [saveDraft]
  );

  const publishSite = useCallback(
    async (note = '') => {
      if (!effectiveTenantId || !config) return null;
      const check = validatePublishReadiness(config);
      if (!check.valid) {
        toast.error(check.errors[0]);
        return null;
      }
      if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
      setPublishing(true);
      try {
        const res = await apiClient.publishTenantWebsite(effectiveTenantId, config, note);
        toast.success(`Website published v${res.data.version} at /client/${res.data.slug}!`);
        await loadStudio({ silent: true });
        return res.data;
      } catch (err) {
        toast.error(err.message || 'Publishing failed.');
        return null;
      } finally {
        setPublishing(false);
      }
    },
    [effectiveTenantId, config, toast, loadStudio]
  );

  const applyTemplate = useCallback(
    async (template) => {
      if (!effectiveTenantId || !template) return null;
      if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
      setSaving(true);
      try {
        const prevInfo = config?.businessInfo || {};
        const initial = createInitialSiteConfig(template, {
          businessName: prevInfo.businessName || studio?.customer?.businessName,
          slug: studio?.customer?.slug,
          ownerName: prevInfo.ownerName || studio?.customer?.ownerName,
          email: prevInfo.email || studio?.customer?.email,
          phone: prevInfo.phone || studio?.customer?.mobile,
          whatsappNumber: prevInfo.whatsappNumber || studio?.customer?.mobile,
          address: prevInfo.address,
          category: template.category,
        });
        if (prevInfo.logoUrl) initial.businessInfo.logoUrl = prevInfo.logoUrl;
        if (prevInfo.faviconUrl) initial.businessInfo.faviconUrl = prevInfo.faviconUrl;
        const res = await apiClient.applyTenantTemplate(
          effectiveTenantId,
          template.id,
          { businessName: initial.businessInfo.businessName },
          initial
        );
        setConfigState(res.data || initial);
        setDirty(false);
        toast.success(`Applied "${template.name}" template to your draft.`);
        await loadStudio({ silent: true });
        return res.data || initial;
      } catch (err) {
        toast.error(err.message || 'Unable to apply template.');
        return null;
      } finally {
        setSaving(false);
      }
    },
    [effectiveTenantId, config, studio, toast, loadStudio]
  );

  const restoreRevision = useCallback(
    async (revisionId) => {
      if (!effectiveTenantId) return null;
      setSaving(true);
      try {
        const res = await apiClient.restoreTenantRevision(effectiveTenantId, revisionId);
        if (res.data) setConfigState(res.data);
        setDirty(false);
        toast.success('Previous version restored to Draft. Click Publish when ready to go live.');
        await loadStudio({ silent: true });
        return res.data;
      } catch (err) {
        toast.error(err.message || 'Failed to restore revision.');
        return null;
      } finally {
        setSaving(false);
      }
    },
    [effectiveTenantId, toast, loadStudio]
  );

  return (
    <ClientTenantContext.Provider
      value={{
        tenantId: effectiveTenantId,
        studio,
        config,
        setConfig: updateConfig,
        loading,
        saving,
        publishing,
        dirty,
        lastSavedAt,
        error,
        reloadStudio: loadStudio,
        saveDraft,
        publishSite,
        applyTemplate,
        restoreRevision,
      }}
    >
      {children}
    </ClientTenantContext.Provider>
  );
}

export function useClientTenant() {
  const ctx = useContext(ClientTenantContext);
  if (!ctx) throw new Error('useClientTenant must be used inside ClientTenantProvider');
  return ctx;
}

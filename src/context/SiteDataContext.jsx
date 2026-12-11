import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { DEFAULT_SITE_DATA } from '../data/defaultSiteData';
import { THEME_PRESETS } from '../data/themePresets';
import { apiClient } from '../services/apiClient';

const SiteDataContext = createContext(null);

function applyThemeTokens(theme = {}) {
  const root = document.documentElement;
  if (theme.navy) root.style.setProperty('--color-navy', theme.navy);
  if (theme.primary) root.style.setProperty('--color-primary', theme.primary);
  if (theme.secondary) root.style.setProperty('--color-secondary', theme.secondary);
  if (theme.accent) root.style.setProperty('--color-accent', theme.accent);
  if (theme.surface) root.style.setProperty('--color-surface', theme.surface);
}

function mergeSiteData(incoming = {}) {
  return {
    settings: {
      ...DEFAULT_SITE_DATA.settings,
      ...(incoming.settings || {}),
      branding: {
        ...DEFAULT_SITE_DATA.settings.branding,
        ...(incoming.settings?.branding || {}),
      },
      theme: {
        ...DEFAULT_SITE_DATA.settings.theme,
        ...(incoming.settings?.theme || {}),
      },
      contact: {
        ...DEFAULT_SITE_DATA.settings.contact,
        ...(incoming.settings?.contact || {}),
        socials: {
          ...DEFAULT_SITE_DATA.settings.contact.socials,
          ...(incoming.settings?.contact?.socials || {}),
        },
      },
      seo: {
        ...DEFAULT_SITE_DATA.settings.seo,
        ...(incoming.settings?.seo || {}),
        pages: {
          ...DEFAULT_SITE_DATA.settings.seo.pages,
          ...(incoming.settings?.seo?.pages || {}),
        },
      },
      notifications: {
        ...DEFAULT_SITE_DATA.settings.notifications,
        ...(incoming.settings?.notifications || {}),
      },
    },
    content: {
      ...DEFAULT_SITE_DATA.content,
      ...(incoming.content || {}),
      hero: {
        ...DEFAULT_SITE_DATA.content.hero,
        ...(incoming.content?.hero || {}),
      },
      about: {
        ...DEFAULT_SITE_DATA.content.about,
        ...(incoming.content?.about || {}),
      },
      footer: {
        ...DEFAULT_SITE_DATA.content.footer,
        ...(incoming.content?.footer || {}),
      },
    },
    services: Array.isArray(incoming.services) && incoming.services.length > 0
      ? incoming.services
      : DEFAULT_SITE_DATA.services,
    portfolio: Array.isArray(incoming.portfolio) && incoming.portfolio.length > 0
      ? incoming.portfolio
      : DEFAULT_SITE_DATA.portfolio,
    testimonials: Array.isArray(incoming.testimonials) && incoming.testimonials.length > 0
      ? incoming.testimonials
      : DEFAULT_SITE_DATA.testimonials,
    faqs: Array.isArray(incoming.faqs) && incoming.faqs.length > 0
      ? incoming.faqs
      : DEFAULT_SITE_DATA.faqs,
  };
}

export function SiteDataProvider({ children }) {
  const [siteData, setSiteData] = useState(DEFAULT_SITE_DATA);
  const [loading, setLoading] = useState(true);
  const [backendConnected, setBackendConnected] = useState(apiClient.isBackendConnected());

  const refreshSiteData = useCallback(async () => {
    if (!apiClient.isBackendConnected()) {
      applyThemeTokens(DEFAULT_SITE_DATA.settings.theme);
      setLoading(false);
      setBackendConnected(false);
      return;
    }

    try {
      const res = await apiClient.getPublicBundle();
      const merged = mergeSiteData(res.data || {});
      setSiteData(merged);
      applyThemeTokens(merged.settings.theme);
      setBackendConnected(true);
    } catch (err) {
      console.warn('Using bundled default site content (backend unreachable):', err.message);
      applyThemeTokens(DEFAULT_SITE_DATA.settings.theme);
      setBackendConnected(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSiteData();
  }, [refreshSiteData]);

  useEffect(() => {
    const theme = siteData.settings?.theme || {};
    applyThemeTokens(theme);

    if (!theme.autoRotateEnabled) return undefined;

    const intervalMs = Math.max(4, Number(theme.autoRotateIntervalSec) || 10) * 1000;
    let idx = Math.max(
      0,
      THEME_PRESETS.findIndex((p) => p.id === theme.activePresetId)
    );

    const timer = setInterval(() => {
      idx = (idx + 1) % THEME_PRESETS.length;
      applyThemeTokens(THEME_PRESETS[idx]);
    }, intervalMs);

    return () => clearInterval(timer);
  }, [siteData.settings?.theme]);

  return (
    <SiteDataContext.Provider
      value={{
        siteData,
        setSiteData,
        loading,
        backendConnected,
        refreshSiteData,
        applyThemeTokens,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error('useSiteData must be used inside SiteDataProvider');
  return ctx;
}

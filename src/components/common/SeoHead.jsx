import { useEffect } from 'react';
import { useSiteData } from '../../context/SiteDataContext';

export function SeoHead({ pageKey = 'home', titleOverride, descriptionOverride, canonicalPath = '/' }) {
  const { siteData } = useSiteData();
  const seo = siteData.settings?.seo || {};
  const branding = siteData.settings?.branding || {};
  const pageMeta = seo.pages?.[pageKey] || {};

  const title = titleOverride || pageMeta.title || seo.siteTitle || 'VarAm WebTech';
  const description = descriptionOverride || pageMeta.description || seo.siteDescription || '';
  const baseUrl = import.meta.env.VITE_SITE_URL || window.location.origin;
  const canonicalUrl = `${baseUrl.replace(/\/$/, '')}${canonicalPath}`;

  useEffect(() => {
    document.title = title;

    const setMeta = (selector, attr, key, value) => {
      if (!value) return;
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[name="keywords"]', 'name', 'keywords', seo.keywords);
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[property="og:site_name"]', 'property', 'og:site_name', branding.companyName || 'VarAm WebTech');
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);

    if (seo.gscVerificationTag) {
      setMeta('meta[name="google-site-verification"]', 'name', 'google-site-verification', seo.gscVerificationTag);
    }

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    if (branding.faviconUrl) {
      let icon = document.querySelector('link[rel="icon"]');
      if (icon) icon.setAttribute('href', branding.faviconUrl);
    }
  }, [title, description, canonicalUrl, seo.keywords, seo.gscVerificationTag, branding.companyName, branding.faviconUrl]);

  return null;
}

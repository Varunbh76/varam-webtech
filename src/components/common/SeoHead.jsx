import { useEffect } from 'react';
import { useSiteData } from '../../context/SiteDataContext';

export function SeoHead({
  pageKey = 'home',
  title,
  titleOverride,
  description,
  descriptionOverride,
  keywords,
  keywordsOverride,
  path,
  canonicalPath = '/',
}) {
  const { siteData } = useSiteData();
  const seo = siteData.settings?.seo || {};
  const branding = siteData.settings?.branding || {};
  const pageMeta = seo.pages?.[pageKey] || {};

  const finalTitle = titleOverride || title || pageMeta.title || seo.siteTitle || 'VarAm WebTech';
  const finalDescription = descriptionOverride || description || pageMeta.description || seo.siteDescription || '';
  const finalKeywords = keywordsOverride || keywords || seo.keywords || '';
  const baseUrl = import.meta.env.VITE_SITE_URL || window.location.origin;
  const resolvedPath = path || canonicalPath;
  const canonicalUrl = `${baseUrl.replace(/\/$/, '')}${resolvedPath}`;

  useEffect(() => {
    document.title = finalTitle;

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

    setMeta('meta[name="description"]', 'name', 'description', finalDescription);
    setMeta('meta[name="keywords"]', 'name', 'keywords', finalKeywords);
    setMeta('meta[property="og:title"]', 'property', 'og:title', finalTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', finalDescription);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[property="og:site_name"]', 'property', 'og:site_name', branding.companyName || 'VarAm WebTech');
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', finalTitle);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', finalDescription);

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
      const icon = document.querySelector('link[rel="icon"]');
      if (icon) icon.setAttribute('href', branding.faviconUrl);
    }
  }, [finalTitle, finalDescription, finalKeywords, canonicalUrl, seo.gscVerificationTag, branding.companyName, branding.faviconUrl]);

  return null;
}

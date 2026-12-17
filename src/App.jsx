import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { SiteDataProvider } from './context/SiteDataContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/common/ToastProvider';
import { PublicLayout } from './components/public/PublicLayout';
import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { ServicesPage } from './pages/public/ServicesPage';
import { PortfolioPage } from './pages/public/PortfolioPage';
import { ProcessPage } from './pages/public/ProcessPage';
import { ContactPage } from './pages/public/ContactPage';
import { TemplateGalleryPage } from './pages/public/TemplateGalleryPage';
import { PublishedClientSitePage } from './pages/public/PublishedClientSitePage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminGuard } from './components/admin/AdminGuard';
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminEnquiriesPage } from './pages/admin/AdminEnquiriesPage';
import { AdminCmsPage } from './pages/admin/AdminCmsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminProfilePage } from './pages/admin/AdminProfilePage';
import { AdminBuilderPage } from './pages/admin/AdminBuilderPage';
import { ClientLoginPage } from './pages/client/ClientLoginPage';
import { ClientRegisterPage } from './pages/client/ClientRegisterPage';
import { ClientGuard } from './components/client/ClientGuard';
import { ClientLayout } from './components/client/ClientLayout';
import { ClientDashboardPage } from './pages/client/ClientDashboardPage';
import { ClientGuidePage } from './pages/client/ClientGuidePage';
import { ClientPagesManagerPage } from './pages/client/ClientPagesManagerPage';
import { ClientHeroSlidesPage } from './pages/client/ClientHeroSlidesPage';
import { ClientOfferingsPage } from './pages/client/ClientOfferingsPage';
import { ClientTestimonialsPage } from './pages/client/ClientTestimonialsPage';
import { ClientNavigationPage } from './pages/client/ClientNavigationPage';
import { ClientTemplatesPage } from './pages/client/ClientTemplatesPage';
import { ClientCategoryConfigPage } from './pages/client/ClientCategoryConfigPage';
import { ClientDesignSettingsPage } from './pages/client/ClientDesignSettingsPage';
import { ClientEnquiriesPage } from './pages/client/ClientEnquiriesPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <SiteDataProvider>
          <AuthProvider>
            <BrowserRouter>
              <ScrollToTop />
              <Routes>
                {/* Public VarAm WebTech Website */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/services" element={<ServicesPage />} />
                  <Route path="/services/:slug" element={<ServicesPage />} />
                  <Route path="/portfolio" element={<PortfolioPage />} />
                  <Route path="/process" element={<ProcessPage />} />
                  <Route path="/templates" element={<TemplateGalleryPage mode="public" />} />
                  <Route path="/contact" element={<ContactPage />} />
                </Route>

                {/* Client Self-Serve Signup & Login */}
                <Route path="/client/login" element={<ClientLoginPage />} />
                <Route path="/client/register" element={<ClientRegisterPage />} />

                {/* Protected Client / Business Owner Guided Website Builder */}
                <Route
                  path="/client"
                  element={
                    <ClientGuard>
                      <ClientLayout />
                    </ClientGuard>
                  }
                >
                  <Route index element={<ClientDashboardPage />} />
                  <Route path="guide" element={<ClientGuidePage />} />
                  <Route path="pages" element={<ClientPagesManagerPage />} />
                  <Route path="slides" element={<ClientHeroSlidesPage />} />
                  <Route path="offerings" element={<ClientOfferingsPage />} />
                  <Route path="testimonials" element={<ClientTestimonialsPage />} />
                  <Route path="navigation" element={<ClientNavigationPage />} />
                  <Route path="config" element={<ClientCategoryConfigPage />} />
                  <Route path="templates" element={<ClientTemplatesPage />} />
                  <Route path="settings" element={<ClientDesignSettingsPage />} />
                  <Route path="enquiries" element={<ClientEnquiriesPage />} />
                  {/* Backwards-compatible shortcuts */}
                  <Route path="studio" element={<ClientPagesManagerPage />} />
                  <Route path="publishing" element={<ClientDesignSettingsPage />} />
                </Route>

                {/* Public Published Customer Websites (/client/business-name) */}
                <Route path="/client/:slug" element={<PublishedClientSitePage />} />
                <Route path="/client/:slug/:pageSlug" element={<PublishedClientSitePage />} />

                {/* Separate Super Admin Login Portal */}
                <Route path="/admin/login" element={<AdminLoginPage />} />

                {/* Protected Super Admin Dashboard */}
                <Route
                  path="/admin"
                  element={
                    <AdminGuard>
                      <AdminLayout />
                    </AdminGuard>
                  }
                >
                  <Route index element={<AdminDashboardPage />} />
                  <Route path="builder" element={<AdminBuilderPage />} />
                  <Route path="enquiries" element={<AdminEnquiriesPage />} />
                  <Route path="cms" element={<AdminCmsPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                  <Route path="profile" element={<AdminProfilePage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        </SiteDataProvider>
      </ToastProvider>
    </MotionConfig>
  );
}

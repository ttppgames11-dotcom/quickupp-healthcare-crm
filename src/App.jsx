import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import HomePage from './pages/marketing/HomePage';
import { ServicesPage, ServiceDetailPage } from './pages/marketing/ServicesPages';
import { IndustriesPage, IndustryDetailPage } from './pages/marketing/IndustriesPages';
import { CaseStudiesPage, CaseStudyDetailPage } from './pages/marketing/CaseStudiesPages';
import { ResourcesPage, BlogDetailPage } from './pages/marketing/ResourcesPages';
import { FreeAuditPage, BookCallPage, ThankYouPage, ContactPage } from './pages/marketing/ConversionPages';
import ApproachPage from './pages/marketing/ApproachPage';
import AboutPage from './pages/marketing/AboutPage';
import { PrivacyPolicyPage, TermsPage, CookiePolicyPage } from './pages/marketing/LegalPages';
import CrmSignupPage from './pages/crm/CrmSignupPage';
import CrmLoginPage from './pages/crm/CrmLoginPage';
import CrmAppPage from './pages/crm/CrmAppPage';
import CrmPlatformPage from './pages/crm/CrmPlatformPage';
import CrmPortalPage from './pages/crm/CrmPortalPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Home */}
        <Route path="/" element={<HomePage />} />
        <Route path="/index.html" element={<HomePage />} />

        {/* Services */}
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/services.html" element={<ServicesPage />} />
        <Route path="/service-detail" element={<ServiceDetailPage />} />
        <Route path="/service-detail.html" element={<ServiceDetailPage />} />

        {/* Industries */}
        <Route path="/industries" element={<IndustriesPage />} />
        <Route path="/industries.html" element={<IndustriesPage />} />
        <Route path="/industries/:slug" element={<IndustryDetailPage />} />
        <Route path="/industry-detail" element={<IndustryDetailPage />} />
        <Route path="/industry-detail.html" element={<IndustryDetailPage />} />

        {/* Approach & About */}
        <Route path="/approach" element={<ApproachPage />} />
        <Route path="/approach.html" element={<ApproachPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/about.html" element={<AboutPage />} />

        {/* Case Studies */}
        <Route path="/case-studies" element={<CaseStudiesPage />} />
        <Route path="/case-studies.html" element={<CaseStudiesPage />} />
        <Route path="/case-studies/:slug" element={<CaseStudyDetailPage />} />
        <Route path="/case-study-detail" element={<CaseStudyDetailPage />} />
        <Route path="/case-study-detail.html" element={<CaseStudyDetailPage />} />

        {/* Resources & Blog */}
        <Route path="/resources" element={<ResourcesPage />} />
        <Route path="/resources.html" element={<ResourcesPage />} />
        <Route path="/blog-detail" element={<BlogDetailPage />} />
        <Route path="/blog-detail.html" element={<BlogDetailPage />} />

        {/* Conversion & Contact */}
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/contact.html" element={<ContactPage />} />
        <Route path="/free-audit" element={<FreeAuditPage />} />
        <Route path="/free-audit.html" element={<FreeAuditPage />} />
        <Route path="/book-call" element={<BookCallPage />} />
        <Route path="/book-call.html" element={<BookCallPage />} />
        <Route path="/thank-you" element={<ThankYouPage />} />
        <Route path="/thank-you.html" element={<ThankYouPage />} />

        {/* Legal */}
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/privacy-policy.html" element={<PrivacyPolicyPage />} />
        <Route path="/terms-and-conditions" element={<TermsPage />} />
        <Route path="/terms-and-conditions.html" element={<TermsPage />} />
        <Route path="/cookie-policy" element={<CookiePolicyPage />} />
        <Route path="/cookie-policy.html" element={<CookiePolicyPage />} />

        {/* Multi-Tenant CRM SaaS Platform */}
        <Route path="/crm-signup" element={<CrmSignupPage />} />
        <Route path="/crm-signup.html" element={<CrmSignupPage />} />
        <Route path="/crm-login" element={<CrmLoginPage />} />
        <Route path="/crm-login.html" element={<CrmLoginPage />} />
        <Route path="/crm-app" element={<CrmAppPage />} />
        <Route path="/crm-app.html" element={<CrmAppPage />} />
        <Route path="/crm-platform" element={<CrmPlatformPage />} />
        <Route path="/crm-platform.html" element={<CrmPlatformPage />} />
        <Route path="/crm-portal" element={<CrmPortalPage />} />
        <Route path="/crm-portal.html" element={<CrmPortalPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

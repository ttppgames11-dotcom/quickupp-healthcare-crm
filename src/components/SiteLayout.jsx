import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageEffects } from '../hooks/usePageEffects';

export default function SiteLayout({ activeNav = 'home', heroTransparent = false, children }) {
  const [openDropdown, setOpenDropdown] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [cookieOpen, setCookieOpen] = useState(false);
  const [analyticsConsent, setAnalyticsConsent] = useState(true);
  const [adsConsent, setAdsConsent] = useState(true);

  usePageEffects(activeNav);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      setShowTop(window.scrollY > 480);
    };
    const onDocClick = () => setOpenDropdown(null);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('click', onDocClick);
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('click', onDocClick);
    };
  }, []);

  const navCls = (key) => (activeNav === key ? 'is-active-nav' : '');

  const handleAuditClick = (e) => {
    if (activeNav === 'home') {
      const target = document.getElementById('lead-form');
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <>
      <header
        id="site-header"
        className={`site-header ${heroTransparent ? 'site-header--hero-mode' : ''} ${scrolled ? 'is-scrolled' : ''}`}
      >
        <div className="container header-inner">
          <Link to="/" className="brand-logo" aria-label="Quickupp Softech Home">
            <img
              src="/assets/img/quickupp-logo.jpg"
              alt="Quickupp Softech logo"
              className="brand-logo__mark"
              style={{ objectFit: 'cover', border: '1px solid rgba(56, 189, 248, 0.35)' }}
            />
            <span className="brand-logo__text">
              <span className="brand-logo__name">Quickupp Softech</span>
              <span className="brand-logo__tag">Your Healthcare Growth Partner</span>
            </span>
          </Link>

          <nav aria-label="Main navigation">
            <ul className="nav-links">
              <li><Link to="/" className={navCls('home')}>Home</Link></li>

              <li className={`nav-item-dropdown ${openDropdown === 'services' ? 'is-open' : ''}`}>
                <button
                  type="button"
                  className={`nav-dropdown-trigger ${navCls('services')}`}
                  aria-expanded={openDropdown === 'services'}
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenDropdown(openDropdown === 'services' ? null : 'services');
                  }}
                >
                  Services
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
                <div className="nav-dropdown-menu" role="menu">
                  <Link to="/service-detail?service=google-ads" className="nav-dropdown-link" role="menuitem">
                    <span className="nav-dropdown-link__title">Google Ads &amp; Performance</span>
                    <span className="nav-dropdown-link__sub">High-intent patient &amp; treatment campaigns</span>
                  </Link>
                  <Link to="/service-detail?service=seo-ai-search" className="nav-dropdown-link" role="menuitem">
                    <span className="nav-dropdown-link__title">SEO &amp; AI Search Optimization</span>
                    <span className="nav-dropdown-link__sub">Rank on Google &amp; AI search answers</span>
                  </Link>
                  <Link to="/service-detail?service=social-media" className="nav-dropdown-link" role="menuitem">
                    <span className="nav-dropdown-link__title">Social Media Management</span>
                    <span className="nav-dropdown-link__sub">Doctor-led reels &amp; trust content</span>
                  </Link>
                  <Link to="/service-detail?service=website-development" className="nav-dropdown-link" role="menuitem">
                    <span className="nav-dropdown-link__title">Websites &amp; Landing Pages</span>
                    <span className="nav-dropdown-link__sub">Conversion architecture for healthcare</span>
                  </Link>
                  <Link to="/service-detail?service=crm-tracking" className="nav-dropdown-link" role="menuitem">
                    <span className="nav-dropdown-link__title">CRM &amp; Enquiry Tracking</span>
                    <span className="nav-dropdown-link__sub">Track leads, follow-ups &amp; appointments</span>
                  </Link>
                  <Link to="/service-detail?service=doctor-branding" className="nav-dropdown-link" role="menuitem">
                    <span className="nav-dropdown-link__title">Doctor Personal Branding</span>
                    <span className="nav-dropdown-link__sub">Digital authority &amp; reputation</span>
                  </Link>
                  <Link to="/services" className="nav-dropdown-all">View All 6 Healthcare Services &rarr;</Link>
                </div>
              </li>

              <li className={`nav-item-dropdown ${openDropdown === 'industries' ? 'is-open' : ''}`}>
                <button
                  type="button"
                  className={`nav-dropdown-trigger ${navCls('industries')}`}
                  aria-expanded={openDropdown === 'industries'}
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenDropdown(openDropdown === 'industries' ? null : 'industries');
                  }}
                >
                  Industries
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
                <div className="nav-dropdown-menu" role="menu">
                  <Link to="/industries/multi-speciality-hospitals" className="nav-dropdown-link" role="menuitem">
                    <span className="nav-dropdown-link__title">Multi-speciality Hospitals</span>
                    <span className="nav-dropdown-link__sub">Department visibility &amp; enquiries</span>
                  </Link>
                  <Link to="/industries/dental-clinics" className="nav-dropdown-link" role="menuitem">
                    <span className="nav-dropdown-link__title">Dental Clinics</span>
                    <span className="nav-dropdown-link__sub">Implants, smile design &amp; local SEO</span>
                  </Link>
                  <Link to="/industries/dermatology-clinics" className="nav-dropdown-link" role="menuitem">
                    <span className="nav-dropdown-link__title">Dermatology Clinics</span>
                    <span className="nav-dropdown-link__sub">Skin, hair &amp; doctor branding</span>
                  </Link>
                  <Link to="/industries/ivf-fertility" className="nav-dropdown-link" role="menuitem">
                    <span className="nav-dropdown-link__title">IVF &amp; Fertility Centres</span>
                    <span className="nav-dropdown-link__sub">Trust-driven consultation journeys</span>
                  </Link>
                  <Link to="/industries/eye-hospitals" className="nav-dropdown-link" role="menuitem">
                    <span className="nav-dropdown-link__title">Eye Hospitals</span>
                    <span className="nav-dropdown-link__sub">Cataract, LASIK &amp; local discovery</span>
                  </Link>
                  <Link to="/industries/diagnostic-centres" className="nav-dropdown-link" role="menuitem">
                    <span className="nav-dropdown-link__title">Diagnostic Centres</span>
                    <span className="nav-dropdown-link__sub">Tests, imaging &amp; health packages</span>
                  </Link>
                  <Link to="/industries/orthopaedic-clinics" className="nav-dropdown-link" role="menuitem">
                    <span className="nav-dropdown-link__title">Orthopaedic Clinics</span>
                    <span className="nav-dropdown-link__sub">Spine, joint &amp; sports injury care</span>
                  </Link>
                  <Link to="/industries" className="nav-dropdown-all">Explore All Healthcare Industries &rarr;</Link>
                </div>
              </li>

              <li><Link to="/approach" className={navCls('approach')}>Our Approach</Link></li>
              <li><Link to="/about" className={navCls('about')}>About Us</Link></li>
              <li><Link to="/case-studies" className={navCls('case-studies')}>Case Studies</Link></li>
              <li><Link to="/resources" className={navCls('resources')}>Resources</Link></li>
            </ul>
          </nav>

          <div className="header-actions">
            <Link to="/crm-login" className={`header-crm-btn header-crm-btn--ghost ${navCls('crm')}`}>CRM Login</Link>
            <Link to="/crm-signup" className="header-crm-btn header-crm-btn--teal">Sign Up</Link>
            <Link to="/contact" className={`header-nav-contact ${navCls('contact')}`}>Contact</Link>
            <Link
              to={activeNav === 'home' ? '/#lead-form' : '/free-audit'}
              className="btn btn--primary btn--sm"
              onClick={handleAuditClick}
            >
              Get a Free Audit
            </Link>
            <button
              type="button"
              id="mobile-menu-toggle"
              className="mobile-menu-toggle"
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen((v) => !v)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                {drawerOpen ? (
                  <>
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </>
                ) : (
                  <>
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="3" y1="18" x2="21" y2="18" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>
      </header>

      <div id="mobile-drawer" className={`mobile-drawer ${drawerOpen ? 'is-open' : ''}`} aria-hidden={!drawerOpen} onClick={() => setDrawerOpen(false)}>
        <div className="mobile-drawer__panel" onClick={(e) => e.stopPropagation()}>
          <Link to="/" className="mobile-drawer__link" onClick={() => setDrawerOpen(false)}>Home</Link>
          <Link to="/services" className="mobile-drawer__link" onClick={() => setDrawerOpen(false)}>Services</Link>
          <Link to="/industries" className="mobile-drawer__link" onClick={() => setDrawerOpen(false)}>Industries</Link>
          <Link to="/approach" className="mobile-drawer__link" onClick={() => setDrawerOpen(false)}>Our Approach</Link>
          <Link to="/about" className="mobile-drawer__link" onClick={() => setDrawerOpen(false)}>About Us</Link>
          <Link to="/case-studies" className="mobile-drawer__link" onClick={() => setDrawerOpen(false)}>Case Studies</Link>
          <Link to="/resources" className="mobile-drawer__link" onClick={() => setDrawerOpen(false)}>Resources</Link>
          <Link to="/contact" className="mobile-drawer__link" onClick={() => setDrawerOpen(false)}>Contact Us</Link>
          <Link to="/crm-login" className="mobile-drawer__link" onClick={() => setDrawerOpen(false)}>CRM Workspace Login</Link>
          <Link to="/crm-signup" className="mobile-drawer__link" onClick={() => setDrawerOpen(false)}>CRM Sign Up (Free Trial)</Link>
          <div className="mobile-drawer__footer">
            <Link to="/crm-login" className="btn btn--teal btn--block" onClick={() => setDrawerOpen(false)}>CRM Login</Link>
            <Link to="/crm-signup" className="btn btn--secondary btn--block" onClick={() => setDrawerOpen(false)}>Start 14-Day CRM Trial</Link>
            <Link to="/free-audit" className="btn btn--primary btn--block" onClick={() => setDrawerOpen(false)}>Get Your Free Healthcare Growth Audit</Link>
            <Link to="/book-call" className="btn btn--secondary btn--block" onClick={() => setDrawerOpen(false)}>Book a Strategy Call</Link>
          </div>
        </div>
      </div>

      {children}

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <Link to="/" className="brand-logo" aria-label="Quickupp Softech Home" style={{ marginBottom: 14 }}>
                <img
                  src="/assets/img/quickupp-logo.jpg"
                  alt="Quickupp Softech logo"
                  className="brand-logo__mark"
                  style={{ objectFit: 'cover', border: '1px solid rgba(56, 189, 248, 0.35)' }}
                />
                <span className="footer-brand-name">Quickupp Softech Pvt. Ltd.</span>
              </Link>
              <p className="footer-desc">
                Healthcare Digital Growth Partner helping hospitals, clinics, and doctors attract qualified patient enquiries through strategy, technology, and transparent enquiry tracking.
              </p>
            </div>

            <div>
              <div className="footer-heading">Quick Links</div>
              <ul className="footer-list">
                <li><Link to="/">Home</Link></li>
                <li><Link to="/about">About Us</Link></li>
                <li><Link to="/services">Services</Link></li>
                <li><Link to="/industries">Industries</Link></li>
                <li><Link to="/case-studies">Case Studies</Link></li>
                <li><Link to="/resources">Resources</Link></li>
              </ul>
            </div>

            <div>
              <div className="footer-heading">Our Services</div>
              <ul className="footer-list">
                <li><Link to="/service-detail?service=google-ads">Google Ads</Link></li>
                <li><Link to="/service-detail?service=seo-ai-search">SEO &amp; AI Search</Link></li>
                <li><Link to="/service-detail?service=social-media">Social Media</Link></li>
                <li><Link to="/service-detail?service=website-development">Websites</Link></li>
                <li><Link to="/service-detail?service=crm-tracking">CRM Tracking</Link></li>
                <li><Link to="/service-detail?service=doctor-branding">Doctor Branding</Link></li>
              </ul>
            </div>

            <div>
              <div className="footer-heading">Contact</div>
              <div className="footer-contact-item">
                <a href="tel:+919975683395">+91 9975683395</a>
              </div>
              <div className="footer-contact-item">
                <a href="mailto:info@quickuppsoftech.com">info@quickuppsoftech.com</a>
              </div>
              <div className="footer-contact-item">
                <span>Office 411, Suratwala Mark Plazzo, Hinjewadi, Phase 1, Pune, 4110587</span>
              </div>
            </div>

            <div>
              <div className="footer-heading">Legal</div>
              <ul className="footer-list">
                <li><Link to="/privacy-policy">Privacy Policy</Link></li>
                <li><Link to="/terms-and-conditions">Terms &amp; Conditions</Link></li>
                <li><Link to="/cookie-policy">Cookie Policy</Link></li>
                <li>
                  <button type="button" className="footer-link-btn" onClick={() => setCookieOpen(true)}>
                    Cookie Settings
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <div className="footer-heading">Social</div>
              <div className="social-links-col">
                <a href="https://www.linkedin.com" target="_blank" rel="noopener noreferrer" className="social-pill">LinkedIn</a>
                <a href="https://www.instagram.com" target="_blank" rel="noopener noreferrer" className="social-pill">Instagram</a>
                <a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer" className="social-pill">Facebook</a>
                <a href="https://www.youtube.com" target="_blank" rel="noopener noreferrer" className="social-pill">YouTube</a>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <span>&copy; 2026 Quickupp Softech Pvt. Ltd. All rights reserved.</span>
            <div className="footer-bottom-links">
              <Link to="/crm-login">CRM Login</Link>
              <Link to="/crm-signup">CRM SaaS Trial</Link>
              <Link to="/free-audit">Free Growth Audit</Link>
              <Link to="/book-call">Book a Strategy Call</Link>
              <Link to="/contact">Contact Us</Link>
            </div>
          </div>
        </div>
      </footer>

      <div id="floating-quick-actions" className="floating-quick-actions">
        <a
          href="https://wa.me/919975683395?text=Hi%20Quickupp%20Softech%2C%20we%20would%20like%20to%20discuss%20a%20healthcare%20digital%20growth%20audit."
          target="_blank"
          rel="noopener noreferrer"
          className="quick-fab quick-fab--whatsapp"
          aria-label="Chat on WhatsApp with Quickupp Softech"
        >
          <span className="quick-fab__label">WhatsApp</span>
        </a>
        {showTop && (
          <button
            type="button"
            className="quick-fab quick-fab--top"
            aria-label="Back to top"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            &uarr;
          </button>
        )}
      </div>

      {cookieOpen && (
        <div className="guide-modal-backdrop is-open" role="dialog" aria-modal="true" aria-label="Cookie Preferences">
          <div className="guide-modal" style={{ maxWidth: 480 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Cookie Consent Preferences</h2>
              <button type="button" onClick={() => setCookieOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.4rem', cursor: 'pointer' }}>&times;</button>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--ink-600)', marginBottom: 14 }}>
              Manage analytics and conversion measurement cookies. Essential security session cookies remain enabled.
            </p>
            <label className="consent-check-row" style={{ marginBottom: 8 }}>
              <input type="checkbox" checked disabled />
              <span>Strictly Necessary Cookies (Always Active)</span>
            </label>
            <label className="consent-check-row" style={{ marginBottom: 8 }}>
              <input type="checkbox" checked={analyticsConsent} onChange={(e) => setAnalyticsConsent(e.target.checked)} />
              <span>Analytics &amp; Performance (GA4 / Tag Manager)</span>
            </label>
            <label className="consent-check-row" style={{ marginBottom: 16 }}>
              <input type="checkbox" checked={adsConsent} onChange={(e) => setAdsConsent(e.target.checked)} />
              <span>Advertising Conversion Tracking (Google Ads / Meta Pixel)</span>
            </label>
            <button type="button" className="btn btn--primary btn--block" onClick={() => setCookieOpen(false)}>
              Save Cookie Preferences
            </button>
          </div>
        </div>
      )}
    </>
  );
}

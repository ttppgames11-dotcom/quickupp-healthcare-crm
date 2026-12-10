import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SiteLayout from '../../components/SiteLayout';
import { QUICKUPP_DATA } from '../../data/siteData';

export function ServicesPage() {
  return (
    <SiteLayout activeNav="services">
      <main>
        <section className="page-hero">
          <div className="container">
            <span className="section-eyebrow section-eyebrow--dark">OUR SERVICES</span>
            <h1 className="section-heading section-heading--white">Complete Digital Growth Solutions for Healthcare Businesses.</h1>
            <p className="section-subtitle section-subtitle--light" style={{ maxWidth: 680 }}>
              From patient acquisition to enquiry management, we combine healthcare marketing, conversion websites, and CRM tracking to help hospitals and clinics grow sustainably.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 22 }}>
              <a href="#all-services" className="btn btn--teal">Explore Our Services</a>
              <Link to="/free-audit" className="btn btn--ghost-light">Get a Free Healthcare Growth Audit</Link>
            </div>
          </div>
        </section>

        <section id="all-services" className="section">
          <div className="container">
            <div className="solutions-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))' }}>
              {QUICKUPP_DATA.services.map((s) => (
                <article key={s.id} className="form-card" data-tilt style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 0, overflow: 'hidden' }}>
                  <div>
                    {s.image && (
                      <img src={s.image} alt={s.title} style={{ width: '100%', height: 185, objectFit: 'cover', display: 'block' }} />
                    )}
                    <div style={{ padding: '20px 22px 0' }}>
                      <span className="tag-pill" style={{ marginBottom: 10 }}>Service {s.number}</span>
                      <h2 style={{ fontSize: '1.3rem', marginBottom: 10 }}>{s.title}</h2>
                      <p style={{ color: 'var(--ink-600)', fontSize: '0.92rem', marginBottom: 14 }}>{s.tagline}</p>
                      <ul className="audit-checklist" style={{ marginBottom: 18 }}>
                        {(s.overviewCapabilities || []).map((c) => <li key={c}>{c}</li>)}
                      </ul>
                    </div>
                  </div>
                  <div style={{ padding: '0 22px 22px' }}>
                    <Link to={`/service-detail?service=${s.id}`} className="btn btn--primary btn--sm">
                      {s.exploreBtnText || 'Explore Service'} &rarr;
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </SiteLayout>
  );
}

export function ServiceDetailPage() {
  const [params] = useSearchParams();
  const id = params.get('service') || 'google-ads';
  const svc = QUICKUPP_DATA.services.find((s) => s.id === id) || QUICKUPP_DATA.services[0];
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <SiteLayout activeNav="services">
      <main>
        <section className="page-hero">
          <div className="container">
            <Link to="/services" style={{ color: '#5EEAD4', fontSize: '0.86rem', fontWeight: 600 }}>&larr; Back to All Services</Link>
            <div style={{ marginTop: 14 }}>
              <span className="section-eyebrow section-eyebrow--dark">{svc.heroLabel}</span>
              <h1 className="section-heading section-heading--white">{svc.heroHeadline}</h1>
              <p className="section-subtitle section-subtitle--light" style={{ maxWidth: 680 }}>{svc.heroDesc}</p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 22 }}>
                <Link to="/free-audit" className="btn btn--teal">{svc.ctaText}</Link>
                <Link to="/book-call" className="btn btn--ghost-light">Schedule a Strategy Call</Link>
              </div>
              {svc.image && (
                <div style={{ marginTop: 24, maxWidth: 680 }}>
                  <img src={svc.image} alt={svc.title} style={{ width: '100%', maxHeight: 300, objectFit: 'cover', borderRadius: 16, border: '1px solid rgba(56,189,248,0.28)' }} />
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container service-block__grid">
            <div className="form-card">
              <h2 style={{ fontSize: '1.25rem', marginBottom: 12 }}>Problems This Service Solves</h2>
              <ul className="audit-checklist">
                {(svc.problems || []).map((p) => <li key={p}>{p}</li>)}
              </ul>
            </div>
            <div className="form-card">
              <h2 style={{ fontSize: '1.25rem', marginBottom: 12 }}>What Quickupp Provides</h2>
              <ul className="audit-checklist">
                {(svc.offerTable || []).map((o) => (
                  <li key={o.name}><span><strong>{o.name}:</strong> {o.desc}</span></li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="section section--clinical">
          <div className="container" style={{ maxWidth: 960 }}>
            <h2 className="section-heading" style={{ textAlign: 'center', marginBottom: 24 }}>How It Works</h2>
            <div className="approach-grid">
              {(svc.steps || []).map((st, idx) => (
                <article key={st.title} className="approach-card">
                  <div className="approach-card__num">0{idx + 1}</div>
                  <h3 className="approach-card__title">{st.title}</h3>
                  <p className="approach-card__desc">{st.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {svc.faqs?.length > 0 && (
          <section className="section">
            <div className="container" style={{ maxWidth: 820 }}>
              <h2 className="section-heading" style={{ textAlign: 'center', marginBottom: 22 }}>Service FAQs</h2>
              <div className="faq-list">
                {svc.faqs.map((f, i) => (
                  <div key={f.q} className={`faq-item ${openFaq === i ? 'is-open' : ''}`}>
                    <button type="button" className="faq-question" aria-expanded={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
                      <span>{f.q}</span>
                      <span className="faq-icon">+</span>
                    </button>
                    <div className="faq-answer"><p>{f.a}</p></div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
    </SiteLayout>
  );
}

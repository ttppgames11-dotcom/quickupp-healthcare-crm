import React, { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import SiteLayout from '../../components/SiteLayout';
import { QUICKUPP_DATA } from '../../data/siteData';

export function IndustriesPage() {
  const [selectedId, setSelectedId] = useState(QUICKUPP_DATA.industries[0]?.id);
  const current = QUICKUPP_DATA.industries.find((i) => i.id === selectedId) || QUICKUPP_DATA.industries[0];

  return (
    <SiteLayout activeNav="industries">
      <main>
        <section className="page-hero">
          <div className="container">
            <span className="section-eyebrow section-eyebrow--dark">INDUSTRIES WE SERVE</span>
            <h1 className="section-heading section-heading--white">Every Healthcare Business Has a Different Growth Journey.</h1>
            <p className="section-subtitle section-subtitle--light" style={{ maxWidth: 680 }}>
              From multi-speciality hospitals to dental, dermatology, IVF, eye care, diagnostic, and orthopaedic clinics, we tailor growth strategies around your speciality.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 22 }}>
              <a href="#industry-cards" className="btn btn--teal">Explore Healthcare Solutions</a>
              <Link to="/free-audit" className="btn btn--ghost-light">Get Your Free Growth Audit</Link>
            </div>
          </div>
        </section>

        <section id="industry-cards" className="section">
          <div className="container">
            <div className="solutions-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
              {QUICKUPP_DATA.industries.map((ind) => (
                <article key={ind.id} className="form-card" style={{ padding: 0, overflow: 'hidden' }}>
                  <img src={ind.image} alt={ind.title} style={{ width: '100%', height: 190, objectFit: 'cover' }} />
                  <div style={{ padding: 20 }}>
                    <span className="tag-pill" style={{ marginBottom: 8 }}>{ind.number}. {ind.shortName}</span>
                    <h2 style={{ fontSize: '1.2rem', marginBottom: 8 }}>{ind.title}</h2>
                    <p style={{ fontSize: '0.9rem', color: 'var(--ink-600)', marginBottom: 14 }}>{ind.summary}</p>
                    <Link to={ind.pagePath} className="btn btn--primary btn--sm">Explore Solutions &rarr;</Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section section--clinical">
          <div className="container">
            <h2 className="section-heading" style={{ textAlign: 'center', marginBottom: 18 }}>Interactive Speciality Challenge Breakdown</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 24 }}>
              {QUICKUPP_DATA.industries.map((ind) => (
                <button key={ind.id} type="button" className={`btn btn--sm ${ind.id === selectedId ? 'btn--primary' : 'btn--secondary'}`} onClick={() => setSelectedId(ind.id)}>
                  {ind.title}
                </button>
              ))}
            </div>
            <div className="form-card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24, alignItems: 'center' }}>
              <img src={current.image} alt={current.title} style={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 14 }} />
              <div>
                <h3 style={{ fontSize: '1.3rem', marginBottom: 10 }}>{current.title}</h3>
                <ul className="audit-checklist" style={{ marginBottom: 16 }}>
                  {(current.challenges || []).map((c) => <li key={c}>{c}</li>)}
                </ul>
                <Link to={current.pagePath} className="btn btn--teal btn--sm">View {current.title} Strategy &rarr;</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </SiteLayout>
  );
}

export function IndustryDetailPage() {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const key = (slug || params.get('industry') || 'multi-speciality-hospitals').replace(/\.html$/, '');
  const ind = QUICKUPP_DATA.industries.find((i) => i.id === key || i.pagePath.includes(key)) || QUICKUPP_DATA.industries[0];

  return (
    <SiteLayout activeNav="industries">
      <main>
        <section className="page-hero">
          <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 28, alignItems: 'center' }}>
            <div>
              <Link to="/industries" style={{ color: '#5EEAD4', fontSize: '0.86rem', fontWeight: 600 }}>&larr; All Healthcare Industries</Link>
              <div style={{ marginTop: 12 }}>
                <span className="section-eyebrow section-eyebrow--dark">{ind.heroLabel}</span>
                <h1 className="section-heading section-heading--white">{ind.heroHeadline}</h1>
                <p className="section-subtitle section-subtitle--light">{ind.heroDesc}</p>
                <div style={{ display: 'flex', gap: 12, marginTop: 20, flexWrap: 'wrap' }}>
                  <Link to="/free-audit" className="btn btn--teal">Request {ind.shortName} Growth Audit</Link>
                  <Link to="/book-call" className="btn btn--ghost-light">Book Strategy Call</Link>
                </div>
              </div>
            </div>
            <img src={ind.image} alt={ind.title} style={{ width: '100%', borderRadius: 16, maxHeight: 300, objectFit: 'cover' }} />
          </div>
        </section>

        <section className="section">
          <div className="container service-block__grid">
            <div className="form-card">
              <h2 style={{ fontSize: '1.25rem', marginBottom: 12 }}>Speciality Challenges We Address</h2>
              <ul className="audit-checklist">
                {(ind.challenges || []).map((c) => <li key={c}>{c}</li>)}
              </ul>
            </div>
            <div className="form-card">
              <h2 style={{ fontSize: '1.25rem', marginBottom: 12 }}>Recommended Solutions</h2>
              <ul className="audit-checklist">
                {(ind.solutions || []).map((s) => <li key={s}>{s}</li>)}
              </ul>
            </div>
          </div>
        </section>
      </main>
    </SiteLayout>
  );
}

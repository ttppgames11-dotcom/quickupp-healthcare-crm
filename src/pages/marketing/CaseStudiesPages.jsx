import React, { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import SiteLayout from '../../components/SiteLayout';
import { QUICKUPP_DATA } from '../../data/siteData';

export function CaseStudiesPage() {
  const [cat, setCat] = useState('All');
  const cats = ['All', 'Hospital Marketing', 'Dental Marketing', 'IVF & Fertility'];
  const items = cat === 'All' ? QUICKUPP_DATA.caseStudies : QUICKUPP_DATA.caseStudies.filter((c) => c.categoryBadge === cat);

  return (
    <SiteLayout activeNav="case-studies">
      <main>
        <section className="page-hero">
          <div className="container">
            <span className="section-eyebrow section-eyebrow--dark">OUR WORK &amp; GROWTH BLUEPRINTS</span>
            <h1 className="section-heading section-heading--white">Real Healthcare Challenges. Strategic Digital Solutions.</h1>
            <p className="section-subtitle section-subtitle--light" style={{ maxWidth: 680 }}>
              Illustrative case study blueprints demonstrating how search visibility, paid campaigns, landing pages, and CRM tracking solve healthcare growth bottlenecks.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 24 }}>
              {cats.map((c) => (
                <button key={c} type="button" className={`btn btn--sm ${cat === c ? 'btn--primary' : 'btn--secondary'}`} onClick={() => setCat(c)}>
                  {c}
                </button>
              ))}
            </div>

            <div className="solutions-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))' }}>
              {items.map((cs) => (
                <article key={cs.id} className="form-card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <img src={cs.image} alt={cs.title} style={{ width: '100%', height: 200, objectFit: 'cover' }} />
                    <div style={{ padding: 20 }}>
                      <span className="tag-pill" style={{ marginBottom: 8 }}>{cs.categoryBadge}</span>
                      <h2 style={{ fontSize: '1.22rem', marginBottom: 8 }}>{cs.title}</h2>
                      <p style={{ fontSize: '0.88rem', color: 'var(--ink-600)', marginBottom: 10 }}><strong>Challenge:</strong> {cs.shortChallenge}</p>
                      <p style={{ fontSize: '0.86rem', color: 'var(--ink-500)' }}><strong>Solutions:</strong> {cs.solutionsSummary}</p>
                    </div>
                  </div>
                  <div style={{ padding: '0 20px 20px' }}>
                    <Link to={cs.pagePath} className="btn btn--primary btn--sm">View Case Study &rarr;</Link>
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

export function CaseStudyDetailPage() {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const key = (slug || params.get('case') || 'hospital-visibility-study').replace(/\.html$/, '');
  const cs = QUICKUPP_DATA.caseStudies.find((c) => c.id === key || c.pagePath.includes(key)) || QUICKUPP_DATA.caseStudies[0];

  return (
    <SiteLayout activeNav="case-studies">
      <main>
        <section className="page-hero">
          <div className="container">
            <Link to="/case-studies" style={{ color: '#5EEAD4', fontSize: '0.86rem', fontWeight: 600 }}>&larr; Back to Case Studies</Link>
            <div style={{ marginTop: 12 }}>
              <span className="section-eyebrow section-eyebrow--dark">{cs.categoryBadge}</span>
              <h1 className="section-heading section-heading--white">{cs.title}</h1>
              <p className="section-subtitle section-subtitle--light">{cs.aboutClient}</p>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container service-block__grid">
            <div className="form-card">
              <h2 style={{ fontSize: '1.25rem', marginBottom: 12 }}>Challenges Addressed</h2>
              <ul className="audit-checklist">
                {(cs.challenges || []).map((c) => <li key={c}>{c}</li>)}
              </ul>
            </div>
            <div className="form-card">
              <h2 style={{ fontSize: '1.25rem', marginBottom: 12 }}>Services Delivered</h2>
              <ul className="audit-checklist">
                {(cs.servicesProvided || []).map((s) => <li key={s}>{s}</li>)}
              </ul>
            </div>
          </div>
        </section>

        <section className="section section--clinical">
          <div className="container" style={{ maxWidth: 940 }}>
            <h2 className="section-heading" style={{ textAlign: 'center', marginBottom: 20 }}>Strategy Execution Matrix</h2>
            <div className="crm-panel">
              <table className="crm-table">
                <thead><tr><th>Area</th><th>Execution Plan</th></tr></thead>
                <tbody>
                  {(cs.strategyRows || []).map((r) => (
                    <tr key={r.area}><td><strong>{r.area}</strong></td><td style={{ whiteSpace: 'normal' }}>{r.explain}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ textAlign: 'center', marginTop: 22 }}>
              <Link to="/free-audit" className="btn btn--primary btn--lg">Request Similar Growth Plan &rarr;</Link>
            </div>
          </div>
        </section>
      </main>
    </SiteLayout>
  );
}

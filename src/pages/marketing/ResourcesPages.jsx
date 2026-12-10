import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SiteLayout from '../../components/SiteLayout';
import { QUICKUPP_DATA } from '../../data/siteData';

const GLOSSARY = [
  ['SEO', 'Improving organic hospital & clinic visibility in Google search results and map packs.'],
  ['PPC', 'Pay-per-click paid advertising campaigns targeting active treatment searches.'],
  ['CPC / CPL', 'Cost Per Click and Cost Per Lead / Enquiry across advertising channels.'],
  ['Conversion Rate', 'Percentage of website visitors completing an enquiry form or appointment call.'],
  ['Local SEO', 'Optimizing Google Business Profiles and location keywords for nearby patients.'],
  ['AEO / GEO', 'Answer Engine & Generative Engine Optimization for emerging AI search citations.'],
  ['CRM', 'Customer Relationship Management tracking leads, staff follow-ups, and OPD outcomes.'],
];

export function ResourcesPage() {
  const [cat, setCat] = useState('All');
  const [glossQuery, setGlossQuery] = useState('');
  const categories = ['All', ...Array.from(new Set(QUICKUPP_DATA.articles.map((a) => a.category)))];
  const filteredArticles = cat === 'All' ? QUICKUPP_DATA.articles : QUICKUPP_DATA.articles.filter((a) => a.category === cat);
  const filteredGloss = GLOSSARY.filter(([t, d]) => `${t} ${d}`.toLowerCase().includes(glossQuery.toLowerCase()));

  return (
    <SiteLayout activeNav="resources">
      <main>
        <section className="page-hero">
          <div className="container">
            <span className="section-eyebrow section-eyebrow--dark">HEALTHCARE GROWTH RESOURCES</span>
            <h1 className="section-heading section-heading--white">Knowledge That Helps Your Healthcare Business Grow.</h1>
            <p className="section-subtitle section-subtitle--light" style={{ maxWidth: 680 }}>
              Explore practical insights, guides, and ideas on healthcare digital marketing, Google Ads, SEO, website UX, and CRM patient enquiry tracking.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 24 }}>
              {categories.map((c) => (
                <button key={c} type="button" className={`btn btn--sm ${cat === c ? 'btn--primary' : 'btn--secondary'}`} onClick={() => setCat(c)}>
                  {c}
                </button>
              ))}
            </div>

            <div className="solutions-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
              {filteredArticles.map((a) => (
                <article key={a.id} className="form-card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <img src={a.image} alt={a.title} style={{ width: '100%', height: 185, objectFit: 'cover' }} />
                    <div style={{ padding: 20 }}>
                      <span className="tag-pill" style={{ marginBottom: 8 }}>{a.category} &bull; {a.readTime}</span>
                      <h2 style={{ fontSize: '1.15rem', marginBottom: 8 }}>{a.title}</h2>
                      <p style={{ fontSize: '0.88rem', color: 'var(--ink-600)' }}>{a.summary}</p>
                    </div>
                  </div>
                  <div style={{ padding: '0 20px 20px' }}>
                    <Link to={`/blog-detail?article=${a.id}`} className="btn btn--secondary btn--sm">Read Guide &rarr;</Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section section--clinical">
          <div className="container" style={{ maxWidth: 860 }}>
            <h2 className="section-heading" style={{ textAlign: 'center', marginBottom: 16 }}>Healthcare Digital Growth Glossary</h2>
            <input type="search" className="form-input" placeholder="Search SEO, PPC, CRM, AEO..." value={glossQuery} onChange={(e) => setGlossQuery(e.target.value)} style={{ marginBottom: 18 }} />
            <div className="crm-panel">
              <table className="crm-table">
                <thead><tr><th>Term</th><th>Plain-English Definition</th></tr></thead>
                <tbody>
                  {filteredGloss.map(([t, d]) => (
                    <tr key={t}><td><strong>{t}</strong></td><td style={{ whiteSpace: 'normal' }}>{d}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
    </SiteLayout>
  );
}

export function BlogDetailPage() {
  const [params] = useSearchParams();
  const id = params.get('article') || QUICKUPP_DATA.articles[0]?.id;
  const post = QUICKUPP_DATA.articles.find((a) => a.id === id) || QUICKUPP_DATA.articles[0];

  return (
    <SiteLayout activeNav="resources">
      <main>
        <section className="page-hero">
          <div className="container" style={{ maxWidth: 820 }}>
            <Link to="/resources" style={{ color: '#5EEAD4', fontSize: '0.86rem', fontWeight: 600 }}>&larr; All Healthcare Guides</Link>
            <div style={{ marginTop: 12 }}>
              <span className="section-eyebrow section-eyebrow--dark">{post.category} &bull; {post.readTime}</span>
              <h1 className="section-heading section-heading--white">{post.title}</h1>
              <p className="section-subtitle section-subtitle--light">{post.summary}</p>
            </div>
          </div>
        </section>
        <section className="section">
          <div className="container" style={{ maxWidth: 820 }}>
            <img src={post.image} alt={post.title} style={{ width: '100%', maxHeight: 380, objectFit: 'cover', borderRadius: 16, marginBottom: 24 }} />
            {(post.sections || []).map((sec) => (
              <div key={sec.heading} style={{ marginBottom: 22 }}>
                <h2 style={{ fontSize: '1.3rem', marginBottom: 8 }}>{sec.heading}</h2>
                <p style={{ color: 'var(--ink-700)', lineHeight: 1.7 }}>{sec.body}</p>
              </div>
            ))}
            <div className="form-card" style={{ marginTop: 28, textAlign: 'center' }}>
              <h3 style={{ marginBottom: 8 }}>Want Help Implementing This for Your Clinic?</h3>
              <Link to="/free-audit" className="btn btn--primary">Get a Free Healthcare Growth Audit</Link>
            </div>
          </div>
        </section>
      </main>
    </SiteLayout>
  );
}

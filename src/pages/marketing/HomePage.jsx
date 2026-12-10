import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SiteLayout from '../../components/SiteLayout';
import HeroWalkthrough from '../../components/HeroWalkthrough';
import GrowthCalculator from '../../components/GrowthCalculator';
import LeadAuditForm from '../../components/LeadAuditForm';
import { QUICKUPP_DATA } from '../../data/siteData';
import { initWebGLTour } from '../../utils/webglTour';
import { initWalkthrough } from '../../utils/walkthrough';

const HOME_FAQS = [
  { q: '1. Do you specialize in healthcare digital marketing?', a: 'Yes. We have over 5 years of healthcare marketing experience and have worked with 100+ hospitals and clinics.' },
  { q: '2. Can you generate patient enquiries through Google Ads?', a: 'We create targeted Google Ads campaigns to help hospitals and clinics reach people searching for relevant treatments and specialities.' },
  { q: '3. Do you work with individual speciality clinics?', a: 'Yes. We work with dental, dermatology, IVF, eye, orthopaedic and other speciality clinics, along with multi-speciality hospitals.' },
  { q: '4. Do you provide website and landing page development?', a: 'Yes. We develop healthcare websites and campaign landing pages designed to improve the patient enquiry journey.' },
  { q: '5. Can you track how many enquiries convert into appointments?', a: 'Yes. We offer customised enquiry tracking and CRM solutions to help hospitals monitor leads, follow-ups and appointment status.' },
  { q: '6. Do you guarantee patient footfall?', a: "We focus on building measurable digital marketing strategies and improving enquiry generation. Actual patient appointments depend on several factors, including demand, location, service offering and the hospital's follow-up process." },
];

export default function HomePage() {
  const [selectedIndustry, setSelectedIndustry] = useState(QUICKUPP_DATA.industries[0]);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  useEffect(() => {
    const cleanWebGL = initWebGLTour();
    const cleanWT = initWalkthrough();
    return () => {
      cleanWT?.();
      cleanWebGL?.();
    };
  }, []);

  return (
    <SiteLayout activeNav="home" heroTransparent>
      <div id="scroll-progress-bar" className="scroll-progress-bar" aria-hidden="true" />
      <main>
        {/* Stage 0..4 Hero Cinematic Walkthrough */}
        <HeroWalkthrough />

        {/* Section 2: Trust Bar Overlapping Hero */}
        <section className="trust-bar trust-bar--glass" aria-label="Trust and credibility highlights">
          <div className="container">
            <div className="trust-bar__grid">
              <div className="trust-item">
                <div className="trust-item__icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1"><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 14" /></svg>
                </div>
                <div>
                  <div className="trust-item__metric" data-count-target="5" data-count-suffix="+">5+</div>
                  <div className="trust-item__label">Years of Experience</div>
                  <div className="trust-item__desc">Healthcare marketing expertise</div>
                </div>
              </div>
              <div className="trust-item">
                <div className="trust-item__icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1"><path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4" /></svg>
                </div>
                <div>
                  <div className="trust-item__metric" data-count-target="100" data-count-suffix="+">100+</div>
                  <div className="trust-item__label">Hospitals &amp; Clinics</div>
                  <div className="trust-item__desc">Trusted healthcare businesses</div>
                </div>
              </div>
              <div className="trust-item">
                <div className="trust-item__icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1"><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3" /></svg>
                </div>
                <div>
                  <div className="trust-item__metric">360&deg;</div>
                  <div className="trust-item__label">Growth Solutions</div>
                  <div className="trust-item__desc">Marketing, technology &amp; automation</div>
                </div>
              </div>
              <div className="trust-item">
                <div className="trust-item__icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17" /><polyline points="16 7 22 7 22 13" /></svg>
                </div>
                <div>
                  <div className="trust-item__metric">ROI</div>
                  <div className="trust-item__label">Performance Focused</div>
                  <div className="trust-item__desc">Measurable marketing performance</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Challenges */}
        <section className="section section--clinical" aria-labelledby="problems-heading">
          <div className="container problem-layout problem-layout--flipped">
            <div>
              <span className="section-eyebrow">The Challenge</span>
              <h2 id="problems-heading" className="section-heading">Getting Website Visitors But Not Enough Patient Enquiries?</h2>
              <p className="section-subtitle" style={{ marginBottom: 24 }}>
                Your hospital may offer excellent medical services, but are the right patients discovering you online?
              </p>
              <div className="problem-grid" style={{ marginBottom: 28 }}>
                {[
                  "Your hospital isn't appearing for important Google searches.",
                  'Competitors are getting more visibility in your speciality.',
                  'Your Google Ads generate enquiries but lack quality.',
                  'Your website visitors are not converting into enquiries.',
                  'You cannot properly track marketing-generated enquiries.',
                  "Your online presence doesn't reflect your healthcare expertise.",
                ].map((txt) => (
                  <article key={txt} className="problem-card">
                    <div className="problem-card__icon" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="12" cy="12" r="9" /><line x1="12" y1="8" x2="12" y2="12" /><circle cx="12" cy="16" r="0.6" /></svg>
                    </div>
                    <p className="problem-card__text">{txt}</p>
                  </article>
                ))}
              </div>
              <a href="#lead-form" className="btn btn--primary">Let&apos;s Identify Your Growth Opportunities &rarr;</a>
            </div>
            <div className="visual-showcase-frame">
              <img src="/assets/img/Modern Clinic Reception and Consultation.png" alt="Healthcare consultation and CRM enquiry tracking" style={{ width: '100%', borderRadius: 18, boxShadow: 'var(--shadow-lg)' }} />
            </div>
          </div>
        </section>

        {/* Section 4: Solutions Dark Navy Grid */}
        <section id="solutions" className="section section--navy" aria-labelledby="solutions-heading">
          <div className="container">
            <div className="section-header-center">
              <span className="section-eyebrow section-eyebrow--dark">Our Solutions</span>
              <h2 id="solutions-heading" className="section-heading section-heading--white">Everything Your Hospital Needs to Grow Digitally.</h2>
              <p className="section-subtitle section-subtitle--light">
                An integrated approach to improve visibility, attract relevant enquiries, and build long-term digital authority.
              </p>
            </div>
            <div className="solutions-grid">
              {QUICKUPP_DATA.services.map((s) => (
                <article key={s.id} className="solution-card" data-tilt style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    {s.image && (
                      <img src={s.image} alt={s.title} style={{ width: '100%', height: 155, objectFit: 'cover', borderRadius: 10, marginBottom: 14 }} />
                    )}
                    <div className="solution-card__num">{s.number}</div>
                    <h3 className="solution-card__title">{s.title}</h3>
                    <p className="solution-card__desc">{s.tagline}</p>
                  </div>
                  <Link to={`/service-detail?service=${s.id}`} className="solution-card__link" style={{ marginTop: 14 }}>
                    {s.exploreBtnText || 'Explore Service'} &rarr;
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Growth Calculator */}
        <GrowthCalculator />

        {/* Section 5: Interactive Specialities */}
        <section id="specialities" className="section section--ice" aria-labelledby="specialities-heading">
          <div className="container">
            <div className="section-header-center">
              <span className="section-eyebrow">Who We Work With</span>
              <h2 id="specialities-heading" className="section-heading">Tailored Growth Systems by Healthcare Speciality.</h2>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginBottom: 24 }}>
              {QUICKUPP_DATA.industries.map((ind) => (
                <button
                  key={ind.id}
                  type="button"
                  className={`btn btn--sm ${selectedIndustry.id === ind.id ? 'btn--primary' : 'btn--secondary'}`}
                  onClick={() => setSelectedIndustry(ind)}
                >
                  {ind.title}
                </button>
              ))}
            </div>

            <div className="form-card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24, alignItems: 'center' }}>
              <img src={selectedIndustry.image} alt={selectedIndustry.title} style={{ width: '100%', height: 240, objectFit: 'cover', borderRadius: 14 }} />
              <div>
                <span className="tag-pill" style={{ marginBottom: 10 }}>{selectedIndustry.title}</span>
                <h3 style={{ fontSize: '1.35rem', marginBottom: 10 }}>{selectedIndustry.heroHeadline}</h3>
                <p style={{ color: 'var(--ink-600)', marginBottom: 14 }}>{selectedIndustry.summary}</p>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <Link to={selectedIndustry.pagePath} className="btn btn--primary btn--sm">Explore {selectedIndustry.title} Solutions &rarr;</Link>
                  <Link to="/industries" className="btn btn--secondary btn--sm">All 7 Specialities</Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 6: 5-Step Approach */}
        <section id="approach" className="section" aria-labelledby="approach-heading">
          <div className="container">
            <div className="section-header-center">
              <span className="section-eyebrow">Our Approach</span>
              <h2 id="approach-heading" className="section-heading">Five-Step Patient Acquisition Strategy.</h2>
            </div>
            <div className="approach-grid">
              {[
                ['01', 'Healthcare Growth Audit', 'Evaluate current website UX, search visibility, competitors, and enquiry leakage.'],
                ['02', 'Targeted Patient Acquisition', 'Launch speciality Google Ads, Local SEO, and AI search visibility campaigns.'],
                ['03', 'Conversion Landing Pages', 'Build fast, patient-friendly treatment pages that simplify appointment enquiries.'],
                ['04', 'Doctor Trust & Content', 'Produce educational doctor reels, profiles, and reputation visibility.'],
                ['05', 'CRM Enquiry Tracking', 'Connect incoming leads, staff follow-ups, and ROI analytics in one system.'],
              ].map(([num, title, desc]) => (
                <article key={num} className="approach-card">
                  <div className="approach-card__num">{num}</div>
                  <h3 className="approach-card__title">{title}</h3>
                  <p className="approach-card__desc">{desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Section 7: Why Quickupp Softech? */}
        <section id="why-quickupp" className="section section--clinical" aria-labelledby="why-quickupp-heading">
          <div className="container">
            <div className="section-header-center">
              <span className="section-eyebrow">Why Quickupp Softech?</span>
              <h2 id="why-quickupp-heading" className="section-heading">A Healthcare Growth Partner That Understands Your Business.</h2>
            </div>
            <div className="problem-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))' }}>
              {[
                ['Healthcare Marketing Experience', '5+ years of experience in healthcare marketing.'],
                ['Industry Trust', 'Trusted by 100+ hospitals and clinics.'],
                ['Integrated Expertise', 'Marketing, technology, websites and automation under one roof.'],
                ['Data-Driven Decisions', 'Focus on measurable campaign performance and enquiry tracking.'],
                ['Dedicated Account Management', 'Structured communication, reporting and performance reviews.'],
                ['Customized Strategies', 'Solutions aligned with your specialities, business goals and marketing requirements.'],
              ].map(([title, desc]) => (
                <article key={title} className="problem-card">
                  <div className="problem-card__icon" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3"><polyline points="20 6 9 17 4 12" /></svg>
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 4, color: 'var(--navy-950)' }}>{title}</h3>
                    <p className="problem-card__text">{desc}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Section 8: Our Clients */}
        <section id="clients" className="section section--navy" aria-labelledby="clients-heading">
          <div className="container">
            <div className="section-header-center">
              <span className="section-eyebrow section-eyebrow--dark">Our Clients</span>
              <h2 id="clients-heading" className="section-heading section-heading--white">Trusted by Healthcare Businesses. Driven by Growth.</h2>
              <p className="section-subtitle section-subtitle--light">
                We partner with hospitals, speciality clinics and healthcare professionals to strengthen their digital presence and build sustainable patient acquisition systems.
              </p>
            </div>
            <div className="solutions-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', marginBottom: 28 }}>
              {[
                ['01', 'Hospital Clients', 'Multi-speciality & speciality hospitals', '/assets/img/Bright Modern Hospital Atrium.png'],
                ['02', 'Dental Clinics', 'Dental & oral healthcare practices', '/assets/img/Modern Dental Consultation and X-Ray Review.png'],
                ['03', 'Speciality Clinics', 'Dermatology, IVF & other specialities', '/assets/img/Warm Dermatology Consultation with Skincare Details.png'],
                ['04', 'Diagnostic Centres', 'Diagnostics & healthcare services', '/assets/img/Modern Diagnostic Imaging Reception.png'],
              ].map(([num, title, desc, img]) => (
                <article key={title} className="solution-card">
                  <img src={img} alt={title} style={{ width: '100%', height: 135, objectFit: 'cover', borderRadius: 10, marginBottom: 12 }} />
                  <div className="solution-card__num">{num}</div>
                  <h3 className="solution-card__title">{title}</h3>
                  <p className="solution-card__desc">{desc}</p>
                </article>
              ))}
            </div>
            <div style={{ textAlign: 'center', padding: '22px 20px', borderRadius: 16, border: '1px solid rgba(56,189,248,0.22)', background: 'rgba(15,23,42,0.55)' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#38bdf8', lineHeight: 1.1 }}>100+ Hospitals &amp; Clinics</div>
              <p style={{ color: 'rgba(226,232,240,0.85)', margin: '6px 0 16px' }}>Trusted healthcare businesses we&apos;ve partnered with. Want to be our next healthcare growth partner?</p>
              <a href="#lead-form" className="btn btn--teal btn--sm">Get Your Free Healthcare Growth Audit &rarr;</a>
            </div>
          </div>
        </section>

        {/* Section 9 & 10: Lead Form */}
        <section id="lead-form" className="section lead-section" aria-labelledby="lead-cta-heading">
          <div className="container lead-grid">
            <div>
              <span className="section-eyebrow section-eyebrow--teal">Free Healthcare Growth Audit</span>
              <h2 id="lead-cta-heading" className="section-heading">Ready to Attract More Qualified Patient Enquiries?</h2>
              <p className="section-subtitle" style={{ marginBottom: 20 }}>
                Get a practical review of your Google Search visibility, paid campaigns, landing pages, and enquiry tracking pipeline—plus test our multi-tenant CRM workspace.
              </p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
                <Link to="/crm-signup" className="btn btn--teal btn--sm">Start 14-Day CRM Trial &rarr;</Link>
                <Link to="/crm-login" className="btn btn--secondary btn--sm">Sign In to CRM</Link>
              </div>
              <div className="lead-offer-card">
                <span className="lead-offer-card__eyebrow">What You Receive</span>
                <ul className="audit-checklist">
                  <li>Google Search &amp; Local Maps visibility gap review</li>
                  <li>Ad campaign keyword &amp; wastage assessment</li>
                  <li>Website mobile UX &amp; enquiry friction review</li>
                  <li>Recommended CRM enquiry follow-up workflow</li>
                </ul>
              </div>
            </div>

            <LeadAuditForm />
          </div>
        </section>

        {/* Section 11: Interactive FAQ */}
        <section id="faqs" className="section" aria-labelledby="faqs-heading">
          <div className="container" style={{ maxWidth: 860 }}>
            <div className="section-header-center">
              <span className="section-eyebrow">Frequently Asked Questions</span>
              <h2 id="faqs-heading" className="section-heading">Common Questions from Hospitals &amp; Clinics.</h2>
            </div>
            <div className="faq-list">
              {HOME_FAQS.map((f, idx) => (
                <div key={f.q} className={`faq-item ${openFaqIdx === idx ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    className="faq-question"
                    aria-expanded={openFaqIdx === idx}
                    onClick={() => setOpenFaqIdx(openFaqIdx === idx ? -1 : idx)}
                  >
                    <span>{f.q}</span>
                    <span className="faq-icon" aria-hidden="true">+</span>
                  </button>
                  <div className="faq-answer"><p>{f.a}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 12: Final CTA */}
        <section className="final-cta-section">
          <div className="container" style={{ textAlign: 'center', maxWidth: 740 }}>
            <h2 className="section-heading section-heading--white">Let&apos;s Build a Stronger Digital Growth System for Your Healthcare Brand.</h2>
            <p className="section-subtitle section-subtitle--light" style={{ marginInline: 'auto', marginBottom: 24 }}>
              Schedule a consultation with Quickupp Softech Pvt. Ltd. or launch your multi-tenant CRM workspace today.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/free-audit" className="btn btn--teal btn--lg">Request Free Growth Audit</Link>
              <Link to="/book-call" className="btn btn--ghost-light btn--lg">Schedule a Strategy Call</Link>
            </div>
          </div>
        </section>
      </main>
    </SiteLayout>
  );
}

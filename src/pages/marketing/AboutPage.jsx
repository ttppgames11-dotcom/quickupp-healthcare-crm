import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import SiteLayout from '../../components/SiteLayout';

export default function AboutPage() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const btns = Array.from(el.querySelectorAll('.faq-question'));
    const handlers = btns.map((btn) => {
      const fn = () => {
        const item = btn.closest('.faq-item');
        const open = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!open));
        item?.classList.toggle('is-open', !open);
      };
      btn.addEventListener('click', fn);
      return [btn, fn];
    });
    return () => handlers.forEach(([b, fn]) => b.removeEventListener('click', fn));
  }, []);
  return (
    <SiteLayout activeNav="about">
      <main ref={ref}>

      <section className="services-hero-dark" aria-labelledby="about-hero-title">
        <div className="container services-hero-grid">
          <div>
            <span className="section-eyebrow section-eyebrow--dark" style={{ marginBottom: "16px" }}>About Quickupp</span>
            <h1 id="about-hero-title">We Bring Healthcare, Marketing &amp; Technology Together.</h1>
            <p className="hero-sub" style={{ marginBottom: "14px" }}>
              Quickupp helps hospitals, clinics, and healthcare organizations strengthen their digital presence through strategic marketing, modern websites, and technology-driven solutions.
            </p>
            <p className="hero-sub">
              We believe healthcare businesses deserve more than disconnected marketing activities. They need a structured digital ecosystem that supports visibility, engagement, and enquiry management.
            </p>
            <div style={{ marginTop: "26px", display: "flex", flexWrap: "wrap", gap: "12px" }}>
              <a href="#who-we-are" className="btn btn--teal">Explore Our Expertise &darr;</a>
              <Link to="/contact" className="btn btn--ghost-light">Talk to Our Team</Link>
            </div>
          </div>

          <div className="visual-showcase-frame" style={{ margin: "0", borderColor: "rgba(56, 189, 248, 0.3)" }}>
            <img
              src="/assets/img/Collaborative Healthcare Tech Meeting.png"
              alt="Quickupp Softech team collaborating on healthcare digital growth"
            />
            <div className="visual-showcase-caption">
              <span>Quickupp Softech Pvt. Ltd. &bull; Pune</span>
              <span className="tag">Healthcare Growth</span>
            </div>
          </div>
        </div>
      </section>

      
      <section id="who-we-are" className="section section--clinical" aria-labelledby="who-heading">
        <div className="container why-layout">
          <div>
            <span className="section-eyebrow section-eyebrow--teal">Who We Are</span>
            <h2 id="who-heading" className="section-heading">
              A Digital Growth Partner for the Healthcare Industry.
            </h2>
            <p style={{ color: "var(--ink-700)", lineHeight: "1.72", marginBottom: "14px" }}>
              Quickupp Softech Pvt. Ltd. brings together digital marketing, website development, and technology to help healthcare organizations build stronger digital experiences.
            </p>
            <p style={{ color: "var(--ink-700)", lineHeight: "1.72", marginBottom: "14px" }}>
              Our work focuses on understanding the unique requirements of hospitals, clinics, doctors, and diagnostic centres. We connect digital visibility with practical business workflows so organizations can manage their online presence and understand their marketing performance.
            </p>
            <p style={{ color: "var(--ink-700)", lineHeight: "1.72" }}>
              From search engine optimization and paid advertising to website development and enquiry tracking, our goal is to help healthcare businesses create a more connected digital journey.
            </p>
          </div>

          <div style={{ position: "relative" }}>
            <div className="visual-showcase-frame" style={{ margin: "0" }}>
              <img
                src="/assets/img/Modern Clinic Reception and Consultation.png"
                alt="Connected digital systems for hospital reception and consultations"
                loading="lazy"
              />
              <div className="visual-showcase-caption">
                <span>Visibility &rarr; Engagement &rarr; Enquiry Tracking</span>
                <span className="tag">Connected System</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      
      <section className="section" aria-label="Mission and vision">
        <div className="container mission-vision-grid">
          <article className="mv-card mv-card--light">
            <span className="section-eyebrow" style={{ marginBottom: "12px" }}>Our Mission</span>
            <h2 style={{ fontSize: "1.55rem", fontWeight: "800", color: "var(--navy-900)", marginBottom: "12px" }}>
              To Help Healthcare Businesses Grow Through Smarter Digital Solutions.
            </h2>
            <p style={{ color: "var(--ink-600)", lineHeight: "1.7" }}>
              Our mission is to combine marketing strategy, creative communication, and technology to help hospitals and healthcare providers improve their digital presence and connect with relevant audiences.
            </p>
          </article>

          <article className="mv-card mv-card--dark">
            <span className="section-eyebrow section-eyebrow--dark" style={{ marginBottom: "12px" }}>Our Vision</span>
            <h2 style={{ fontSize: "1.55rem", fontWeight: "800", marginBottom: "12px" }}>
              To Build a More Connected Digital Future for Healthcare.
            </h2>
            <p style={{ color: "#CBD5E1", lineHeight: "1.7" }}>
              We aim to become a trusted digital growth partner for healthcare organizations by making marketing, technology, and digital communication work together more effectively.
            </p>
          </article>
        </div>
      </section>

      
      <section className="section section--ice" aria-labelledby="values-heading">
        <div className="container">
          <div className="section-header-center">
            <span className="section-eyebrow section-eyebrow--teal">Core Values</span>
            <h2 id="values-heading" className="section-heading">The Principles Behind Everything We Do.</h2>
          </div>

          <div className="values-grid">
            <article className="value-card">
              <div className="value-card__icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg>
              </div>
              <h3 className="value-card__title">Trust &amp; Transparency</h3>
              <p className="value-card__desc">We value honest communication, clear expectations, and transparent reporting.</p>
            </article>

            <article className="value-card">
              <div className="value-card__icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              </div>
              <h3 className="value-card__title">Innovation</h3>
              <p className="value-card__desc">We continuously explore better ways to connect marketing and technology.</p>
            </article>

            <article className="value-card">
              <div className="value-card__icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              </div>
              <h3 className="value-card__title">Collaboration</h3>
              <p className="value-card__desc">We work closely with healthcare businesses to understand their requirements.</p>
            </article>

            <article className="value-card">
              <div className="value-card__icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
              </div>
              <h3 className="value-card__title">Performance Focus</h3>
              <p className="value-card__desc">We use relevant data and insights to guide digital improvements.</p>
            </article>

            <article className="value-card">
              <div className="value-card__icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              </div>
              <h3 className="value-card__title">Responsibility</h3>
              <p className="value-card__desc">We respect healthcare communication requirements and patient privacy.</p>
            </article>

            <article className="value-card">
              <div className="value-card__icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
              </div>
              <h3 className="value-card__title">Continuous Improvement</h3>
              <p className="value-card__desc">We review, learn, and refine our strategies over time.</p>
            </article>
          </div>
        </div>
      </section>

      
      <section className="section" aria-labelledby="diff-caps-heading">
        <div className="container">
          <div className="section-header-center">
            <span className="section-eyebrow">What Makes Quickupp Different</span>
            <h2 id="diff-caps-heading" className="section-heading">One Partner. Multiple Digital Capabilities.</h2>
            <p className="section-subtitle">
              Healthcare businesses often work with separate providers for advertising, website development, social media, and enquiry management. Quickupp brings these capabilities together through a connected service approach.
            </p>
          </div>

          <div className="strategy-4grid">
            <article className="approach-card">
              <div className="approach-card__step">01</div>
              <h3 className="approach-card__title">Digital Marketing</h3>
              <p className="approach-card__desc">SEO, Google Ads, social media, and performance marketing.</p>
            </article>
            <article className="approach-card">
              <div className="approach-card__step">02</div>
              <h3 className="approach-card__title">Technology &amp; Development</h3>
              <p className="approach-card__desc">Healthcare websites, landing pages, and digital experiences.</p>
            </article>
            <article className="approach-card">
              <div className="approach-card__step">03</div>
              <h3 className="approach-card__title">Automation &amp; Enquiry Management</h3>
              <p className="approach-card__desc">CRM workflows, enquiry tracking, and reporting support.</p>
            </article>
            <article className="approach-card">
              <div className="approach-card__step">04</div>
              <h3 className="approach-card__title">Healthcare-Focused Strategy</h3>
              <p className="approach-card__desc">Solutions planned around the requirements of hospitals and clinics.</p>
            </article>
          </div>
        </div>
      </section>

      
      <section className="section section--navy" aria-labelledby="exp-heading">
        <div className="container">
          <div className="section-header-center">
            <span className="section-eyebrow section-eyebrow--dark">Our Experience</span>
            <h2 id="exp-heading" className="section-heading">Experience That Supports a Practical Growth Approach.</h2>
          </div>

          <div className="mission-vision-grid">
            <div className="why-stat" style={{ padding: "34px", textAlign: "center" }}>
              <div className="why-stat__num" style={{ fontSize: "3rem" }}>5+</div>
              <div className="why-stat__label" style={{ fontSize: "1.1rem", color: "#FFFFFF", fontWeight: "700", marginTop: "6px" }}>Years of Experience</div>
              <p style={{ fontSize: "0.86rem", color: "#94A3B8", marginTop: "6px" }}>Healthcare marketing &amp; digital strategy experience</p>
            </div>

            <div className="why-stat" style={{ padding: "34px", textAlign: "center" }}>
              <div className="why-stat__num" style={{ fontSize: "3rem" }}>100+</div>
              <div className="why-stat__label" style={{ fontSize: "1.1rem", color: "#FFFFFF", fontWeight: "700", marginTop: "6px" }}>Healthcare Clients</div>
              <p style={{ fontSize: "0.86rem", color: "#94A3B8", marginTop: "6px" }}>Hospitals, speciality clinics &amp; diagnostic centres</p>
            </div>
          </div>
        </div>
      </section>

      
      <section className="section" aria-labelledby="team-heading">
        <div className="container">
          <div className="section-header-center">
            <span className="section-eyebrow">Our Team</span>
            <h2 id="team-heading" className="section-heading">The People Behind the Digital Growth.</h2>
            <p className="section-subtitle">
              Our work brings together people with different capabilities across strategy, marketing, creative communication, website development, and technology.
            </p>
          </div>

          <div className="team-dept-grid">
            <article className="team-dept-card">
              <div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: "800", color: "var(--navy-900)", marginBottom: "6px" }}>Leadership &amp; Management</h3>
                <p style={{ fontSize: "0.86rem", color: "var(--ink-600)" }}>Strategic direction, governance, and healthcare partnership oversight.</p>
              </div>
              <img src="/assets/img/team-leadership.png" alt="Team Department" style={{ width: "100%", height: "160px", objectFit: "cover", borderRadius: "12px", marginTop: "12px" }} />
            </article>

            <article className="team-dept-card">
              <div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: "800", color: "var(--navy-900)", marginBottom: "6px" }}>Digital Marketing Team</h3>
                <p style={{ fontSize: "0.86rem", color: "var(--ink-600)" }}>Google Ads, performance media planning, and conversion optimization.</p>
              </div>
              <img src="/assets/img/team-digital-marketing.png" alt="Team Department" style={{ width: "100%", height: "160px", objectFit: "cover", borderRadius: "12px", marginTop: "12px" }} />
            </article>

            <article className="team-dept-card">
              <div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: "800", color: "var(--navy-900)", marginBottom: "6px" }}>SEO &amp; Content Team</h3>
                <p style={{ fontSize: "0.86rem", color: "var(--ink-600)" }}>Local search, technical SEO, and AI search discoverability.</p>
              </div>
              <img src="/assets/img/team-seo-content.png" alt="Team Department" style={{ width: "100%", height: "160px", objectFit: "cover", borderRadius: "12px", marginTop: "12px" }} />
            </article>

            <article className="team-dept-card">
              <div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: "800", color: "var(--navy-900)", marginBottom: "6px" }}>Creative &amp; Social Media Team</h3>
                <p style={{ fontSize: "0.86rem", color: "var(--ink-600)" }}>Educational doctor reels, visuals, and brand consistency.</p>
              </div>
              <img src="/assets/img/team-creative-social.png" alt="Team Department" style={{ width: "100%", height: "160px", objectFit: "cover", borderRadius: "12px", marginTop: "12px" }} />
            </article>

            <article className="team-dept-card">
              <div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: "800", color: "var(--navy-900)", marginBottom: "6px" }}>Web Development Team</h3>
                <p style={{ fontSize: "0.86rem", color: "var(--ink-600)" }}>Hospital websites, speciality landing pages, and mobile speed.</p>
              </div>
              <img src="/assets/img/team-web-development.png" alt="Team Department" style={{ width: "100%", height: "160px", objectFit: "cover", borderRadius: "12px", marginTop: "12px" }} />
            </article>

            <article className="team-dept-card">
              <div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: "800", color: "var(--navy-900)", marginBottom: "6px" }}>Technology &amp; Automation Team</h3>
                <p style={{ fontSize: "0.86rem", color: "var(--ink-600)" }}>CRM workflows, enquiry tracking, and analytics attribution.</p>
              </div>
              <img src="/assets/img/team-technology-automation.png" alt="Team Department" style={{ width: "100%", height: "160px", objectFit: "cover", borderRadius: "12px", marginTop: "12px" }} />
            </article>

            <article className="team-dept-card">
              <div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: "800", color: "var(--navy-900)", marginBottom: "6px" }}>Client Success &amp; Account Management</h3>
                <p style={{ fontSize: "0.86rem", color: "var(--ink-600)" }}>Dedicated communication, reporting cadence, and review meetings.</p>
              </div>
              <img src="/assets/img/team-client-success.png" alt="Team Department" style={{ width: "100%", height: "160px", objectFit: "cover", borderRadius: "12px", marginTop: "12px" }} />
            </article>
          </div>
          <p style={{ fontSize: "0.78rem", color: "var(--ink-500)", marginTop: "14px", textAlign: "center" }}>
            Actual employee names, portraits, and biographies are published only with verified team approvals (no generated placeholders used).
          </p>
        </div>
      </section>

      
      <section className="section section--clinical" aria-labelledby="commit-heading">
        <div className="container">
          <div className="section-header-center">
            <span className="section-eyebrow section-eyebrow--teal">Our Commitment</span>
            <h2 id="commit-heading" className="section-heading">Healthcare Deserves Thoughtful Digital Communication.</h2>
            <p className="section-subtitle">
              Healthcare is a trust-driven industry. Digital communication must be clear, responsible, and respectful of patients.
            </p>
          </div>

          <div className="commitment-grid">
            <div className="commitment-pill">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0D9488" strokeWidth="2.4" style={{ flexShrink: "0", marginTop: "2px" }}><polyline points="20 6 9 17 4 12"/></svg>
              Clear and responsible healthcare marketing communication.
            </div>
            <div className="commitment-pill">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0D9488" strokeWidth="2.4" style={{ flexShrink: "0", marginTop: "2px" }}><polyline points="20 6 9 17 4 12"/></svg>
              Respect for patient privacy and sensitive information.
            </div>
            <div className="commitment-pill">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0D9488" strokeWidth="2.4" style={{ flexShrink: "0", marginTop: "2px" }}><polyline points="20 6 9 17 4 12"/></svg>
              No misleading medical claims or unsupported guarantees.
            </div>
            <div className="commitment-pill">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0D9488" strokeWidth="2.4" style={{ flexShrink: "0", marginTop: "2px" }}><polyline points="20 6 9 17 4 12"/></svg>
              Transparent campaign reporting.
            </div>
            <div className="commitment-pill">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0D9488" strokeWidth="2.4" style={{ flexShrink: "0", marginTop: "2px" }}><polyline points="20 6 9 17 4 12"/></svg>
              Strategies aligned with each healthcare organization's requirements.
            </div>
            <div className="commitment-pill">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0D9488" strokeWidth="2.4" style={{ flexShrink: "0", marginTop: "2px" }}><polyline points="20 6 9 17 4 12"/></svg>
              Continuous improvement based on available performance data.
            </div>
          </div>
        </div>
      </section>

      
      <section className="section" aria-labelledby="about-faq-heading">
        <div className="container">
          <div className="section-header-center">
            <span className="section-eyebrow">FAQs</span>
            <h2 id="about-faq-heading" className="section-heading">Frequently Asked Questions</h2>
          </div>

          <div className="faq-container">
            <article className="faq-item is-open">
              <button type="button" className="faq-trigger" aria-expanded="true">
                <span><span className="faq-trigger__num">1.</span> What does Quickupp Softech do?</span>
                <span className="faq-trigger__chevron" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><polyline points="6 9 12 15 18 9"/></svg>
                </span>
              </button>
              <div className="faq-panel"><div className="faq-panel__inner"><p className="faq-answer">Quickupp provides digital marketing, website development, SEO, Google Ads, social media management, CRM, and enquiry tracking solutions.</p></div></div>
            </article>

            <article className="faq-item">
              <button type="button" className="faq-trigger" aria-expanded="false">
                <span><span className="faq-trigger__num">2.</span> Does Quickupp specialize in healthcare marketing?</span>
                <span className="faq-trigger__chevron" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><polyline points="6 9 12 15 18 9"/></svg>
                </span>
              </button>
              <div className="faq-panel"><div className="faq-panel__inner"><p className="faq-answer">The healthcare growth offering is designed for hospitals, clinics, doctors, and diagnostic centres.</p></div></div>
            </article>

            <article className="faq-item">
              <button type="button" className="faq-trigger" aria-expanded="false">
                <span><span className="faq-trigger__num">3.</span> Can Quickupp handle marketing and website development together?</span>
                <span className="faq-trigger__chevron" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><polyline points="6 9 12 15 18 9"/></svg>
                </span>
              </button>
              <div className="faq-panel"><div className="faq-panel__inner"><p className="faq-answer">Yes. Quickupp offers both marketing and website development services as part of its digital solutions.</p></div></div>
            </article>

            <article className="faq-item">
              <button type="button" className="faq-trigger" aria-expanded="false">
                <span><span className="faq-trigger__num">4.</span> Does Quickupp work with small clinics?</span>
                <span className="faq-trigger__chevron" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><polyline points="6 9 12 15 18 9"/></svg>
                </span>
              </button>
              <div className="faq-panel"><div className="faq-panel__inner"><p className="faq-answer">The service approach can be customized according to the clinic's requirements, services, location, and objectives.</p></div></div>
            </article>

            <article className="faq-item">
              <button type="button" className="faq-trigger" aria-expanded="false">
                <span><span className="faq-trigger__num">5.</span> How can I start working with Quickupp?</span>
                <span className="faq-trigger__chevron" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><polyline points="6 9 12 15 18 9"/></svg>
                </span>
              </button>
              <div className="faq-panel"><div className="faq-panel__inner"><p className="faq-answer">You can submit the enquiry form or schedule a strategy discussion to explain your business requirements.</p></div></div>
            </article>
          </div>
        </div>
      </section>

      
      <section className="final-cta-section">
        <div className="container">
          <h2 className="final-cta__title">Let's Create Something Better for Healthcare.</h2>
          <p className="final-cta__desc">
            Have a hospital, clinic, or healthcare business? Let's discuss how marketing and technology can support your next stage of digital growth.
          </p>
          <Link to="/contact" className="btn btn--teal btn--lg">Talk to Quickupp</Link>
        </div>
      </section>
      </main>
    </SiteLayout>
  );
}

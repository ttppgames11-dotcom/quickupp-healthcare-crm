import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import SiteLayout from '../../components/SiteLayout';

export default function ApproachPage() {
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
    <SiteLayout activeNav="approach">
      <main ref={ref}>

      <section className="services-hero-dark" aria-labelledby="approach-hero-title">
        <img
          src="/assets/img/Modern Hospital Entrance at Blue Hour.png"
          alt=""
          aria-hidden="true"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.24, pointerEvents: "none" }}
        />
        <div
          aria-hidden="true"
          style={{ position: "absolute", inset: 0, background: "linear-gradient(105deg, rgba(6, 20, 40, 0.92) 0%, rgba(11, 31, 58, 0.78) 55%, rgba(6, 20, 40, 0.86) 100%)", pointerEvents: "none" }}
        />
        <div className="container services-hero-grid" style={{ position: "relative", zIndex: 2 }}>
          <div>
            <span className="section-eyebrow section-eyebrow--dark" style={{ marginBottom: "16px" }}>Our Approach</span>
            <h1 id="approach-hero-title">A Smarter, Structured Approach to Healthcare Digital Growth.</h1>
            <p className="hero-sub">
              From understanding your healthcare business to attracting relevant audiences, improving enquiries, and measuring performance—we build a connected digital growth strategy around your goals.
            </p>
            <div style={{ marginTop: "26px", display: "flex", flexWrap: "wrap", gap: "12px" }}>
              <a href="#growth-process" className="btn btn--teal">Explore Our Process &darr;</a>
              <Link to="/book-call" className="btn btn--ghost-light">Schedule a Strategy Call</Link>
            </div>
          </div>

          <div className="holo-stage" aria-hidden="true">
            <img
              src="/assets/img/service-google-ads.jpg"
              alt=""
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.42, pointerEvents: "none" }}
            />
            <div
              style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(6, 20, 40, 0.48) 0%, rgba(6, 20, 40, 0.84) 100%)", pointerEvents: "none" }}
            />
            <div className="holo-ring" style={{ zIndex: 1 }}></div>
            <div className="holo-cross-core" style={{ width: "126px", height: "126px", zIndex: 2 }}>
              <div style={{ textAlign: "center" }}>
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#5EEAD4" strokeWidth="2.2" style={{ margin: "0 auto 4px" }}><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/></svg>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "0.68rem", fontWeight: "800", color: "#FFFFFF" }}>HOSPITAL HUB</div>
              </div>
            </div>

            <div className="holo-chip holo-chip--ads" style={{ zIndex: 2 }}>Digital Marketing</div>
            <div className="holo-chip holo-chip--seo" style={{ zIndex: 2 }}>Website &amp; Pages</div>
            <div className="holo-chip holo-chip--social" style={{ zIndex: 2 }}>CRM &amp; Follow-Up</div>

            <div className="holo-chart-card" style={{ zIndex: 2 }}>
              <div style={{ fontSize: "0.68rem", fontFamily: "var(--font-display)", fontWeight: "700", color: "#5EEAD4" }}>ANALYTICS DASHBOARD</div>
              <div className="holo-chart-bars">
                <span style={{ height: "40%" }}></span>
                <span style={{ height: "58%" }}></span>
                <span style={{ height: "68%" }}></span>
                <span style={{ height: "82%" }}></span>
                <span style={{ height: "92%" }}></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      
      <section id="growth-process" className="section section--clinical" aria-labelledby="process-heading">
        <div className="container">
          <div className="section-header-center">
            <span className="section-eyebrow">Six-Stage Process</span>
            <h2 id="process-heading" className="section-heading">
              From Business Understanding to Measurable Growth.
            </h2>
            <p className="section-subtitle">
              Every successful digital strategy starts with understanding the business. Our process connects research, planning, execution, and optimization.
            </p>
          </div>

          <div>
            <article className="process-step-card reveal-up">
              <div className="process-step-badge">01</div>
              <div>
                <h3 style={{ fontSize: "1.35rem", fontWeight: "800", color: "var(--navy-900)", marginBottom: "6px" }}>
                  01. Discovery &amp; Business Understanding
                </h3>
                <p style={{ color: "var(--ink-600)" }}>
                  We begin by understanding your healthcare organization, specialities, services, locations, target audience, and business objectives.
                </p>
                <div className="process-step-cols">
                  <div className="process-do-box">
                    <strong style={{ fontSize: "0.84rem", color: "var(--navy-900)" }}>What we do:</strong>
                    <ul>
                      <li>Understand your hospital or clinic.</li>
                      <li>Identify key medical specialities and services.</li>
                      <li>Understand your target patient audience.</li>
                      <li>Discuss your growth objectives.</li>
                      <li>Review your existing marketing activities.</li>
                    </ul>
                  </div>
                  <div className="process-output-box">
                    <div className="process-output-box__label">Key Output</div>
                    <div className="process-output-box__val">Healthcare business discovery summary.</div>
                  </div>
                </div>
              </div>
            </article>

            <article className="process-step-card reveal-up">
              <div className="process-step-badge">02</div>
              <div>
                <h3 style={{ fontSize: "1.35rem", fontWeight: "800", color: "var(--navy-900)", marginBottom: "6px" }}>
                  02. Digital Presence Audit
                </h3>
                <p style={{ color: "var(--ink-600)" }}>
                  We evaluate your current online presence to identify strengths, weaknesses, and opportunities.
                </p>
                <div className="process-step-cols">
                  <div className="process-do-box">
                    <strong style={{ fontSize: "0.84rem", color: "var(--navy-900)" }}>What we analyse:</strong>
                    <ul>
                      <li>Website design and performance.</li>
                      <li>Google search visibility.</li>
                      <li>Google Business Profile.</li>
                      <li>Social media presence.</li>
                      <li>Existing advertising campaigns.</li>
                      <li>Competitor digital presence.</li>
                      <li>Enquiry and conversion journey.</li>
                    </ul>
                  </div>
                  <div className="process-output-box">
                    <div className="process-output-box__label">Key Output</div>
                    <div className="process-output-box__val">Digital presence audit and opportunity report.</div>
                  </div>
                </div>
              </div>
            </article>

            <article className="process-step-card reveal-up">
              <div className="process-step-badge">03</div>
              <div>
                <h3 style={{ fontSize: "1.35rem", fontWeight: "800", color: "var(--navy-900)", marginBottom: "6px" }}>
                  03. Strategy &amp; Planning
                </h3>
                <p style={{ color: "var(--ink-600)" }}>
                  We create a customized digital growth plan based on your services, audience, location, competition, and objectives.
                </p>
                <div className="process-step-cols">
                  <div className="process-do-box">
                    <strong style={{ fontSize: "0.84rem", color: "var(--navy-900)" }}>What we plan:</strong>
                    <ul>
                      <li>Marketing channel selection.</li>
                      <li>Campaign objectives.</li>
                      <li>SEO keyword strategy.</li>
                      <li>Content and social media calendar.</li>
                      <li>Website and landing page requirements.</li>
                      <li>Budget allocation.</li>
                      <li>Performance indicators.</li>
                    </ul>
                  </div>
                  <div className="process-output-box">
                    <div className="process-output-box__label">Key Output</div>
                    <div className="process-output-box__val">Customized healthcare digital growth roadmap.</div>
                  </div>
                </div>
              </div>
            </article>

            <article className="process-step-card reveal-up">
              <div className="process-step-badge">04</div>
              <div>
                <h3 style={{ fontSize: "1.35rem", fontWeight: "800", color: "var(--navy-900)", marginBottom: "6px" }}>
                  04. Campaign &amp; Digital Execution
                </h3>
                <p style={{ color: "var(--ink-600)" }}>
                  Our team implements the approved strategy across the selected digital channels.
                </p>
                <div className="process-step-cols">
                  <div className="process-do-box">
                    <strong style={{ fontSize: "0.84rem", color: "var(--navy-900)" }}>What we execute:</strong>
                    <ul>
                      <li>Google Ads campaigns.</li>
                      <li>SEO implementation.</li>
                      <li>Social media management.</li>
                      <li>Healthcare website development.</li>
                      <li>Landing page creation.</li>
                      <li>Doctor branding activities.</li>
                      <li>CRM and enquiry tracking setup.</li>
                    </ul>
                  </div>
                  <div className="process-output-box">
                    <div className="process-output-box__label">Key Output</div>
                    <div className="process-output-box__val">Implemented digital marketing and technology solutions.</div>
                  </div>
                </div>
              </div>
            </article>

            <article className="process-step-card reveal-up">
              <div className="process-step-badge">05</div>
              <div>
                <h3 style={{ fontSize: "1.35rem", fontWeight: "800", color: "var(--navy-900)", marginBottom: "6px" }}>
                  05. Enquiry Tracking &amp; Conversion Optimization
                </h3>
                <p style={{ color: "var(--ink-600)" }}>
                  We help your organization understand how enquiries are generated and how visitors move through the enquiry journey.
                </p>
                <div className="process-step-cols">
                  <div className="process-do-box">
                    <strong style={{ fontSize: "0.84rem", color: "var(--navy-900)" }}>What we monitor:</strong>
                    <ul>
                      <li>Website form submissions.</li>
                      <li>Phone call enquiries, where tracking is configured.</li>
                      <li>Campaign conversions.</li>
                      <li>Landing page performance.</li>
                      <li>Enquiry sources.</li>
                      <li>Follow-up processes and CRM records.</li>
                    </ul>
                  </div>
                  <div className="process-output-box">
                    <div className="process-output-box__label">Key Output</div>
                    <div className="process-output-box__val">Better visibility into the enquiry journey.</div>
                  </div>
                </div>
              </div>
            </article>

            <article className="process-step-card reveal-up" style={{ marginBottom: "0" }}>
              <div className="process-step-badge">06</div>
              <div>
                <h3 style={{ fontSize: "1.35rem", fontWeight: "800", color: "var(--navy-900)", marginBottom: "6px" }}>
                  06. Performance Analysis &amp; Optimization
                </h3>
                <p style={{ color: "var(--ink-600)" }}>
                  We regularly review performance and identify opportunities to improve campaigns and digital experiences.
                </p>
                <div className="process-step-cols">
                  <div className="process-do-box">
                    <strong style={{ fontSize: "0.84rem", color: "var(--navy-900)" }}>What we review:</strong>
                    <ul>
                      <li>Advertising performance.</li>
                      <li>Search visibility.</li>
                      <li>Website engagement.</li>
                      <li>Cost per enquiry.</li>
                      <li>Conversion rates.</li>
                      <li>Lead quality feedback.</li>
                      <li>Content performance.</li>
                    </ul>
                  </div>
                  <div className="process-output-box">
                    <div className="process-output-box__label">Key Output</div>
                    <div className="process-output-box__val">Performance reports and optimization recommendations.</div>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      
      <section id="ecosystem" className="section section--navy" aria-labelledby="hub-heading">
        <div className="container">
          <div className="section-header-center">
            <span className="section-eyebrow section-eyebrow--dark">Integrated Ecosystem</span>
            <h2 id="hub-heading" className="section-heading">Six Connected Components. One Growth Strategy.</h2>
            <p className="section-subtitle">
              Every digital touchpoint revolves around your hospital or clinic—connecting visibility, patient engagement, and enquiry intelligence.
            </p>
          </div>

          <div className="hub-diagram">
            <div className="hub-col">
              <div className="hub-node">
                <div className="hub-node__title">Search Visibility</div>
                <p className="hub-node__desc">SEO and AI Search Optimization help healthcare businesses become easier to discover.</p>
              </div>
              <div className="hub-node">
                <div className="hub-node__title">Patient Acquisition</div>
                <p className="hub-node__desc">Google Ads and performance campaigns help reach relevant audiences.</p>
              </div>
              <div className="hub-node">
                <div className="hub-node__title">Digital Experience</div>
                <p className="hub-node__desc">Websites and landing pages support visitor engagement and enquiries.</p>
              </div>
            </div>

            <div className="hub-center">
              <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#5EEAD4" strokeWidth="2" style={{ marginBottom: "8px" }}><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/></svg>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: "800", fontSize: "1.05rem", color: "#FFFFFF" }}>Your Hospital / Clinic</div>
              <div style={{ fontSize: "0.78rem", color: "#CBD5E1", marginTop: "4px" }}>Connected Patient Growth System</div>
            </div>

            <div className="hub-col">
              <div className="hub-node">
                <div className="hub-node__title">Social Engagement</div>
                <p className="hub-node__desc">Social media and content help build awareness and communicate expertise.</p>
              </div>
              <div className="hub-node">
                <div className="hub-node__title">Enquiry Management</div>
                <p className="hub-node__desc">CRM and tracking tools organize enquiries and follow-up activities.</p>
              </div>
              <div className="hub-node">
                <div className="hub-node__title">Performance Intelligence</div>
                <p className="hub-node__desc">Analytics help evaluate results and guide future improvements.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      
      <section id="kpis" className="section section--ice" aria-labelledby="kpi-heading">
        <div className="container">
          <div className="section-header-center">
            <span className="section-eyebrow section-eyebrow--teal">Measurement Framework</span>
            <h2 id="kpi-heading" className="section-heading">We Focus on Data, Not Just Activity.</h2>
            <p className="section-subtitle">
              Digital growth should be evaluated using meaningful performance indicators. We help healthcare businesses understand what is working and where improvements are needed.
            </p>
          </div>

          <div className="kpi-grid">
            <div className="kpi-card">
              <span className="kpi-card__area">Advertising</span>
              <div className="kpi-card__metrics">Impressions, clicks, CTR, CPC, cost per enquiry</div>
            </div>
            <div className="kpi-card">
              <span className="kpi-card__area">SEO</span>
              <div className="kpi-card__metrics">Organic traffic, keyword visibility, search clicks</div>
            </div>
            <div className="kpi-card">
              <span className="kpi-card__area">Website</span>
              <div className="kpi-card__metrics">Visitors, engagement, form conversion rate</div>
            </div>
            <div className="kpi-card">
              <span className="kpi-card__area">Social Media</span>
              <div className="kpi-card__metrics">Reach, engagement, profile visits</div>
            </div>
            <div className="kpi-card">
              <span className="kpi-card__area">Enquiries</span>
              <div className="kpi-card__metrics">Enquiry volume, source, follow-up status</div>
            </div>
            <div className="kpi-card">
              <span className="kpi-card__area">Conversion</span>
              <div className="kpi-card__metrics">Qualified enquiries and appointment conversion, where data is available</div>
            </div>
          </div>

          <div className="legal-note" style={{ marginTop: "26px" }}>
            <strong>Important Compliance Note:</strong> Quickupp Softech does not present advertising enquiries as confirmed patients. Actual patient appointments and treatment conversions depend on the healthcare provider's follow-up and operational processes.
          </div>
        </div>
      </section>

      
      <section className="section" aria-labelledby="reporting-heading">
        <div className="container contact-layout" style={{ alignItems: "center" }}>
          <div>
            <span className="section-eyebrow">Collaboration</span>
            <h2 id="reporting-heading" className="section-heading">Clear Communication. Transparent Reporting.</h2>
            <p className="section-subtitle" style={{ marginBottom: "20px" }}>
              Our collaboration follows defined milestones, accountability, and structured reviews:
            </p>
            <ul style={{ paddingLeft: "20px", display: "grid", gap: "10px", color: "var(--navy-900)", fontWeight: "500" }}>
              <li>Initial business and requirement discussion.</li>
              <li>Agreed strategy and campaign planning.</li>
              <li>Defined responsibilities and deliverables.</li>
              <li>Regular performance reviews.</li>
              <li>Progress reports.</li>
              <li>Optimization recommendations.</li>
              <li>Ongoing communication with the assigned team.</li>
            </ul>
          </div>

          <div className="reporting-mockup-stage" aria-label="Illustrative desktop and mobile analytics report preview">
            <div className="mockup-desktop">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                <strong style={{ fontFamily: "var(--font-display)", fontSize: "0.86rem", color: "#FFFFFF" }}>Healthcare Performance Report (Layout Preview)</strong>
                <span style={{ fontSize: "0.7rem", color: "#5EEAD4" }}>Monthly Review</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div style={{ background: "rgba(255,255,255,0.06)", padding: "10px", borderRadius: "10px" }}>
                  <div style={{ fontSize: "0.7rem", color: "#94A3B8" }}>Channel Breakdown</div>
                  <div style={{ fontSize: "0.84rem", fontWeight: "700", color: "#FFFFFF" }}>Search &amp; Local SEO</div>
                </div>
                <div style={{ background: "rgba(255,255,255,0.06)", padding: "10px", borderRadius: "10px" }}>
                  <div style={{ fontSize: "0.7rem", color: "#94A3B8" }}>Enquiry Pipeline</div>
                  <div style={{ fontSize: "0.84rem", fontWeight: "700", color: "#5EEAD4" }}>Source Attribution</div>
                </div>
              </div>
              <div className="mockup-bar-row">
                <div className="mockup-bar"><span style={{ width: "78%" }}></span></div>
                <div className="mockup-bar"><span style={{ width: "62%" }}></span></div>
                <div className="mockup-bar"><span style={{ width: "86%" }}></span></div>
              </div>
            </div>

            <div className="mockup-mobile">
              <div style={{ fontFamily: "var(--font-display)", fontSize: "0.72rem", fontWeight: "800", color: "var(--navy-900)", marginBottom: "8px" }}>Mobile Summary</div>
              <div style={{ background: "var(--bg-ice)", padding: "8px", borderRadius: "8px", marginBottom: "8px", fontSize: "0.72rem", color: "var(--ink-700)" }}>Campaign Status &bull; Active</div>
              <div style={{ background: "var(--teal-50)", padding: "8px", borderRadius: "8px", fontSize: "0.72rem", color: "var(--teal-600)", fontWeight: "700" }}>CRM Follow-ups Tracked</div>
            </div>
          </div>
        </div>
      </section>

      
      <section className="section section--navy" aria-labelledby="diff-heading">
        <div className="container">
          <div className="section-header-center">
            <span className="section-eyebrow section-eyebrow--dark">Why Quickupp's Model Works</span>
            <h2 id="diff-heading" className="section-heading">Marketing, Technology &amp; Strategy Working Together.</h2>
          </div>

          <div className="why-grid--3">
            <article className="why-card">
              <h3 className="why-card__title">Healthcare-Focused Planning</h3>
              <p className="why-card__desc">Strategies based on the healthcare business and speciality.</p>
            </article>
            <article className="why-card">
              <h3 className="why-card__title">Integrated Services</h3>
              <p className="why-card__desc">Marketing, websites, and technology connected in one ecosystem.</p>
            </article>
            <article className="why-card">
              <h3 className="why-card__title">Data-Driven Decisions</h3>
              <p className="why-card__desc">Performance indicators guide campaign improvements.</p>
            </article>
            <article className="why-card">
              <h3 className="why-card__title">Conversion-Focused Experiences</h3>
              <p className="why-card__desc">Websites and landing pages designed around clear enquiry journeys.</p>
            </article>
            <article className="why-card">
              <h3 className="why-card__title">Enquiry Visibility</h3>
              <p className="why-card__desc">Tracking and CRM workflows help organize incoming enquiries.</p>
            </article>
            <article className="why-card">
              <h3 className="why-card__title">Continuous Optimization</h3>
              <p className="why-card__desc">Regular reviews help identify improvement opportunities.</p>
            </article>
          </div>
        </div>
      </section>

      
      <section id="faqs" className="section section--clinical" aria-labelledby="approach-faq-heading">
        <div className="container">
          <div className="section-header-center">
            <span className="section-eyebrow">Process FAQs</span>
            <h2 id="approach-faq-heading" className="section-heading">Questions About Our Process.</h2>
          </div>

          <div className="faq-container">
            <article className="faq-item is-open">
              <button type="button" className="faq-trigger" aria-expanded="true">
                <span><span className="faq-trigger__num">1.</span> How do you start working with a hospital or clinic?</span>
                <span className="faq-trigger__chevron" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><polyline points="6 9 12 15 18 9"/></svg>
                </span>
              </button>
              <div className="faq-panel"><div className="faq-panel__inner"><p className="faq-answer">We begin with a discussion about your healthcare business, services, target audience, locations, and objectives. We then review your digital presence and identify potential opportunities.</p></div></div>
            </article>

            <article className="faq-item">
              <button type="button" className="faq-trigger" aria-expanded="false">
                <span><span className="faq-trigger__num">2.</span> Do you provide a customized strategy?</span>
                <span className="faq-trigger__chevron" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><polyline points="6 9 12 15 18 9"/></svg>
                </span>
              </button>
              <div className="faq-panel"><div className="faq-panel__inner"><p className="faq-answer">Yes. The strategy is planned around your speciality, business requirements, location, audience, and selected services.</p></div></div>
            </article>

            <article className="faq-item">
              <button type="button" className="faq-trigger" aria-expanded="false">
                <span><span className="faq-trigger__num">3.</span> Can Quickupp manage both marketing and website development?</span>
                <span className="faq-trigger__chevron" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><polyline points="6 9 12 15 18 9"/></svg>
                </span>
              </button>
              <div className="faq-panel"><div className="faq-panel__inner"><p className="faq-answer">Yes. Quickupp offers digital marketing and website development services, along with CRM and enquiry tracking solutions.</p></div></div>
            </article>

            <article className="faq-item">
              <button type="button" className="faq-trigger" aria-expanded="false">
                <span><span className="faq-trigger__num">4.</span> How do you measure campaign performance?</span>
                <span className="faq-trigger__chevron" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><polyline points="6 9 12 15 18 9"/></svg>
                </span>
              </button>
              <div className="faq-panel"><div className="faq-panel__inner"><p className="faq-answer">We evaluate relevant metrics such as impressions, clicks, cost per enquiry, website conversions, search visibility, and available enquiry data.</p></div></div>
            </article>

            <article className="faq-item">
              <button type="button" className="faq-trigger" aria-expanded="false">
                <span><span className="faq-trigger__num">5.</span> How frequently will we receive reports?</span>
                <span className="faq-trigger__chevron" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><polyline points="6 9 12 15 18 9"/></svg>
                </span>
              </button>
              <div className="faq-panel"><div className="faq-panel__inner"><p className="faq-answer">Reporting frequency and review meetings are agreed during project onboarding based on the selected services.</p></div></div>
            </article>

            <article className="faq-item">
              <button type="button" className="faq-trigger" aria-expanded="false">
                <span><span className="faq-trigger__num">6.</span> Can you guarantee patient enquiries or appointments?</span>
                <span className="faq-trigger__chevron" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><polyline points="6 9 12 15 18 9"/></svg>
                </span>
              </button>
              <div className="faq-panel"><div className="faq-panel__inner"><p className="faq-answer">No ethical digital marketing agency can guarantee a fixed number of patients or appointments. Results depend on multiple factors, including location, competition, budget, services, and follow-up processes.</p></div></div>
            </article>
          </div>
        </div>
      </section>

      
      <section className="final-cta-section">
        <div className="container">
          <h2 className="final-cta__title">Your Healthcare Growth Journey Starts With the Right Strategy.</h2>
          <p className="final-cta__desc">
            Let's understand your healthcare business, identify opportunities, and build a digital growth roadmap that supports your goals.
          </p>
          <Link to="/free-audit" className="btn btn--teal btn--lg">Get Your Free Healthcare Growth Audit</Link>
          <p style={{ fontSize: "0.85rem", color: "#94A3B8", marginTop: "14px" }}>
            No guaranteed results. Just a clear strategy built around your business.
          </p>
        </div>
      </section>
      </main>
    </SiteLayout>
  );
}

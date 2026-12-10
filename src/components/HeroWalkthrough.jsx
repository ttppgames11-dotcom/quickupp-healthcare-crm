import React from 'react';
import { Link } from 'react-router-dom';

export default function HeroWalkthrough() {
  return (
    <>
<section id="walkthrough-track" className="walkthrough-track" aria-label="Interactive healthcare growth journey">
        <div className="walkthrough-viewport">
          
          <div className="wt-bg-layer" aria-hidden="true">
            <div id="wt-frame-4" className="wt-world-frame wt-world-frame--4">
              <img className="wt-frame-img" src="/assets/img/Bright Modern Hospital Atrium.png" alt="Thriving multi-speciality hospital atrium" />
            </div>

            <div id="wt-frame-3" className="wt-world-frame wt-world-frame--3">
              <img className="wt-frame-img" src="/assets/img/Modern Clinic Reception and Consultation.png" alt="CRM patient coordination and specialist consultation suite" />
            </div>

            <div id="wt-frame-2" className="wt-world-frame wt-world-frame--2">
              <img className="wt-frame-img" src="/assets/img/Doctor Filming in Modern Clinic Corridor.png" alt="Doctor creating educational healthcare content in clinic corridor" />
            </div>

            <div id="wt-frame-1" className="wt-world-frame wt-world-frame--1">
              <img className="wt-frame-img" src="/assets/img/Welcoming Modern Hospital Reception.png" alt="Sunlit hospital reception welcoming arriving patient" />
            </div>

            <div id="wt-frame-0" className="wt-world-frame wt-world-frame--0">
              <img className="wt-frame-img" src="/assets/img/bluehour-facade.png" alt="Modern hospital entrance at blue hour" />
              <div className="wt-door-portal">
                <div id="wt-door-left" className="wt-door-leaf wt-door-leaf--left">
                  <img src="/assets/img/bluehour-door-left.png" alt="" />
                </div>
                <div id="wt-door-right" className="wt-door-leaf wt-door-leaf--right">
                  <img src="/assets/img/bluehour-door-right.png" alt="" />
                </div>
              </div>
            </div>

            <div className="wt-ambient-glint"></div>
            <canvas id="wt-webgl-canvas" className="wt-webgl-canvas"></canvas>
            <canvas id="wt-particles-canvas" className="wt-particles-canvas"></canvas>
            <div id="wt-scrim-hero" className="wt-scrim-hero"></div>
            <div id="wt-scrim-frosted" className="wt-scrim-frosted"></div>
          </div>

          
          <div className="wt-stage is-active" data-stage="0">
            <div className="wt-stage-inner">
              <div className="wt-hero-content">
                <div className="wt-hero-eyebrow hero-anim hero-anim--1">
                  <span className="pulse-dot" aria-hidden="true"></span>
                  HEALTHCARE DIGITAL GROWTH PARTNER
                </div>
                <h1 className="wt-serif-h1 hero-anim hero-anim--2">
                  Helping Hospitals &amp; Clinics
                  <span className="wt-serif-accent-cyan">Attract More Qualified Patient Enquiries.</span>
                </h1>
                <p className="wt-hero-sub-dark hero-anim hero-anim--3">
                  Strategic Google Ads, SEO and digital marketing solutions designed to help healthcare businesses improve online visibility, attract relevant patient enquiries and grow sustainably.
                </p>

                <div className="wt-hero-badges hero-anim hero-anim--4">
                  <span className="wt-dark-pill">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>
                    5+ Years Experience
                  </span>
                  <span className="wt-dark-pill">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                    100+ Healthcare Clients
                  </span>
                  <span className="wt-dark-pill">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>
                    360&deg; Growth Solutions
                  </span>
                  <span className="wt-dark-pill">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></svg>
                    ROI Performance Focused
                  </span>
                </div>

                <div className="wt-hero-actions hero-anim hero-anim--4">
                  <a href="#lead-form" className="btn btn--teal" data-scroll-audit>
                    Get Your Free Healthcare Growth Audit
                    <svg className="arrow-nudge" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                  </a>
                  <Link to="/book-call" className="btn btn--ghost-light">
                    Schedule a Strategy Call
                  </Link>
                </div>

                <p className="wt-hero-trust-dark hero-anim hero-anim--5">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg>
                  Trusted by hospitals, speciality clinics, diagnostic centres and healthcare professionals.
                </p>
              </div>

              <div className="wt-hero-float-stack" aria-hidden="true">
                <div className="wt-floating-cross">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </div>
                <div className="wt-hero-float-card">
                  <div className="wt-hero-float-card__icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>
                  </div>
                  <div>
                    <div className="wt-hero-float-card__title">More Patient Enquiries</div>
                    <div className="wt-hero-float-card__sub">Targeted treatment search flow</div>
                  </div>
                </div>
                <div className="wt-hero-float-card wt-hero-float-card--delay">
                  <div className="wt-hero-float-card__icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                  </div>
                  <div>
                    <div className="wt-hero-float-card__title">Higher Visibility</div>
                    <div className="wt-hero-float-card__sub">Google &amp; AI Search discovery</div>
                  </div>
                </div>
              </div>
            </div>

            <button type="button" id="wt-scroll-cue" className="wt-scroll-cue">
              <span className="wt-mouse-wheel" aria-hidden="true"></span>
              SCROLL TO EXPLORE THE JOURNEY
            </button>
          </div>

          
          <div className="wt-stage" data-stage="1">
            <div className="wt-stage-inner">
              <div className="wt-step-card">
                <div className="wt-step-card__kicker">STEP 1 OF 3 &middot; DISCOVERY TO FRONT DESK</div>
                <h2 className="wt-step-card__title">Targeted Patient Acquisition</h2>
                <p className="wt-step-card__desc">
                  Reach people actively searching for treatments across Google Ads, SEO and AI search—guiding high-intent patients straight to your reception desk.
                </p>
                <a href="#" className="btn btn--primary btn--sm" data-wt-next="2">
                  Build Doctor Trust &amp; Authority
                  <svg className="arrow-nudge" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                </a>
                <div className="wt-step-card__hint">SCROLL TO KEEP GOING</div>
              </div>

              <div className="wt-services-dock">
                <div className="wt-services-dock__label">OUR HEALTHCARE MARKETING SOLUTIONS</div>
                <div className="wt-services-dock__grid">
                  <a href="#solutions" className="wt-service-chip">Google Ads &amp; Performance</a>
                  <a href="#solutions" className="wt-service-chip">SEO &amp; AI Search</a>
                  <a href="#solutions" className="wt-service-chip">Social Media Management</a>
                  <a href="#solutions" className="wt-service-chip">Website &amp; Landing Pages</a>
                  <a href="#solutions" className="wt-service-chip">CRM &amp; Enquiry Tracking</a>
                  <a href="#solutions" className="wt-service-chip">Doctor Personal Branding</a>
                </div>
              </div>
            </div>
          </div>

          
          <div className="wt-stage" data-stage="2">
            <div className="wt-stage-inner">
              <div className="wt-review-card">
                <div className="wt-live-rec-badge">
                  <span className="wt-rec-dot" aria-hidden="true"></span>
                  <span>REC &middot; DOCTOR REEL</span>
                  <span className="wt-eq-bars" aria-hidden="true"><span></span><span></span><span></span><span></span></span>
                </div>
                <div className="wt-review-score">
                  <span className="wt-review-score__num">100+</span>
                  <div>
                    <div className="wt-review-stars" aria-label="5 out of 5 rating">
                      <span>&#9733;</span><span>&#9733;</span><span>&#9733;</span><span>&#9733;</span><span>&#9733;</span>
                    </div>
                    <div className="wt-review-google">Hospitals &amp; Clinics Partnered</div>
                  </div>
                </div>
                <div className="wt-trait-pills">
                  <span className="wt-trait-pill">Doctor Reels</span>
                  <span className="wt-trait-pill">Speciality Trust</span>
                  <span className="wt-trait-pill">Reputation</span>
                  <span className="wt-trait-pill">5+ Yrs Experience</span>
                </div>
                <a href="#clients" className="wt-review-link">See how 100+ healthcare brands grow &rarr;</a>
              </div>

              <div className="wt-step-card">
                <div className="wt-step-card__kicker">STEP 2 OF 3 &middot; AUTHORITY &amp; REPUTATION</div>
                <h2 className="wt-step-card__title">Doctor-Led Content That Converts</h2>
                <p className="wt-step-card__desc">
                  Strengthen doctors' digital authority with educational posts, reels, and speciality awareness so your online reputation matches clinical excellence.
                </p>
                <a href="#" className="btn btn--primary btn--sm" data-wt-next="3">
                  See CRM &amp; Enquiry Tracking
                  <svg className="arrow-nudge" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                </a>
                <div className="wt-step-card__hint">SCROLL TO KEEP GOING</div>
              </div>
            </div>
          </div>

          
          <div className="wt-stage" data-stage="3">
            <div className="wt-stage-inner">
              <div className="wt-crm-telemetry">
                <div className="wt-pulse-row">
                  <div>
                    <div style={{ fontSize: "0.68rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "#94A3B8", fontWeight: "700" }}>Live Acquisition Loop</div>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: "0.94rem", fontWeight: "700", color: "#5EEAD4" }}>Enquiry &rarr; Follow-Up &rarr; OPD</div>
                  </div>
                  <svg className="wt-pulse-svg" viewBox="0 0 140 32" fill="none" aria-hidden="true">
                    <path className="wt-pulse-path" d="M2 18 H32 L40 6 L48 27 L56 12 L62 18 H88 L95 4 L102 28 L110 14 L116 18 H138" stroke="#14B8A6" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div className="wt-crm-mini-steps">
                  <span className="wt-crm-dot"></span>
                  <span>Ads &amp; SEO</span>
                  <span>&rarr;</span>
                  <span>Landing UX</span>
                  <span>&rarr;</span>
                  <span>CRM Status</span>
                </div>
              </div>

              <div className="wt-step-card">
                <div className="wt-step-card__kicker">STEP 3 OF 3 &middot; CONVERSION &amp; CRM</div>
                <h2 className="wt-step-card__title">Track Every Patient Enquiry</h2>
                <p className="wt-step-card__desc">
                  Track incoming enquiries, follow-ups, appointment status and campaign ROI through structured CRM systems built for hospitals.
                </p>
                <a href="#" className="btn btn--primary btn--sm" data-wt-next="4">
                  View Growth Audit Summary
                  <svg className="arrow-nudge" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                </a>
                <div className="wt-step-card__hint">SCROLL TO KEEP GOING</div>
              </div>
            </div>
          </div>

          
          <div className="wt-stage" data-stage="4">
            <div className="wt-stage-inner">
              <div className="wt-summary-grid">
                <div>
                  <div className="wt-hero-eyebrow wt-hero-eyebrow--light-bg">360&deg; HEALTHCARE GROWTH SYSTEM</div>
                  <h2 className="wt-summary-serif">
                    Ready to Grow Your Hospital or Clinic?
                    <span className="wt-serif-accent">Get Your Free Growth Audit.</span>
                  </h2>
                  <p className="wt-hero-sub" style={{ marginBottom: "14px" }}>
                    Let's identify what's limiting your digital growth across Google Ads, SEO, website performance and your patient enquiry journey.
                  </p>

                  <div className="wt-summary-checks">
                    <span className="wt-check-item">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                      5+ Years Experience
                    </span>
                    <span className="wt-check-item">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                      100+ Hospitals &amp; Clinics
                    </span>
                    <span className="wt-check-item">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                      360&deg; Growth Solutions
                    </span>
                    <span className="wt-check-item">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                      ROI Performance Focused
                    </span>
                  </div>

                  <div className="wt-hero-actions" style={{ marginBottom: "10px" }}>
                    <a href="#lead-form" className="btn btn--primary" data-scroll-audit>
                      Get Your Free Healthcare Growth Audit
                    </a>
                    <a href="tel:+919975683395" className="btn btn--secondary">
                      Call +91 9975683395
                    </a>
                  </div>
                </div>

                <div className="wt-summary-right">
                  <div className="wt-glass-panel">
                    <div className="wt-review-score" style={{ justifyContent: "flex-start", marginBottom: "10px" }}>
                      <div className="wt-review-stars" style={{ fontSize: "0.95rem" }}>
                        <span>&#9733;</span><span>&#9733;</span><span>&#9733;</span><span>&#9733;</span><span>&#9733;</span>
                      </div>
                      <span style={{ fontFamily: "var(--font-display)", fontWeight: "700", fontSize: "0.9rem", color: "var(--navy-900)" }}>
                        Trusted by 100+ healthcare businesses
                      </span>
                    </div>

                    <div className="wt-testimonial-item">
                      <p className="wt-testimonial-quote">
                        &ldquo;Marketing, technology, websites and automation under one roof—helping healthcare teams turn online searches into measurable enquiries.&rdquo;
                      </p>
                      <div className="wt-testimonial-author">Quickupp Softech Pvt Ltd &middot; Healthcare Growth Partner</div>
                    </div>
                  </div>

                  <div className="wt-info-pair">
                    <div className="wt-glass-panel" style={{ padding: "16px" }}>
                      <div className="wt-info-label">OFFICE ADDRESS</div>
                      <div className="wt-info-value">
                        Office 411, Suratwala Mark Plazzo<br />
                        Hinjewadi, Phase 1, Pune, 4110587
                      </div>
                    </div>
                    <div className="wt-glass-panel" style={{ padding: "16px" }}>
                      <div className="wt-info-label">DIRECT CONTACT</div>
                      <div className="wt-info-value">
                        info@quickuppsoftech.com<br />
                        +91 9975683395
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          
          <div className="wt-progress-dock" role="navigation" aria-label="Walkthrough cinema controls">
            <button
              type="button"
              id="wt-play-btn"
              className="wt-play-btn"
              data-wt-play-toggle
              data-idle-label="Play Film"
              aria-pressed="false"
            >
              <svg className="icon-play" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3" /></svg>
              <svg className="icon-pause" style={{ display: "none" }} width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg>
              <span className="wt-play-label">Play Film</span>
            </button>
            <button type="button" className="wt-step-btn is-current" data-wt-goto="0">01 Overview</button>
            <button type="button" className="wt-step-btn" data-wt-goto="1">02 Discovery</button>
            <button type="button" className="wt-step-btn" data-wt-goto="2">03 Authority</button>
            <button type="button" className="wt-step-btn" data-wt-goto="3">04 CRM</button>
            <button type="button" className="wt-step-btn" data-wt-goto="4">05 Growth</button>
            <a href="#solutions" className="wt-skip-link">Explore Full Sections &darr;</a>
            <div className="wt-timeline-track" aria-hidden="true">
              <div id="wt-timeline-fill" className="wt-timeline-fill"></div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

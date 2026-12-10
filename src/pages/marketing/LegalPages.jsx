import React from 'react';
import { Link } from 'react-router-dom';
import SiteLayout from '../../components/SiteLayout';

export function PrivacyPolicyPage() {
  return (
    <SiteLayout activeNav="legal">
      <main>
<section className="legal-hero">
        <div className="container">
          <Link to="/" className="breadcrumb">&larr; Back to Quickupp Softech Home</Link>
          <div>
            <span className="section-eyebrow" style={{ marginBottom: "10px" }}>Legal Information</span>
          </div>
          <h1 className="legal-title" style={{ marginBottom: "0" }}>Privacy Policy</h1>
          <div className="legal-accent-line" aria-hidden="true"></div>
          <p style={{ maxWidth: "760px", color: "var(--ink-600)", lineHeight: "1.68", marginBottom: "18px" }}>
            At Quickupp Softech, we respect your privacy and are committed to protecting the personal information you share with us. This policy explains how we collect, use, store, process and protect your information when you visit our website or interact with our enquiry forms, landing pages and marketing campaigns.
          </p>
          <div className="legal-meta">
            <span><strong>Effective Date:</strong> November 25, 2026</span>
            <span><strong>Last Updated:</strong> November 25, 2026</span>
            <span><strong>Entity:</strong> Quickupp Softech Pvt Ltd</span>
          </div>
        </div>
      </section>

      <div className="container legal-layout">
        <details id="legal-toc-details" className="legal-toc legal-toc--collapsible" open>
          <summary className="legal-toc__title" style={{ marginBottom: "12px" }}>
            <span>Table of Contents</span>
            <svg className="legal-toc__chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </summary>
          <ul className="legal-toc__list">
            <li><a href="#intro">1. Introduction</a></li>
            <li><a href="#info-collected">2. Information We Collect</a></li>
            <li><a href="#how-used">3. How We Use Your Information</a></li>
            <li><a href="#tracking">4. Cookies &amp; Tracking Technologies</a></li>
            <li><a href="#sharing">5. Sharing of Information</a></li>
            <li><a href="#healthcare-data">6. Healthcare &amp; Sensitive Information</a></li>
            <li><a href="#retention">7. Data Retention</a></li>
            <li><a href="#security">8. Data Security</a></li>
            <li><a href="#rights">9. Your Privacy Rights</a></li>
            <li><a href="#transfers">10. International Data Transfers</a></li>
            <li><a href="#third-party">11. Third-Party Websites</a></li>
            <li><a href="#children">12. Children's Privacy</a></li>
            <li><a href="#changes">13. Changes to This Privacy Policy</a></li>
            <li><a href="#contact">14. Contact Information</a></li>
          </ul>
        </details>

        <article className="legal-content">
          <section id="intro" className="legal-section">
            <h2>1. Introduction</h2>
            <p>Welcome to Quickupp Softech ("Quickupp", "we", "our", or "us").</p>
            <p>
              We value your privacy and are committed to safeguarding personal and business information shared across our website, campaign landing pages, audit enquiry forms, advertisements, and communication channels.
            </p>
            <p>
              This policy explains how information is gathered, stored, utilized, and protected whenever you browse our pages or interact with our marketing campaigns. Submitting an enquiry or using this website confirms your acknowledgment of this Privacy Policy.
            </p>
          </section>

          <section id="info-collected" className="legal-section">
            <h2>2. Information We Collect</h2>
            <p>We may gather information falling under the following categories:</p>

            <h3>A. Personal and Business Information</h3>
            <ul>
              <li>Full name</li>
              <li>Business email address</li>
              <li>Contact phone number</li>
              <li>Hospital or clinic name</li>
              <li>Healthcare business category or medical speciality</li>
              <li>City and business location</li>
              <li>Digital marketing requirements</li>
              <li>Advertising budget or monthly investment range</li>
              <li>Additional details voluntarily entered in enquiry forms</li>
            </ul>

            <h3>B. Technical Information</h3>
            <p>When visiting our site, certain technical diagnostics may be logged automatically, including:</p>
            <ul>
              <li>IP address</li>
              <li>Browser type and version</li>
              <li>Device details and operating system</li>
              <li>Website pages viewed and referral source</li>
              <li>Timestamps of visits and on-site interaction activity</li>
            </ul>

            <h3>C. Advertising and Analytics Information</h3>
            <p>Measurement tools used to evaluate website usability and campaign performance may include:</p>
            <ul>
              <li>Google Analytics 4</li>
              <li>Google Ads Conversion Tracking</li>
              <li>Google Tag Manager</li>
              <li>Meta Pixel and Meta Conversions API (where enabled)</li>
              <li>Additional analytics and attribution tools</li>
            </ul>
            <p>
              Usage of these measurement scripts follows applicable consent requirements and respective platform rules.
            </p>
          </section>

          <section id="how-used" className="legal-section">
            <h2>3. How We Use Your Information</h2>
            <p>Collected data supports legitimate business and operational purposes, including:</p>
            <ul>
              <li>Responding to healthcare growth audit enquiries and consultation requests</li>
              <li>Understanding your hospital or clinic's specific marketing objectives</li>
              <li>Sharing relevant details regarding our digital growth solutions</li>
              <li>Drafting customized marketing proposals, audit findings, and quotations</li>
              <li>Scheduling discovery meetings and strategy consultations</li>
              <li>Following up via phone call, email, or WhatsApp regarding your submission</li>
              <li>Enhancing site speed, UX, and conversion clarity</li>
              <li>Evaluating advertising campaign return and channel attribution</li>
              <li>Organizing client and prospect records inside CRM systems</li>
              <li>Preventing spam, fraudulent traffic, or unauthorized system activity</li>
              <li>Complying with applicable statutory and regulatory duties</li>
            </ul>
            <p>
              Enquiry details are never applied to unrelated promotional outreach unless an appropriate legal ground or explicit consent exists.
            </p>
          </section>

          <section id="tracking" className="legal-section">
            <h2>4. Advertising and Third-Party Tracking Technologies</h2>
            <p>Third-party measurement platforms help us analyze visitor engagement and advertising impact.</p>

            <h3>Google Ads and Google Analytics</h3>
            <ul>
              <li>Measure aggregate website traffic and user flow</li>
              <li>Understand interaction patterns across landing pages</li>
              <li>Record enquiry form submissions and key conversion events</li>
              <li>Assess and improve paid campaign ROI</li>
            </ul>
            <p>Google processes cookies and identifiers under its own privacy policies and applicable consent settings.</p>

            <h3>Meta Pixel and Meta Advertising Tools</h3>
            <ul>
              <li>Track advertising campaign effectiveness</li>
              <li>Measure landing page interactions and form conversions</li>
              <li>Optimize ad delivery and performance reporting where authorized</li>
            </ul>
            <p>
              Our tracking implementations are configured to avoid transmitting sensitive personal health details, clinical diagnoses, or patient records.
            </p>

            <h3>Manage Cookie Preferences</h3>
            <p>
              Visitors can review or update non-essential analytics and advertising cookie preferences at any time via our consent controls or our <Link className="ext-link" to="/cookie-policy">Cookie Policy</Link>.
            </p>
            <p style={{ marginBottom: "14px" }}>
              <button type="button" className="btn btn--secondary btn--sm" data-open-cookie-settings>Manage Cookie Preferences</button>
            </p>

            <h3>Third-Party Platforms</h3>
            <p>
              External providers handle data under their own privacy notices and contractual terms; Quickupp Softech does not govern the independent practices of those external platforms.
            </p>
          </section>

          <section id="sharing" className="legal-section">
            <h2>5. How We Share Your Information</h2>
            <p><strong>Quickupp Softech does not sell personal information to third parties.</strong></p>
            <p>Information may be shared strictly as needed to operate our business with trusted service partners, such as:</p>
            <ul>
              <li>CRM and lead management systems</li>
              <li>Web hosting and cloud infrastructure providers</li>
              <li>Email, telephony, and messaging communication tools</li>
              <li>Analytics and advertising measurement platforms</li>
              <li>Technology and workflow automation vendors</li>
              <li>Professional advisors or legal authorities when legally mandated</li>
            </ul>
            <p>
              Such partners process data solely for authorized service, legal, or operational purposes under confidentiality obligations and may not independently repurpose your information.
            </p>
          </section>

          <section id="healthcare-data" className="legal-section">
            <h2>6. Healthcare Information and Sensitive Data</h2>
            <div className="legal-callout">
              <strong>Important Notice:</strong> This website is intended strictly for business enquiries from hospitals, clinics, diagnostic centres, and healthcare professionals. Please do <strong>not</strong> submit sensitive patient health data through our forms.
            </div>
            <p>Specifically, do not send or upload:</p>
            <ul>
              <li>Patient medical histories or clinical files</li>
              <li>Patient identities linked to health conditions</li>
              <li>Diagnoses, procedures, or treatment notes</li>
              <li>Prescription details</li>
              <li>Diagnostic scans or laboratory test reports</li>
              <li>Any protected or sensitive patient health information</li>
            </ul>
            <p>
              We do not collect patient health records via marketing enquiry forms and do not intentionally forward protected health data to Google Ads, Meta Pixel, or measurement vendors.
            </p>
          </section>

          <section id="retention" className="legal-section">
            <h2>7. Data Retention</h2>
            <p>Personal and business enquiry records are retained only for as long as reasonably required to:</p>
            <ul>
              <li>Answer enquiries and conduct requested consultations</li>
              <li>Maintain active business correspondence</li>
              <li>Deliver contracted marketing and technology services</li>
              <li>Satisfy accounting, tax, and compliance obligations</li>
              <li>Resolve disputes and safeguard legitimate business interests</li>
            </ul>
            <p>
              Once data is no longer needed, it is securely deleted, anonymized, or archived subject to applicable law.
            </p>
          </section>

          <section id="security" className="legal-section">
            <h2>8. Data Security</h2>
            <p>
              We maintain appropriate technical and organizational safeguards—such as role-based access controls, permission restrictions, encrypted hosting, and internal handling procedures—to protect stored records from unauthorized access, alteration, disclosure, or loss. While we strive to safeguard all data, no online transmission or storage infrastructure can guarantee absolute security.
            </p>
          </section>

          <section id="rights" className="legal-section">
            <h2>9. Your Privacy Rights</h2>
            <p>Depending on applicable local regulations, you may have the right to:</p>
            <ul>
              <li>Request access to personal information held about you</li>
              <li>Request correction of inaccurate or incomplete details</li>
              <li>Request deletion of your personal data</li>
              <li>Withdraw consent at any time where processing relies on consent</li>
              <li>Object to or restrict specific processing activities</li>
              <li>Request clarification on how your data is handled</li>
              <li>File a privacy complaint with a relevant regulatory authority</li>
            </ul>
            <p>To exercise any of these rights, reach out using the contact information listed below.</p>
          </section>

          <section id="transfers" className="legal-section">
            <h2>10. International Data Transfers</h2>
            <p>
              Because Quickupp Softech utilizes cloud software providers and infrastructure partners across multiple regions, enquiry and analytics data may be processed or stored outside your country of residence. Where applicable, we adopt safeguards to support compliance with relevant data protection standards.
            </p>
          </section>

          <section id="third-party" className="legal-section">
            <h2>11. Third-Party Websites</h2>
            <p>
              Our site may link to external websites or partner platforms. We hold no responsibility for the content, security, or privacy practices of external sites and encourage visitors to inspect their respective policies before providing data.
            </p>
          </section>

          <section id="children" className="legal-section">
            <h2>12. Children's Privacy</h2>
            <p>
              Our website and services are intended for businesses and adults acting on behalf of organizations, and are not directed toward individuals under 18. We do not knowingly collect personal data from minors.
            </p>
          </section>

          <section id="changes" className="legal-section">
            <h2>13. Changes to This Privacy Policy</h2>
            <p>
              Quickupp Softech may update this Privacy Policy periodically to reflect updates in our business practices, measurement tools, or applicable privacy requirements. Whenever material updates are posted on this page, the revised <strong>Last Updated</strong> date at the top will be updated accordingly.
            </p>
          </section>

          <section id="contact" className="legal-section">
            <h2>14. Contact Information</h2>
            <p>For questions or concerns regarding this Privacy Policy or your personal information, please contact:</p>
            <div className="legal-contact-card">
              <p><strong>Quickupp Softech Pvt Ltd</strong></p>
              <p>Email: <a className="ext-link" href="mailto:info@quickuppsoftech.com">info@quickuppsoftech.com</a></p>
              <p>Phone: <a className="ext-link" href="tel:+919975683395">+91 9975683395</a></p>
              <p>Website: <a className="ext-link" href="https://www.quickuppsoftech.com" target="_blank" rel="noopener noreferrer">www.quickuppsoftech.com</a></p>
              <p>Business Address: Office 411, Suratwala Mark Plazzo, Hinjewadi, Phase 1, Pune, Maharashtra.</p>
            </div>
          </section>
        </article>
      </div>

      <section className="section section--clinical" style={{ paddingBlock: "54px" }} aria-labelledby="privacy-question-heading">
        <div className="container">
          <div className="clients-cta-band" style={{ background: "#FFFFFF" }}>
            <div>
              <h2 id="privacy-question-heading" style={{ fontSize: "1.35rem", fontWeight: "800", color: "var(--navy-900)", marginBottom: "6px" }}>
                Have a Privacy-Related Question?
              </h2>
              <p style={{ fontSize: "0.94rem", color: "var(--ink-600)" }}>
                If you have questions about how your information is collected or used, contact our team.
              </p>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              <a href="mailto:info@quickuppsoftech.com" className="btn btn--primary">Email Our Team (info@quickuppsoftech.com)</a>
              <Link to="/contact" className="btn btn--secondary">Contact Us</Link>
            </div>
          </div>
        </div>
      </section>
      </main>
    </SiteLayout>
  );
}

export function TermsPage() {
  return (
    <SiteLayout activeNav="legal">
      <main>
<section className="legal-hero">
        <div className="container">
          <Link to="/" className="breadcrumb">&larr; Back to Quickupp Softech Home</Link>
          <div>
            <span className="section-eyebrow" style={{ marginBottom: "10px" }}>Legal Information</span>
          </div>
          <h1 className="legal-title" style={{ marginBottom: "0" }}>Terms &amp; Conditions</h1>
          <div className="legal-accent-line" aria-hidden="true"></div>
          <p style={{ maxWidth: "760px", color: "var(--ink-600)", lineHeight: "1.68", marginBottom: "18px" }}>
            These Terms &amp; Conditions govern your access to and use of the Quickupp Softech website, landing pages, enquiry forms and related online services. Please read these terms carefully before using our website or submitting an enquiry.
          </p>
          <div className="legal-meta">
            <span><strong>Effective Date:</strong> November 25, 2026</span>
            <span><strong>Last Updated:</strong> November 25, 2026</span>
            <span><strong>Contracting Entity:</strong> Quickupp Softech Pvt Ltd</span>
          </div>
        </div>
      </section>

      <div className="container legal-layout">
        <details id="legal-toc-details" className="legal-toc legal-toc--collapsible" open>
          <summary className="legal-toc__title" style={{ marginBottom: "12px" }}>
            <span>Table of Contents</span>
            <svg className="legal-toc__chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </summary>
          <ul className="legal-toc__list">
            <li><a href="#t-intro">1. Introduction</a></li>
            <li><a href="#t-about">2. About Quickupp Softech</a></li>
            <li><a href="#t-usage">3. Website Usage</a></li>
            <li><a href="#t-enquiries">4. Enquiries and Consultations</a></li>
            <li><a href="#t-disclaimer">5. Marketing Services &amp; Performance Disclaimer</a></li>
            <li><a href="#t-platforms">6. Advertising Platform Policies</a></li>
            <li><a href="#t-healthcare">7. Healthcare Advertising Disclaimer</a></li>
            <li><a href="#t-ip">8. Intellectual Property</a></li>
            <li><a href="#t-thirdparty">9. Third-Party Services</a></li>
            <li><a href="#t-liability">10. Limitation of Liability</a></li>
            <li><a href="#t-indemnity">11. Indemnification</a></li>
            <li><a href="#t-privacy">12. Privacy</a></li>
            <li><a href="#t-modifications">13. Modifications to These Terms</a></li>
            <li><a href="#t-law">14. Governing Law and Jurisdiction</a></li>
            <li><a href="#t-contact">15. Contact Information</a></li>
          </ul>
        </details>

        <article className="legal-content">
          <section id="t-intro" className="legal-section">
            <h2>1. Introduction</h2>
            <p>Welcome to Quickupp Softech.</p>
            <p>
              These Terms and Conditions govern your visit to and interaction with our website, dedicated landing pages, growth audit enquiry forms, and associated digital services. By accessing this site or sending an enquiry, you accept these terms; if you disagree with any part, please discontinue use of the site.
            </p>
          </section>

          <section id="t-about" className="legal-section">
            <h2>2. About Quickupp Softech</h2>
            <p>Quickupp Softech delivers digital marketing, web engineering, and growth systems, encompassing:</p>
            <ul>
              <li>Google Ads and performance marketing</li>
              <li>Meta Ads and social media advertising</li>
              <li>Search Engine Optimization (SEO)</li>
              <li>Local SEO and Google Business Profile optimization</li>
              <li>AI Search Optimization (AEO/GEO)</li>
              <li>Social Media Management</li>
              <li>Website and landing page development</li>
              <li>Healthcare marketing solutions</li>
              <li>CRM and enquiry tracking automation</li>
              <li>Online Reputation Management</li>
              <li>Doctor personal branding</li>
            </ul>
            <p>
              Our solutions help hospitals, clinics, diagnostic centres, and healthcare practitioners elevate digital credibility and patient acquisition effectiveness.
            </p>
          </section>

          <section id="t-usage" className="legal-section">
            <h2>3. Website Usage</h2>
            <p>You agree to access and use this website strictly for lawful business purposes and must refrain from:</p>
            <ul>
              <li>Entering false, misleading, or fabricated contact or business details</li>
              <li>Conducting fraudulent, deceptive, or unauthorized actions</li>
              <li>Probing or attempting unauthorized access into our servers or systems</li>
              <li>Impairing website availability, performance, or security</li>
              <li>Uploading harmful scripts, malware, or malicious payloads</li>
              <li>Abusing audit forms or communication channels for spam</li>
              <li>Using the site in breach of applicable statutes or regulations</li>
            </ul>
            <p>We reserve the right to restrict or block access for users violating these usage standards.</p>
          </section>

          <section id="t-enquiries" className="legal-section">
            <h2>4. Enquiries and Consultations</h2>
            <p>When submitting an audit or consultation form on this website, you confirm that:</p>
            <ul>
              <li>All provided details are accurate and complete</li>
              <li>You have authorization to submit the enquiry on behalf of the organization</li>
              <li>Your submission represents a genuine business inquiry</li>
              <li>Quickupp Softech may contact you regarding the requested services</li>
            </ul>
            <p>
              Filling out an enquiry form does not establish a binding service contract or guarantee project acceptance. Paid engagements are governed exclusively by a separate signed proposal, quotation, or formal service agreement.
            </p>
          </section>

          <section id="t-disclaimer" className="legal-section">
            <h2>5. Marketing Services and Performance Disclaimer</h2>
            <p>
              Quickupp Softech applies reasonable professional expertise to plan, manage, and optimize digital growth campaigns. However, digital marketing outcomes cannot be guaranteed, and we make no promises regarding:
            </p>
            <ul>
              <li>A fixed volume of leads or patient enquiries</li>
              <li>Guaranteed appointment bookings or hospital footfall</li>
              <li>Specific revenue targets or business expansion metrics</li>
              <li>Guaranteed placement or rankings on Google Search</li>
              <li>Guaranteed ad impressions, clicks, or return on ad spend (ROAS)</li>
              <li>Continuous, uninterrupted approval or serving of advertisements</li>
            </ul>
            <p>
              Actual campaign performance varies depending on local competition, geography, media budgets, seasonal demand, website UX, treatment pricing, and the client's internal front-desk follow-up speed.
            </p>
          </section>

          <section id="t-platforms" className="legal-section">
            <h2>6. Advertising Platform Policies</h2>
            <p>
              Managed advertising campaigns rely on external ad ecosystems including Google Ads, Google Analytics, Meta Ads (Facebook &amp; Instagram), and related measurement tools. All campaigns remain governed by each platform's own policies and review systems.
            </p>
            <p>Quickupp Softech does not control external platform actions, including:</p>
            <ul>
              <li>Advertisement approvals, disapprovals, or policy restrictions</li>
              <li>Ad account suspensions or verification holds</li>
              <li>Search or feed algorithm updates</li>
              <li>Auction competition and cost-per-click fluctuations</li>
              <li>Modifications to platform compliance rules or audience targeting capabilities</li>
            </ul>
            <p>
              Clients must supply truthful business records and all legally required medical registrations, licenses, or certifications needed for advertising verification.
            </p>
          </section>

          <section id="t-healthcare" className="legal-section">
            <h2>7. Healthcare Advertising Disclaimer</h2>
            <p>
              Healthcare marketing carries heightened clinical and regulatory responsibility. Hospitals, clinics, and practitioners remain solely accountable for ensuring promotional claims, treatment information, and advertisements comply with applicable healthcare legislation, medical council ethics, and advertising codes.
            </p>
            <p>Quickupp Softech does not offer medical advice or independently verify clinical efficacy claims. Clients must verify that:</p>
            <ul>
              <li>All medical statements are factual and properly substantiated</li>
              <li>Treatment explanations are clear and non-misleading</li>
              <li>Doctor credentials, degrees, and affiliations are stated accurately</li>
              <li>Patient testimonials, photos, or videos have explicit written consent</li>
              <li>Patient identities and clinical records remain confidential</li>
              <li>Campaign assets obtain required clinical or compliance sign-off</li>
              <li>Ads meet Google, Meta, and local healthcare advertising standards</li>
            </ul>
            <p>We reserve the right to decline or request revisions to materials that appear non-compliant.</p>
          </section>

          <section id="t-ip" className="legal-section">
            <h2>8. Intellectual Property</h2>
            <p>
              All website materials—including written copy, layouts, graphics, SVG artwork, logos, and branding elements—are owned by or licensed to Quickupp Softech unless explicitly stated otherwise and may not be copied, modified, or commercially exploited without prior written authorization. Materials owned by clients remain their property under the applicable service agreement.
            </p>
          </section>

          <section id="t-thirdparty" className="legal-section">
            <h2>9. Third-Party Services</h2>
            <p>
              Our workflows and websites may connect with external ad networks, hosting infrastructure, analytics suites, CRM software, and messaging providers. Each third-party provider is governed by its own terms and privacy policies, and Quickupp Softech is not liable for external service outages, policy shifts, or third-party decisions.
            </p>
          </section>

          <section id="t-liability" className="legal-section">
            <h2>10. Limitation of Liability</h2>
            <p>
              To the fullest extent permitted by applicable law, Quickupp Softech shall not be liable for indirect, incidental, special, or consequential losses resulting from site usage or reliance on general informational material published here. While we strive for smooth operation, we do not warrant uninterrupted, error-free availability. Nothing in these terms excludes liability that cannot legally be waived.
            </p>
          </section>

          <section id="t-indemnity" className="legal-section">
            <h2>11. Indemnification</h2>
            <p>
              To the extent allowed by law, you agree to indemnify and hold Quickupp Softech, its directors, employees, and representatives harmless against claims, damages, or liabilities arising out of your misuse of this site, breach of these Terms, submission of inaccurate or unauthorized data, violation of laws, or infringement of third-party intellectual property.
            </p>
          </section>

          <section id="t-privacy" className="legal-section">
            <h2>12. Privacy</h2>
            <p>
              Your interaction with this website is also subject to our <Link className="ext-link" to="/privacy-policy">Privacy Policy</Link> and <Link className="ext-link" to="/cookie-policy">Cookie Policy</Link>, which explain data collection, consent preferences, and safeguards.
            </p>
          </section>

          <section id="t-modifications" className="legal-section">
            <h2>13. Modifications to These Terms</h2>
            <p>
              Quickupp Softech may revise these Terms and Conditions periodically. Updated versions take effect when posted on this page with an updated "Last Updated" date; continued use constitutes acceptance to the extent permitted by law.
            </p>
          </section>

          <section id="t-law" className="legal-section">
            <h2>14. Governing Law and Jurisdiction</h2>
            <p>
              These Terms and Conditions are governed by applicable Indian law, subject to mandatory consumer or statutory protections.
            </p>
            <div className="legal-contact-card">
              <p><strong>Contracting Entity:</strong> Quickupp Softech Pvt Ltd</p>
              <p><strong>Jurisdiction:</strong> Pune, Maharashtra</p>
            </div>
          </section>

          <section id="t-contact" className="legal-section">
            <h2>15. Contact Information</h2>
            <p>For questions regarding these Terms and Conditions, please contact:</p>
            <div className="legal-contact-card">
              <p><strong>Quickupp Softech</strong></p>
              <p>Email: <a className="ext-link" href="mailto:info@quickuppsoftech.com">info@quickuppsoftech.com</a></p>
              <p>Website: <a className="ext-link" href="https://www.quickuppsoftech.com" target="_blank" rel="noopener noreferrer">www.quickuppsoftech.com</a></p>
              <p>Contact: <a className="ext-link" href="tel:+919975683395">+91 9975683395</a></p>
              <p>Business Address: Office 411, Suratwala Mark Plazzo, Hinjewadi, Phase 1, Pune, Maharashtra.</p>
            </div>
          </section>
        </article>
      </div>

      <section className="section section--clinical" style={{ paddingBlock: "54px" }} aria-labelledby="terms-cta-heading">
        <div className="container">
          <div className="clients-cta-band" style={{ background: "#FFFFFF" }}>
            <div>
              <h2 id="terms-cta-heading" style={{ fontSize: "1.35rem", fontWeight: "800", color: "var(--navy-900)", marginBottom: "6px" }}>
                Need More Information?
              </h2>
              <p style={{ fontSize: "0.94rem", color: "var(--ink-600)" }}>
                For questions about our website terms, services or business enquiries, contact the Quickupp Softech team.
              </p>
            </div>
            <Link to="/contact" className="btn btn--primary">Contact Our Team</Link>
          </div>
        </div>
      </section>
      </main>
    </SiteLayout>
  );
}

export function CookiePolicyPage() {
  return (
    <SiteLayout activeNav="legal">
      <main>
<section className="legal-hero">
        <div className="container">
          <Link to="/" className="breadcrumb">&larr; Back to Quickupp Softech Home</Link>
          <h1 className="legal-title">Cookie Policy</h1>
          <div className="legal-meta">
            <span><strong>Effective Date:</strong> November 25, 2026</span>
            <span><strong>Last Updated:</strong> November 25, 2026</span>
            <span><strong>Entity:</strong> Quickupp Softech Pvt Ltd</span>
          </div>
        </div>
      </section>

      <div className="container legal-layout">
        <aside className="legal-toc" aria-label="Table of contents">
          <div className="legal-toc__title">Contents</div>
          <ul className="legal-toc__list">
            <li><a href="#c-intro">1. Introduction</a></li>
            <li><a href="#c-what">2. What Are Cookies?</a></li>
            <li><a href="#c-types">3. Types of Cookies We Use</a></li>
            <li><a href="#c-thirdparty">4. Third-Party Technologies</a></li>
            <li><a href="#c-usage">5. How We Use Cookies</a></li>
            <li><a href="#c-choices">6. Cookie Consent &amp; Choices</a></li>
            <li><a href="#c-browser">7. Browser Management</a></li>
            <li><a href="#c-consentmode">8. Advertising &amp; Consent Mode</a></li>
            <li><a href="#c-retention">9. Data Retention</a></li>
            <li><a href="#c-intl">10. International Visitors</a></li>
            <li><a href="#c-updates">11. Updates to Policy</a></li>
            <li><a href="#c-contact">12. Contact Us</a></li>
          </ul>
        </aside>

        <article className="legal-content">
          <section id="c-intro" className="legal-section">
            <h2>1. Introduction</h2>
            <p>
              This Cookie Policy describes how Quickupp Softech ("Quickupp", "we", "our", or "us") deploys cookies and related measurement technologies across our website.
            </p>
            <p>
              Cookies, tags, and local browser storage help maintain site functionality, analyze traffic patterns, evaluate marketing performance, and tailor your browsing experience. Please read this notice alongside our <Link className="ext-link" to="/privacy-policy">Privacy Policy</Link>.
            </p>
          </section>

          <section id="c-what" className="legal-section">
            <h2>2. What Are Cookies?</h2>
            <p>
              Cookies are compact text files saved on your computer or mobile device when visiting websites, enabling the site to recognize your browser and retain session details or settings. Alongside standard cookies, we may also utilize:
            </p>
            <ul>
              <li>Tracking pixels</li>
              <li>Browser local/session storage</li>
              <li>Advertising identifiers</li>
              <li>Analytics tags</li>
              <li>Conversion attribution scripts</li>
            </ul>
            <p>These tools may be managed directly by Quickupp Softech or by authorized external measurement partners.</p>
          </section>

          <section id="c-types" className="legal-section">
            <h2>3. Types of Cookies We Use</h2>

            <h3>A. Strictly Necessary Cookies</h3>
            <p>Essential for core technical operation and cannot generally be turned off via preference settings without impairing site usability. They support:</p>
            <ul>
              <li>Website security and integrity</li>
              <li>Page routing and navigation</li>
              <li>Session persistence</li>
              <li>Core interactive controls</li>
              <li>Spam and fraud prevention</li>
            </ul>

            <h3>B. Analytics and Performance Cookies</h3>
            <p>Used to evaluate how visitors navigate our website—such as through Google Analytics 4—to understand:</p>
            <ul>
              <li>Aggregate visitor volumes</li>
              <li>Traffic channels and referral sources</li>
              <li>Pages viewed and scroll engagement</li>
              <li>Browser, screen, and device types</li>
              <li>Loading speed and site performance</li>
            </ul>

            <h3>C. Advertising and Marketing Cookies</h3>
            <p>Used to gauge ad campaign impact and attribute audit requests across platforms including:</p>
            <ul>
              <li><strong>Google Ads:</strong> Conversion tracking, campaign attribution, ad performance measurement, and effectiveness reporting.</li>
              <li><strong>Meta Pixel:</strong> Website interaction measurement, enquiry conversion tracking, and campaign performance reporting.</li>
            </ul>
            <p>All advertising scripts respect platform rules and regional consent requirements.</p>

            <h3>D. Functional Cookies</h3>
            <p>Allow the site to remember user choices—such as cookie preferences, language settings, or layout preferences—to provide a smoother experience.</p>
          </section>

          <section id="c-thirdparty" className="legal-section">
            <h2>4. Third-Party Cookies and Technologies</h2>
            <p>Our website may integrate third-party measurement and infrastructure providers including:</p>
            <ul>
              <li>Google Analytics</li>
              <li>Google Ads</li>
              <li>Google Tag Manager</li>
              <li>Meta Pixel</li>
              <li>Web hosting providers</li>
              <li>Additional authorized analytics or ad partners</li>
            </ul>
            <p>These services process information under their own respective policies:</p>
            <ul>
              <li>Google Privacy Policy: <a className="ext-link" href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">https://policies.google.com/privacy</a></li>
              <li>Google Advertising: <a className="ext-link" href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">https://policies.google.com/technologies/ads</a></li>
              <li>Meta Privacy Policy: <a className="ext-link" href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener noreferrer">https://www.facebook.com/privacy/policy/</a></li>
              <li>Meta Business Tools: <a className="ext-link" href="https://www.facebook.com/legal/technology_terms" target="_blank" rel="noopener noreferrer">https://www.facebook.com/legal/technology_terms</a></li>
            </ul>
          </section>

          <section id="c-usage" className="legal-section">
            <h2>5. How We Use Cookies</h2>
            <p>We employ cookies and tracking tags to:</p>
            <ul>
              <li>Ensure dependable site functionality and navigation</li>
              <li>Protect against abuse and strengthen security</li>
              <li>Measure visitor engagement and page performance</li>
              <li>Attribute advertising conversions and campaign ROI</li>
              <li>Remember consent choices and user preferences</li>
              <li>Continuously refine website messaging and usability</li>
            </ul>
            <p>
              <strong>Sensitive Data Safeguard:</strong> We never intentionally use tracking pixels or advertising cookies to gather or transmit protected patient medical information.
            </p>
          </section>

          <section id="c-choices" className="legal-section">
            <h2>6. Cookie Consent and Your Choices</h2>
            <p>
              On your first visit, a cookie notice allows you to accept all cookies, reject non-essential cookies, or customize granular preferences across analytics and advertising categories. Strictly necessary cookies remain active for baseline functionality and security.
            </p>
            <p>You can update or withdraw your consent settings anytime using the button below or via the footer Cookie Settings link:</p>
            <p style={{ marginTop: "14px" }}>
              <button type="button" className="btn btn--primary btn--sm" data-open-cookie-settings>
                Manage Cookie Settings
              </button>
            </p>
          </section>

          <section id="c-browser" className="legal-section">
            <h2>7. Managing Cookies Through Your Browser</h2>
            <p>Most web browsers provide settings allowing you to view stored cookies, clear existing cookies, block specific cookies, restrict third-party cookies, or enable notifications before cookies are written. Disabling essential cookies may impact certain site interactions.</p>
          </section>

          <section id="c-consentmode" className="legal-section">
            <h2>8. Advertising Measurement and Consent</h2>
            <p>
              Where applicable, we implement Google Consent Mode alongside Google Ads conversion tracking and Google Analytics 4. Consent Mode signals your chosen privacy preferences so Google tags adjust storage and measurement behavior accordingly—it complements, rather than replaces, our cookie consent controls.
            </p>
          </section>

          <section id="c-retention" className="legal-section">
            <h2>9. Data Retention</h2>
            <p>
              Session cookies expire automatically when your browser closes, whereas persistent cookies stay active for a defined retention period or until manually cleared. Third-party cookie durations are governed by their respective platforms.
            </p>
          </section>

          <section id="c-intl" className="legal-section">
            <h2>10. International Visitors</h2>
            <p>
              Visitors accessing our website from outside India may be covered by distinct regional privacy rules; we aim to provide transparent cookie disclosures and consent options aligned with applicable legal standards.
            </p>
          </section>

          <section id="c-updates" className="legal-section">
            <h2>11. Updates to This Cookie Policy</h2>
            <p>
              We may revise this Cookie Policy as our website technologies, analytics platforms, or regulatory obligations evolve. Revisions appear on this page with an updated "Last Updated" date.
            </p>
          </section>

          <section id="c-contact" className="legal-section">
            <h2>12. Contact Us</h2>
            <p>For questions regarding this Cookie Policy or your privacy choices, contact:</p>
            <div className="legal-contact-card">
              <p><strong>Quickupp Softech</strong></p>
              <p>Email: <a className="ext-link" href="mailto:info@quickuppsoftech.com">info@quickuppsoftech.com</a></p>
              <p>Phone: <a className="ext-link" href="tel:+919975683395">+91 9975683395</a></p>
              <p>Website: <a className="ext-link" href="https://www.quickuppsoftech.com" target="_blank" rel="noopener noreferrer">www.quickuppsoftech.com</a></p>
              <p>Business Address: Office 411, Suratwala Mark Plazzo, Hinjewadi, Phase 1, Pune, 4110587</p>
            </div>
          </section>
        </article>
      </div>
      </main>
    </SiteLayout>
  );
}

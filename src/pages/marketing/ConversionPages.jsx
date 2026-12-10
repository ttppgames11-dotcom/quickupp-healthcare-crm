import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import SiteLayout from '../../components/SiteLayout';
import LeadAuditForm from '../../components/LeadAuditForm';

export function FreeAuditPage() {
  return (
    <SiteLayout activeNav="free-audit">
      <main>
        <section className="page-hero">
          <div className="container" style={{ display: 'flex', alignItems: 'center', gap: 40, flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 340px' }}>
              <span className="section-eyebrow section-eyebrow--dark">FREE GROWTH AUDIT</span>
              <h1 className="section-heading section-heading--white">Identify What&apos;s Limiting Your Patient Enquiries.</h1>
              <p className="section-subtitle section-subtitle--light" style={{ maxWidth: 660 }}>
                Request a personalized audit covering your Google Ads targeting, SEO &amp; AI Search visibility, landing pages, and CRM enquiry tracking.
              </p>
            </div>
            <div style={{ flex: '0 0 auto' }}>
              <img src="/assets/img/hero-free-audit.png" alt="Healthcare Growth Audit" style={{ width: 340, maxWidth: '100%', height: 220, objectFit: 'cover', borderRadius: 14, boxShadow: '0 4px 24px rgba(0,0,0,0.10)' }} />
            </div>
          </div>
        </section>
        <section className="section">
          <div className="container lead-grid">
            <div>
              <div className="lead-offer-card">
                <span className="lead-offer-card__eyebrow">Complimentary Audit Scope</span>
                <h2 className="lead-offer-card__title">Practical, Non-Pushy Healthcare Growth Review</h2>
                <ul className="audit-checklist">
                  <li>Speciality search visibility check in your city</li>
                  <li>Website enquiry journey &amp; mobile friction audit</li>
                  <li>Advertising budget allocation &amp; keyword intent review</li>
                  <li>CRM lead follow-up &amp; call tracking recommendations</li>
                </ul>
              </div>
            </div>
            <LeadAuditForm />
          </div>
        </section>
      </main>
    </SiteLayout>
  );
}

import { crmFetch } from '../../crm/crmApi';

export function BookCallPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', clinic: '', date: '', time: '11:00 AM', topic: 'Complete Healthcare Growth' });
  const [busy, setBusy] = useState(false);
  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    let ref = '';
    try {
      const r = await crmFetch('/api/public/enquiry', {
        method: 'POST',
        body: JSON.stringify({
          full_name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          clinic_type: form.clinic.trim(),
          service: form.topic,
          source: 'Strategy Call Booking',
          preferred_slot: `${form.date} @ ${form.time}`,
        }),
      });
      if (r.ok) {
        const d = await r.json();
        ref = d.lead_ref || '';
      }
    } catch { /* ignore */ }
    setBusy(false);
    const q = new URLSearchParams({ type: 'call', name: form.name, clinic: form.clinic, service: form.topic });
    if (ref) q.set('ref', ref);
    navigate(`/thank-you?${q.toString()}`);
  };
  return (
    <SiteLayout activeNav="book-call">
      <main>
        <section className="page-hero">
          <div className="container" style={{ display: 'flex', alignItems: 'center', gap: 40, flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 340px' }}>
              <span className="section-eyebrow section-eyebrow--dark">STRATEGY CONSULTATION</span>
              <h1 className="section-heading section-heading--white">Schedule a One-to-One Healthcare Strategy Call.</h1>
              <p className="section-subtitle section-subtitle--light" style={{ maxWidth: 640 }}>
                Speak directly with our healthcare marketing and CRM technology team to review your growth goals.
              </p>
            </div>
            <div style={{ flex: '0 0 auto' }}>
              <img src="/assets/img/hero-book-call.png" alt="Book a Strategy Call" style={{ width: 340, maxWidth: '100%', height: 220, objectFit: 'cover', borderRadius: 14, boxShadow: '0 4px 24px rgba(0,0,0,0.10)' }} />
            </div>
          </div>
        </section>
        <section className="section">
          <div className="container" style={{ maxWidth: 680 }}>
            <div className="form-card">
              <h2 className="form-card__title">Preferred Discussion Slot</h2>
              <form className="audit-form" onSubmit={onSubmit}>
                <div className="form-row-2">
                  <div className="form-field"><label className="form-label">Full Name *</label><input className="form-input" required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} /></div>
                  <div className="form-field"><label className="form-label">Business Email *</label><input type="email" className="form-input" required value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} /></div>
                </div>
                <div className="form-row-2">
                  <div className="form-field"><label className="form-label">Phone Number *</label><input type="tel" className="form-input" required value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} /></div>
                  <div className="form-field"><label className="form-label">Hospital / Clinic Name *</label><input className="form-input" required value={form.clinic} onChange={(e) => setForm((p) => ({ ...p, clinic: e.target.value }))} /></div>
                </div>
                <div className="form-row-2">
                  <div className="form-field"><label className="form-label">Preferred Date *</label><input type="date" className="form-input" required value={form.date} onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))} /></div>
                  <div className="form-field">
                    <label className="form-label">Preferred Time Slot</label>
                    <select className="form-select" value={form.time} onChange={(e) => setForm((p) => ({ ...p, time: e.target.value }))}>
                      <option>11:00 AM</option><option>02:00 PM</option><option>04:30 PM</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={busy}>
                  {busy ? 'Recording Booking in CRM...' : 'Request Strategy Call Confirmation'}
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>
    </SiteLayout>
  );
}

export function ThankYouPage() {
  const [params] = useSearchParams();
  const type = params.get('type') === 'call' ? 'Strategy Call Request' : 'Healthcare Growth Audit Request';
  const name = params.get('name') || 'Healthcare Leader';
  const leadRef = params.get('ref') || '';
  return (
    <SiteLayout activeNav="contact">
      <main className="section">
        <div className="container" style={{ maxWidth: 680, textAlign: 'center' }}>
          <div className="form-card">
            <span className="section-eyebrow section-eyebrow--teal">Submission Confirmed</span>
            <h1 className="section-heading">Thank You, {name}!</h1>
            <p className="section-subtitle" style={{ marginInline: 'auto', marginBottom: 16 }}>
              Your <strong>{type}</strong> has been logged directly into our CRM pipeline. Our healthcare growth team will review your requirements and reach out shortly.
            </p>
            {leadRef && (
              <div style={{ marginBottom: 20 }}>
                <span className="crm-id-code" style={{ fontSize: '0.9rem', padding: '6px 12px' }}>CRM Reference ID: {leadRef}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/" className="btn btn--primary">Return Home</Link>
              <Link to="/crm-login" className="btn btn--teal">View Lead in CRM Workspace &rarr;</Link>
            </div>
          </div>
        </div>
      </main>
    </SiteLayout>
  );
}

export function ContactPage() {
  return (
    <SiteLayout activeNav="contact">
      <main>
        <section className="page-hero">
          <div className="container" style={{ display: 'flex', alignItems: 'center', gap: 40, flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 340px' }}>
              <span className="section-eyebrow section-eyebrow--dark">LET&apos;S CONNECT</span>
              <h1 className="section-heading section-heading--white">Let&apos;s Talk About Growing Your Healthcare Business.</h1>
              <p className="section-subtitle section-subtitle--light" style={{ maxWidth: 680 }}>
                Whether you manage a hospital, speciality clinic, diagnostic centre, or medical practice, our team is ready to understand your goals.
              </p>
            </div>
            <div style={{ flex: '0 0 auto' }}>
              <img src="/assets/img/hero-contact-us.png" alt="Contact Quickupp Softech" style={{ width: 340, maxWidth: '100%', height: 220, objectFit: 'cover', borderRadius: 14, boxShadow: '0 4px 24px rgba(0,0,0,0.10)' }} />
            </div>
          </div>
        </section>

        <section className="section section--clinical">
          <div className="container">
            <div className="approach-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginBottom: 34 }}>
              <div className="form-card"><span className="tag-pill">Call Us</span><h2 style={{ fontSize: '1.1rem', margin: '10px 0 6px' }}><a href="tel:+919975683395">+91 9975683395</a></h2><p style={{ fontSize: '0.86rem', color: 'var(--ink-600)' }}>Speak with our team about your requirements.</p></div>
              <div className="form-card"><span className="tag-pill">Email Us</span><h2 style={{ fontSize: '1.1rem', margin: '10px 0 6px' }}><a href="mailto:info@quickuppsoftech.com">info@quickuppsoftech.com</a></h2><p style={{ fontSize: '0.86rem', color: 'var(--ink-600)' }}>Send us your project or CRM enquiry.</p></div>
              <div className="form-card"><span className="tag-pill">Visit Office</span><h2 style={{ fontSize: '1.05rem', margin: '10px 0 6px' }}>Pune, Maharashtra</h2><p style={{ fontSize: '0.84rem', color: 'var(--ink-600)' }}>Office 411, Suratwala Mark Plazzo, Hinjewadi Phase 1.</p></div>
              <div className="form-card"><span className="tag-pill">Strategy Call</span><h2 style={{ fontSize: '1.1rem', margin: '10px 0 6px' }}><Link to="/book-call" style={{ color: 'var(--cobalt-600)' }}>Schedule Discussion &rarr;</Link></h2><p style={{ fontSize: '0.86rem', color: 'var(--ink-600)' }}>One-to-one consultation booking.</p></div>
            </div>

            <div className="lead-grid">
              <div>
                <h2 className="section-heading">What Happens After Submitting?</h2>
                <ul className="audit-checklist" style={{ marginTop: 14 }}>
                  <li><strong>1. Requirements Review:</strong> Our healthcare digital specialist reviews your hospital/clinic speciality and city.</li>
                  <li><strong>2. Initial Discovery Call:</strong> We connect to align on your objectives and enquiry follow-up workflow.</li>
                  <li><strong>3. Practical Growth Audit:</strong> Receive tailored recommendations across SEO, Google Ads, Website, and CRM.</li>
                </ul>
              </div>
              <LeadAuditForm />
            </div>
          </div>
        </section>
      </main>
    </SiteLayout>
  );
}

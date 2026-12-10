import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { crmFetch } from '../crm/crmApi';

export default function LeadAuditForm({ formTitle = 'Request Your Free Healthcare Growth Audit', ctaLabel = 'Request Free Audit Now' }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    clinicType: 'Multi-speciality Hospital',
    city: '',
    service: 'Complete Digital Marketing',
    budget: '₹75,000 – ₹1,50,000',
    consent: false,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const update = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.fullName.trim().length < 2) errs.fullName = 'Please enter your full name.';
    if (form.phone.replace(/\D/g, '').length < 8) errs.phone = 'Please enter a valid contact phone number.';
    if (form.city.trim().length < 2) errs.city = 'Please enter your city or service area.';
    if (!form.consent) errs.consent = 'Please acknowledge our Privacy Policy to proceed.';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    let leadRef = '';
    try {
      const resp = await crmFetch('/api/public/enquiry', {
        method: 'POST',
        body: JSON.stringify({
          full_name: form.fullName.trim(),
          phone: form.phone.trim(),
          clinic_type: form.clinicType,
          city: form.city.trim(),
          service: form.service,
          budget: form.budget,
          source: 'Website Audit Form',
        }),
      });
      if (resp.ok) {
        const d = await resp.json();
        leadRef = d.lead_ref || '';
      }
    } catch {
      /* gracefully still confirm */
    }
    setSubmitting(false);

    const params = new URLSearchParams({
      type: 'audit',
      name: form.fullName.trim(),
      clinic: form.clinicType,
      service: form.service,
      city: form.city.trim(),
    });
    if (leadRef) params.set('ref', leadRef);
    navigate(`/thank-you?${params.toString()}`);
  };

  return (
    <div className="form-card">
      <h3 className="form-card__title">{formTitle}</h3>
      <p className="form-card__sub">Share your healthcare business goals below for a customized marketing audit.</p>

      <form className="audit-form" onSubmit={onSubmit} noValidate>
        <div className="form-field">
          <label className="form-label" htmlFor="audit-name">Full Name <span className="req">*</span></label>
          <input id="audit-name" type="text" className={`form-input ${errors.fullName ? 'has-error' : ''}`} placeholder="Dr. / Mr. / Ms. Full Name" value={form.fullName} onChange={(e) => update('fullName', e.target.value)} />
          {errors.fullName && <span className="field-error is-visible">{errors.fullName}</span>}
        </div>

        <div className="form-row-2">
          <div className="form-field">
            <label className="form-label" htmlFor="audit-phone">Phone Number <span className="req">*</span></label>
            <input id="audit-phone" type="tel" className={`form-input ${errors.phone ? 'has-error' : ''}`} placeholder="+91 98XXXXXXXX" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
            {errors.phone && <span className="field-error is-visible">{errors.phone}</span>}
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="audit-city">City / Location <span className="req">*</span></label>
            <input id="audit-city" type="text" className={`form-input ${errors.city ? 'has-error' : ''}`} placeholder="e.g., Pune, Mumbai" value={form.city} onChange={(e) => update('city', e.target.value)} />
            {errors.city && <span className="field-error is-visible">{errors.city}</span>}
          </div>
        </div>

        <div className="form-row-2">
          <div className="form-field">
            <label className="form-label" htmlFor="audit-type">Hospital / Clinic Type</label>
            <select id="audit-type" className="form-select" value={form.clinicType} onChange={(e) => update('clinicType', e.target.value)}>
              <option>Multi-speciality Hospital</option>
              <option>Dental Clinic</option>
              <option>Dermatology / Skin Clinic</option>
              <option>IVF &amp; Fertility Centre</option>
              <option>Eye Hospital</option>
              <option>Diagnostic &amp; Pathology Centre</option>
              <option>Orthopaedic Clinic</option>
            </select>
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="audit-service">Interested In</label>
            <select id="audit-service" className="form-select" value={form.service} onChange={(e) => update('service', e.target.value)}>
              <option>Complete Digital Marketing</option>
              <option>Google Ads &amp; Patient Enquiries</option>
              <option>SEO &amp; Google Visibility</option>
              <option>Website &amp; Landing Pages</option>
              <option>CRM &amp; Patient Enquiry Tracking</option>
              <option>Doctor Personal Branding</option>
            </select>
          </div>
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="audit-budget">Monthly Marketing Budget</label>
          <select id="audit-budget" className="form-select" value={form.budget} onChange={(e) => update('budget', e.target.value)}>
            <option>Below ₹40,000</option>
            <option>₹40,000 – ₹75,000</option>
            <option>₹75,000 – ₹1,50,000</option>
            <option>₹1,50,000+</option>
          </select>
        </div>

        <label className="consent-check-row">
          <input type="checkbox" checked={form.consent} onChange={(e) => update('consent', e.target.checked)} />
          <span>
            I agree to be contacted by Quickupp Softech regarding my business enquiry and acknowledge the <Link to="/privacy-policy" style={{ color: 'var(--cobalt-600)', textDecoration: 'underline' }}>Privacy Policy</Link>.
          </span>
        </label>
        {errors.consent && <span className="field-error is-visible">{errors.consent}</span>}

        <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={submitting}>
          {submitting ? 'Submitting to CRM Pipeline...' : ctaLabel}
        </button>
        <p className="form-privacy-note">Business enquiry form only. Do not submit sensitive patient medical records or clinical reports here.</p>
      </form>
    </div>
  );
}

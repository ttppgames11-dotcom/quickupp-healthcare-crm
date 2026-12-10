import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SiteLayout from '../../components/SiteLayout';
import { crmFetch, setToken } from '../../crm/crmApi';

export default function CrmSignupPage() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState('business');
  const [form, setForm] = useState({
    company_name: '', slug: '', industry: 'Multi-speciality Hospital', company_size: '11-50',
    full_name: '', email: '', phone: '', designation: '', password: '', confirm_password: '',
    mfa_enabled: false, terms_accepted: false, marketing_opt_in: false,
  });
  const [slugTouched, setSlugTouched] = useState(false);
  const [error, setError] = useState('');
  const [verifyToken, setVerifyToken] = useState('');
  const [showVerify, setShowVerify] = useState(false);

  useEffect(() => {
    crmFetch('/api/crm/catalog')
      .then((r) => r.json())
      .then((d) => { if (d.plans) setPlans(d.plans); })
      .catch(() => {});
  }, []);

  const updCompany = (val) => {
    const slug = slugTouched ? form.slug : val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    setForm((p) => ({ ...p, company_name: val, slug }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const r = await crmFetch('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ ...form, plan_id: selectedPlan, privacy_accepted: form.terms_accepted }),
      });
      const d = await r.json();
      if (!r.ok) return setError(d.error || 'Registration failed.');
      setVerifyToken(d.verification_token_preview || '');
      setShowVerify(true);
    } catch (err) {
      setError(err.message || 'Network error');
    }
  };

  const onVerify = async () => {
    try {
      const r = await crmFetch('/api/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ token: verifyToken.trim() }),
      });
      const d = await r.json();
      if (!r.ok) return setError(d.error || 'Verification failed');
      if (d.token) setToken(d.token);
      navigate('/crm-app?onboarding=1');
    } catch (err) {
      setError(err.message || 'Verification failed');
    }
  };

  return (
    <SiteLayout activeNav="crm">
      <main className="crm-auth-page">
        <div className="container crm-auth-grid">
          <div>
            <span className="section-eyebrow section-eyebrow--teal">Multi-Tenant SaaS CRM</span>
            <h1 className="section-heading" style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.55rem)' }}>
              Launch Your Isolated Healthcare CRM Workspace.
            </h1>
            <p className="section-subtitle" style={{ marginBottom: 22 }}>
              Each subscribing company receives its own isolated workspace, branches, custom pipeline stages, RBAC permissions across up to 24 modules, and audit controls.
            </p>
            <div className="lead-offer-card">
              <span className="lead-offer-card__eyebrow">Included 14-Day Trial Flow</span>
              <h2 className="lead-offer-card__title">Tenant Registration &rarr; Email Verify &rarr; 8-Step Onboarding</h2>
              <ul className="audit-checklist">
                <li>Strict <code>tenant_id</code> database isolation &amp; workspace URL slug</li>
                <li>Role-based permissions across CRM, HR, Finance, Inventory &amp; Portals</li>
                <li>Owner auto-assigned Tenant Super Admin (T01) upon activation</li>
                <li>Already registered? <Link to="/crm-login" style={{ color: 'var(--cobalt-600)', textDecoration: 'underline', fontWeight: 700 }}>Sign In to Workspace &rarr;</Link></li>
              </ul>
            </div>
          </div>

          <div className="form-card">
            <h2 className="form-card__title">Create Company / Tenant Workspace</h2>
            <p className="form-card__sub">Complete registration below to provision your dedicated tenant workspace.</p>

            {!showVerify ? (
              <form className="audit-form" onSubmit={onSubmit} noValidate>
                <div style={{ marginBottom: 10 }}>
                  <span className="form-label">Select Subscription Plan (14-Day Free Trial)</span>
                  <div className="crm-plan-cards">
                    {plans.map((p) => (
                      <div
                        key={p.id}
                        className={`crm-plan-option ${selectedPlan === p.id ? 'is-selected' : ''}`}
                        onClick={() => setSelectedPlan(p.id)}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ color: 'var(--navy-900)' }}>{p.name}</strong>
                          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--cobalt-600)' }}>
                            &#8377;{p.price_inr.toLocaleString('en-IN')}/mo
                          </span>
                        </div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--ink-500)', marginTop: 4 }}>
                          Up to {p.max_seats} seats &bull; {p.max_branches} branch(es) &bull; {p.modules.length} modules
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-field">
                    <label className="form-label">Company / Hospital Name <span className="req">*</span></label>
                    <input type="text" className="form-input" placeholder="e.g., CarePlus Hospital" value={form.company_name} onChange={(e) => updCompany(e.target.value)} required />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Workspace URL Slug <span className="req">*</span></label>
                    <input type="text" className="form-input" placeholder="e.g., careplus-pune" value={form.slug} onChange={(e) => { setSlugTouched(true); setForm((p) => ({ ...p, slug: e.target.value })); }} required />
                    <span style={{ fontSize: '0.74rem', color: 'var(--ink-500)' }}>app.quickuppcrm.com/<strong>{form.slug || 'your-slug'}</strong></span>
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-field">
                    <label className="form-label">Industry <span className="req">*</span></label>
                    <select className="form-select" value={form.industry} onChange={(e) => setForm((p) => ({ ...p, industry: e.target.value }))}>
                      <option>Multi-speciality Hospital</option>
                      <option>Dental Clinic</option>
                      <option>Dermatology Clinic</option>
                      <option>IVF &amp; Fertility Centre</option>
                      <option>Eye Hospital</option>
                      <option>Diagnostic Centre</option>
                      <option>Service Agency / Other</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label className="form-label">Company Size</label>
                    <select className="form-select" value={form.company_size} onChange={(e) => setForm((p) => ({ ...p, company_size: e.target.value }))}>
                      <option value="1-10">1–10 employees</option>
                      <option value="11-50">11–50 employees</option>
                      <option value="51-200">51–200 employees</option>
                      <option value="200+">200+ employees</option>
                    </select>
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-field">
                    <label className="form-label">Owner Full Name <span className="req">*</span></label>
                    <input type="text" className="form-input" value={form.full_name} onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))} required />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Work Email <span className="req">*</span></label>
                    <input type="email" className="form-input" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} required />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-field">
                    <label className="form-label">Phone Number</label>
                    <input type="tel" className="form-input" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Designation</label>
                    <input type="text" className="form-input" value={form.designation} onChange={(e) => setForm((p) => ({ ...p, designation: e.target.value }))} />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-field">
                    <label className="form-label">Password (min 8 chars) <span className="req">*</span></label>
                    <input type="password" className="form-input" value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} required />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Confirm Password <span className="req">*</span></label>
                    <input type="password" className="form-input" value={form.confirm_password} onChange={(e) => setForm((p) => ({ ...p, confirm_password: e.target.value }))} required />
                  </div>
                </div>

                <label className="consent-check-row" style={{ marginBottom: 6 }}>
                  <input type="checkbox" checked={form.mfa_enabled} onChange={(e) => setForm((p) => ({ ...p, mfa_enabled: e.target.checked }))} />
                  <span>Enable 2FA / MFA security check on login</span>
                </label>
                <label className="consent-check-row" style={{ marginBottom: 6 }}>
                  <input type="checkbox" checked={form.terms_accepted} onChange={(e) => setForm((p) => ({ ...p, terms_accepted: e.target.checked }))} required />
                  <span>I accept Quickupp Softech's <Link to="/terms-and-conditions" style={{ color: 'var(--cobalt-600)', textDecoration: 'underline' }}>Terms &amp; Conditions</Link> and <Link to="/privacy-policy" style={{ color: 'var(--cobalt-600)', textDecoration: 'underline' }}>Privacy Policy</Link> *</span>
                </label>

                {error && <span className="field-error is-visible" role="alert">{error}</span>}
                <button type="submit" className="btn btn--primary btn--lg btn--block">Provision Tenant Workspace</button>
              </form>
            ) : (
              <div style={{ paddingTop: 12 }}>
                <div className="legal-note" style={{ marginTop: 0, marginBottom: 16 }}>
                  <strong>Workspace Created in Pending Verification State:</strong> Single-use email verification token generated cleanly for local activation.
                </div>
                <div className="form-field" style={{ marginBottom: 14 }}>
                  <label className="form-label">Email Verification Token</label>
                  <input type="text" className="form-input" value={verifyToken} onChange={(e) => setVerifyToken(e.target.value)} />
                </div>
                {error && <span className="field-error is-visible">{error}</span>}
                <button type="button" className="btn btn--teal btn--lg btn--block" onClick={onVerify}>
                  Verify Email &amp; Launch Onboarding Wizard &rarr;
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </SiteLayout>
  );
}

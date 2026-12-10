import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SiteLayout from '../../components/SiteLayout';
import { crmFetch, setToken } from '../../crm/crmApi';

export default function CrmLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [workspace, setWorkspace] = useState('');
  const [mfaOtp, setMfaOtp] = useState('');
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaDemoHint, setMfaDemoHint] = useState('');
  const [err, setErr] = useState('');

  const [showForgot, setShowForgot] = useState(false);
  const [fpEmail, setFpEmail] = useState('');
  const [fpTok, setFpTok] = useState('');
  const [fpNewPw, setFpNewPw] = useState('');
  const [fpMsg, setFpMsg] = useState('');

  const [showInvite, setShowInvite] = useState(false);
  const [invTok, setInvTok] = useState('');
  const [invName, setInvName] = useState('');
  const [invPw, setInvPw] = useState('');
  const [invMsg, setInvMsg] = useState('');

  const onLogin = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const resp = await crmFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password, workspace: workspace.trim(), mfa_otp: mfaOtp.trim() }),
      });
      const data = await resp.json();
      if (data.mfa_required) {
        setMfaRequired(true);
        setMfaDemoHint(`(Verification code: ${data.mfa_demo_code})`);
        return;
      }
      if (!resp.ok) return setErr(data.error || 'Sign in failed');
      if (data.token) setToken(data.token);
      if (data.platform_role_id && (!data.memberships || !data.memberships.length)) {
        navigate('/crm-platform');
      } else if (data.portal_only) {
        navigate('/crm-portal');
      } else {
        navigate('/crm-app');
      }
    } catch (e2) {
      setErr(e2.message || 'Could not connect to CRM server');
    }
  };

  const reqReset = async () => {
    const r = await crmFetch('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email: fpEmail.trim() }) });
    const d = await r.json();
    if (d.reset_token_preview) setFpTok(d.reset_token_preview);
    setFpMsg(d.message || d.error || 'Done');
  };

  const confirmReset = async () => {
    const r = await crmFetch('/api/auth/reset-password', { method: 'POST', body: JSON.stringify({ token: fpTok.trim(), new_password: fpNewPw }) });
    const d = await r.json();
    setFpMsg(d.message || d.error || 'Done');
  };

  const acceptInvite = async () => {
    const r = await crmFetch('/api/auth/accept-invite', { method: 'POST', body: JSON.stringify({ token: invTok.trim(), full_name: invName.trim(), password: invPw }) });
    const d = await r.json();
    if (!r.ok) return setInvMsg(d.error || 'Invite rejected');
    if (d.token) setToken(d.token);
    navigate('/crm-app');
  };

  return (
    <SiteLayout activeNav="crm">
      <main className="crm-auth-page">
        <div className="container crm-auth-grid">
          <div className="form-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span className="section-eyebrow">Workspace Sign In</span>
              <Link to="/crm-signup" style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--cobalt-600)' }}>Register Company &rarr;</Link>
            </div>
            <h1 className="form-card__title" style={{ fontSize: '1.55rem' }}>Sign In to Quickupp CRM</h1>
            <p className="form-card__sub">Authenticate with your work email, password, and optional workspace slug.</p>

            <form className="audit-form" onSubmit={onLogin} noValidate>
              <div className="form-field">
                <label className="form-label" htmlFor="login-email">Work Email <span className="req">*</span></label>
                <input id="login-email" type="email" className="form-input" placeholder="name@organization.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="login-pass">Password <span className="req">*</span></label>
                <input id="login-pass" type="password" className="form-input" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="login-slug">Workspace URL Slug (Optional)</label>
                <input id="login-slug" type="text" className="form-input" placeholder="e.g., apex-care" value={workspace} onChange={(e) => setWorkspace(e.target.value)} />
              </div>
              {mfaRequired && (
                <div className="form-field">
                  <label className="form-label" htmlFor="login-mfa">6-Digit MFA Code <span style={{ color: 'var(--teal-600)' }}>{mfaDemoHint}</span></label>
                  <input id="login-mfa" type="text" className="form-input" placeholder="Enter 6-digit code" value={mfaOtp} onChange={(e) => setMfaOtp(e.target.value)} />
                </div>
              )}
              {err && <span className="field-error is-visible" role="alert">{err}</span>}
              <button type="submit" className="btn btn--primary btn--lg btn--block">Sign In to Workspace</button>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginTop: 8 }}>
                <button type="button" onClick={() => setShowForgot((v) => !v)} style={{ background: 'none', border: 'none', color: 'var(--cobalt-600)', cursor: 'pointer', fontWeight: 600, padding: 0 }}>Forgot / Reset Password</button>
                <button type="button" onClick={() => setShowInvite((v) => !v)} style={{ background: 'none', border: 'none', color: 'var(--teal-600)', cursor: 'pointer', fontWeight: 600, padding: 0 }}>Accept Team Invite</button>
              </div>
            </form>

            {showForgot && (
              <div style={{ marginTop: 20, paddingTop: 18, borderTop: '1px solid var(--border-subtle)' }}>
                <h3 style={{ fontSize: '1.05rem', marginBottom: 10 }}>Reset Password</h3>
                <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                  <input type="email" className="form-input" placeholder="Registered email" value={fpEmail} onChange={(e) => setFpEmail(e.target.value)} />
                  <button type="button" className="btn btn--secondary btn--sm" onClick={reqReset}>Request Token</button>
                </div>
                <div style={{ display: 'grid', gap: 8 }}>
                  <input type="text" className="form-input" placeholder="Reset token" value={fpTok} onChange={(e) => setFpTok(e.target.value)} />
                  <input type="password" className="form-input" placeholder="New password (min 8 chars)" value={fpNewPw} onChange={(e) => setFpNewPw(e.target.value)} />
                  <button type="button" className="btn btn--teal btn--sm" onClick={confirmReset}>Update Password &amp; Revoke Old Sessions</button>
                </div>
                {fpMsg && <div style={{ fontSize: '0.82rem', marginTop: 8, color: 'var(--teal-600)' }}>{fpMsg}</div>}
              </div>
            )}

            {showInvite && (
              <div style={{ marginTop: 20, paddingTop: 18, borderTop: '1px solid var(--border-subtle)' }}>
                <h3 style={{ fontSize: '1.05rem', marginBottom: 10 }}>Join Organization via Invite Token</h3>
                <div style={{ display: 'grid', gap: 8 }}>
                  <input type="text" className="form-input" placeholder="Single-use invite token" value={invTok} onChange={(e) => setInvTok(e.target.value)} />
                  <input type="text" className="form-input" placeholder="Your Full Name" value={invName} onChange={(e) => setInvName(e.target.value)} />
                  <input type="password" className="form-input" placeholder="Create Password (min 8 chars)" value={invPw} onChange={(e) => setInvPw(e.target.value)} />
                  <button type="button" className="btn btn--teal btn--sm" onClick={acceptInvite}>Accept Invite &amp; Sign In &rarr;</button>
                </div>
                {invMsg && <div style={{ fontSize: '0.82rem', marginTop: 8, color: 'var(--rose-600)' }}>{invMsg}</div>}
              </div>
            )}
          </div>

          <aside className="crm-info-panel">
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0F172A', marginBottom: 10 }}>
              Isolated Multi-Tenant Access Control
            </h2>
            <p style={{ fontSize: '0.9rem', color: '#475569', lineHeight: 1.65, marginBottom: 18 }}>
              Every hospital, clinic chain, or organization operates in a tenant-isolated workspace with role-scoped records, branch separation, and immutable security logging.
            </p>
            <div style={{ display: 'grid', gap: 12, marginBottom: 22 }}>
              <div className="crm-spec-row">
                <strong>Automatic Workspace Routing</strong>
                <span>Company admins and staff enter the 24-module workspace; external partners route directly to the scoped portal.</span>
              </div>
              <div className="crm-spec-row">
                <strong>Multi-Organization Switcher</strong>
                <span>Consultants and owners belonging to multiple companies can switch workspaces inside the topbar with zero re-login.</span>
              </div>
              <div className="crm-spec-row">
                <strong>Session &amp; Token Security</strong>
                <span>PBKDF2 password hashing, single-use reset/invite tokens, optional 2FA challenge, and one-click session revocation.</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/crm-signup" className="btn btn--primary btn--sm">Start 14-Day Free Trial</Link>
              <Link to="/contact" className="btn btn--secondary btn--sm">Request Enterprise Setup</Link>
            </div>
          </aside>
        </div>
      </main>
    </SiteLayout>
  );
}

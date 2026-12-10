import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearToken, crmFetch } from '../../crm/crmApi';

export default function CrmPortalPage() {
  const navigate = useNavigate();
  const [me, setMe] = useState(null);
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState('');

  const loadPortal = async () => {
    const meR = await crmFetch('/api/auth/me');
    if (meR.status === 401) { clearToken(); navigate('/crm-login'); return; }
    const meJson = await meR.json();
    if (!meJson.active_context) { navigate('/crm-login'); return; }
    setMe(meJson);
    const [m24R, m15R] = await Promise.all([crmFetch('/api/modules/M24/records'), crmFetch('/api/modules/M15/records')]);
    const m24 = m24R.ok ? await m24R.json() : { records: [] };
    const m15 = m15R.ok ? await m15R.json() : { records: [] };
    setItems([...(m24.records || []), ...(m15.records || [])]);
  };

  useEffect(() => {
    loadPortal();
  }, []);

  const submitTicket = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const r = await crmFetch('/api/modules/M15/records', {
      method: 'POST',
      body: JSON.stringify({ title: title.trim(), portal_email: me?.user?.full_name || '', status: 'Open' }),
    });
    if (r.ok) { setTitle(''); loadPortal(); }
  };

  const logout = async () => {
    await crmFetch('/api/auth/logout', { method: 'POST', body: '{}' });
    clearToken();
    navigate('/crm-login');
  };

  return (
    <div className="crm-shell-body">
      <header className="crm-topbar">
        <div className="crm-topbar__left">
          <Link to="/" className="brand-pill">EXTERNAL PORTAL</Link>
          <span className="crm-pill crm-pill--teal">{me?.active_context?.membership?.tenant_name || 'M24 PORTAL'}</span>
        </div>
        <div className="crm-topbar__right">
          <span style={{ fontSize: '0.86rem', color: '#E2E8F0' }}>{me?.user?.full_name || ''}</span>
          <button type="button" className="btn btn--secondary btn--sm" onClick={logout}>Sign Out</button>
        </div>
      </header>

      <main className="container" style={{ paddingBlock: 32, maxWidth: 960 }}>
        <div className="crm-panel">
          <h1 style={{ fontSize: '1.5rem', marginBottom: 6 }}>Shared Project Milestones &amp; Support Requests</h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--ink-600)', marginBottom: 18 }}>
            Scoped external access: you only view projects, invoices, and support tickets explicitly shared with your account. Internal CRM leads, HR, payroll, and notes remain hidden.
          </p>
          <div style={{ display: 'grid', gap: 12 }}>
            {items.length ? items.map((r) => (
              <div key={r.id} style={{ border: '1px solid var(--border-subtle)', borderRadius: 12, padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <span className="tag-pill" style={{ marginBottom: 6 }}>{r.module_code} &bull; {r.status}</span>
                  <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{r.title}</div>
                </div>
                {r.amount ? <strong>&#8377;{Number(r.amount).toLocaleString('en-IN')}</strong> : null}
              </div>
            )) : <p style={{ color: 'var(--ink-500)' }}>No shared records yet.</p>}
          </div>
        </div>

        <div className="crm-panel">
          <h2 style={{ fontSize: '1.15rem', marginBottom: 10 }}>Submit New Support Ticket (M15)</h2>
          <form onSubmit={submitTicket} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <input type="text" className="form-input" style={{ flex: '1 1 320px' }} placeholder="Describe your ticket or document request..." value={title} onChange={(e) => setTitle(e.target.value)} required />
            <button type="submit" className="btn btn--primary btn--sm">Submit Ticket</button>
          </form>
        </div>
      </main>
    </div>
  );
}

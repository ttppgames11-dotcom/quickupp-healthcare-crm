import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearToken, crmFetch } from '../../crm/crmApi';

export default function CrmPlatformPage() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [grantTenant, setGrantTenant] = useState('');
  const [grantReason, setGrantReason] = useState('');

  const loadPlatform = async () => {
    const r = await crmFetch('/api/platform/overview');
    if (r.status === 401 || r.status === 403) {
      clearToken();
      navigate('/crm-login');
      return;
    }
    const d = await r.json();
    setData(d);
    if (!grantTenant && d.tenants?.length) setGrantTenant(d.tenants[0].id);
  };

  useEffect(() => {
    loadPlatform();
  }, []);

  const toggleStatus = async (tid, st) => {
    await crmFetch(`/api/platform/tenants/${tid}/status`, {
      method: 'POST',
      body: JSON.stringify({ status: st }),
    });
    loadPlatform();
  };

  const submitGrant = async (e) => {
    e.preventDefault();
    await crmFetch('/api/platform/support-grants', {
      method: 'POST',
      body: JSON.stringify({ tenant_id: grantTenant, reason_code: grantReason.trim() }),
    });
    setGrantReason('');
    loadPlatform();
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
          <Link to="/" className="brand-pill">QUICKUPP PLATFORM</Link>
          <span className="crm-pill crm-pill--teal">PLATFORM {data?.platform_role || 'ADMIN'}</span>
        </div>
        <div className="crm-topbar__right">
          <Link to="/crm-login" className="btn btn--ghost-light btn--sm">Switch Account</Link>
          <button type="button" className="btn btn--secondary btn--sm" onClick={logout}>Sign Out</button>
        </div>
      </header>

      <main className="container" style={{ paddingBlock: 32 }}>
        <div className="crm-banner-warn" style={{ background: '#EFF6FF', borderColor: '#93C5FD', color: '#1E3A8A' }}>
          <span><strong>Privacy Guardrail:</strong> Platform roles (P01–P07) manage tenant lifecycle, billing, and audited support—silent viewing of tenant lead PII or payroll is blocked at the API layer.</span>
        </div>

        {data && (
          <>
            <div className="crm-kpi-grid">
              <div className="crm-kpi-card"><div className="crm-kpi-card__num">{data.summary.total_tenants}</div><div className="crm-kpi-card__label">Registered Customer Tenants</div></div>
              <div className="crm-kpi-card"><div className="crm-kpi-card__num">&#8377;{data.summary.active_mrr_inr.toLocaleString('en-IN')}</div><div className="crm-kpi-card__label">Active Subscription MRR</div></div>
              <div className="crm-kpi-card"><div className="crm-kpi-card__num">{data.support_grants.filter((g) => g.status === 'approved').length}</div><div className="crm-kpi-card__label">Approved Support Grants</div></div>
              <div className="crm-kpi-card"><div className="crm-kpi-card__num">{data.recent_audits.length}</div><div className="crm-kpi-card__label">Recent Audited Platform Events</div></div>
            </div>

            <div className="crm-panel">
              <h2 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Subscribed Customer Workspaces (Tenants)</h2>
              <div className="crm-table-wrap">
                <table className="crm-table">
                  <thead><tr><th>Company Name</th><th>Slug</th><th>Industry</th><th>Plan</th><th>Seats</th><th>Leads</th><th>Status</th><th>Controls</th></tr></thead>
                  <tbody>
                    {data.tenants.map((t) => (
                      <tr key={t.id}>
                        <td><strong>{t.name}</strong></td>
                        <td><code>{t.slug}</code></td>
                        <td>{t.industry}</td>
                        <td><span className="tag-pill">{t.plan_id.toUpperCase()}</span></td>
                        <td>{t.seats_used}</td>
                        <td>{t.lead_count}</td>
                        <td><strong>{t.status}</strong></td>
                        <td>
                          {t.status === 'suspended' ? (
                            <button type="button" className="btn btn--teal btn--sm" onClick={() => toggleStatus(t.id, 'active')}>Restore</button>
                          ) : (
                            <button type="button" className="btn btn--secondary btn--sm" onClick={() => toggleStatus(t.id, 'suspended')}>Suspend</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="crm-panel">
              <h2 style={{ fontSize: '1.2rem', marginBottom: 10 }}>Request Time-Limited Support Access Grant (Customer Approval Required)</h2>
              <form onSubmit={submitGrant} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
                <select className="form-select" style={{ flex: '1 1 200px' }} value={grantTenant} onChange={(e) => setGrantTenant(e.target.value)}>
                  {data.tenants.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.slug})</option>)}
                </select>
                <input type="text" className="form-input" style={{ flex: '2 1 260px' }} placeholder="Ticket / Reason Code (e.g., TKT-402 Webhook Troubleshoot)" value={grantReason} onChange={(e) => setGrantReason(e.target.value)} required />
                <button type="submit" className="btn btn--primary btn--sm">Request Customer Approval</button>
              </form>
              {data.support_grants.map((g) => (
                <div key={g.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.86rem' }}>
                  <span><strong>{g.tenant_name}</strong> &bull; Reason: <code>{g.reason_code}</code> &bull; Status: <strong>{g.status}</strong></span>
                  {g.status === 'approved' && (
                    <Link to={`/crm-app?support_tenant=${g.tenant_id}`} className="btn btn--teal btn--sm">Enter Audited Workspace &rarr;</Link>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

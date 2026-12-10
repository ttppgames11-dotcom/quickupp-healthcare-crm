import React, { useEffect, useState } from 'react';
import { formatDateTime } from '../../../crm/moduleSchemas';

export default function M01Dashboard({ apiCall, meData, catalog, onNavigateModule, onOpenWizard }) {
  const [dash, setDash] = useState(null);
  const [audits, setAudits] = useState([]);

  useEffect(() => {
    apiCall('/api/modules/M01/dashboard').then(async (r) => {
      if (r && r.ok) setDash(await r.json());
    });
    apiCall('/api/tenant/audit-logs').then(async (r) => {
      if (r && r.ok) {
        const d = await r.json();
        setAudits((d.logs || []).slice(0, 6));
      }
    });
  }, []);

  if (!dash) return <div className="crm-panel">Loading Command Center...</div>;
  const ctx = meData.active_context;
  const plan = meData.plans?.[ctx.membership.plan_id]
    || catalog?.plans?.find((p) => p.id === ctx.membership.plan_id)
    || { name: ctx.membership.plan_id || 'Workspace', max_seats: 20, max_branches: 3 };
  const stages = dash.stages || [];
  const maxStage = Math.max(1, ...stages.map((s) => s.cnt));
  const modEntries = Object.entries(dash.module_counts || {});

  return (
    <div className="crm-view-stack">
      <div className="crm-page-head">
        <div>
          <span className="crm-eyebrow-tag">M01 &bull; Executive Overview</span>
          <h1 className="crm-page-title">{ctx.membership.tenant_name}</h1>
          <p className="crm-page-sub">
            Role: <strong>{ctx.role_names.join(', ')}</strong> &middot; Visibility: <strong>{dash.scope}</strong> &middot; {ctx.licensed_modules.length}/24 modules enabled
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => onNavigateModule('M02')}>Open Leads CRM</button>
          <button type="button" className="btn btn--primary btn--sm" onClick={onOpenWizard}>
            Setup Wizard ({ctx.membership.onboarding_step || 1}/8)
          </button>
        </div>
      </div>

      <div className="crm-kpi-grid">
        <button type="button" className="crm-kpi-card crm-kpi-card--clickable" onClick={() => onNavigateModule('M02')}>
          <div className="crm-kpi-card__num">{dash.lead_total}</div>
          <div className="crm-kpi-card__label">Active CRM Leads ({dash.scope})</div>
        </button>
        <button type="button" className="crm-kpi-card crm-kpi-card--clickable" onClick={() => onNavigateModule('M22')}>
          <div className="crm-kpi-card__num">{plan.max_seats}</div>
          <div className="crm-kpi-card__label">{plan.name} Seat Capacity</div>
        </button>
        <button type="button" className="crm-kpi-card crm-kpi-card--clickable" onClick={() => onNavigateModule('M21')}>
          <div className="crm-kpi-card__num">{plan.max_branches}</div>
          <div className="crm-kpi-card__label">Licensed Branches</div>
        </button>
        <button type="button" className="crm-kpi-card crm-kpi-card--clickable" onClick={() => onNavigateModule('M04')}>
          <div className="crm-kpi-card__num">{Object.values(dash.module_counts || {}).reduce((a, b) => a + b, 0)}</div>
          <div className="crm-kpi-card__label">Cross-Module Records</div>
        </button>
      </div>

      {/* Live Actionable Priority Queue */}
      {dash.alerts && (
        <section className="crm-panel" style={{ margin: 0 }}>
          <h2 style={{ fontSize: '1rem', marginBottom: 10 }}>Today&apos;s Action Queue</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button type="button" className="btn btn--secondary btn--sm" onClick={() => onNavigateModule('M02')}>
              New Leads Waiting: <strong>{dash.alerts.new_leads}</strong>
            </button>
            <button type="button" className="btn btn--secondary btn--sm" onClick={() => onNavigateModule('M10')}>
              Pending Approvals: <strong>{dash.alerts.pending_approvals}</strong>
            </button>
            <button type="button" className="btn btn--secondary btn--sm" onClick={() => onNavigateModule('M15')}>
              Open Support Tickets: <strong>{dash.alerts.open_tickets}</strong>
            </button>
            <button type="button" className="btn btn--secondary btn--sm" onClick={() => onNavigateModule('M14')}>
              Pending Invoices / POs: <strong>{dash.alerts.due_invoices}</strong>
            </button>
          </div>
        </section>
      )}

      <div className="crm-dash-split">
        <section className="crm-panel" style={{ margin: 0 }}>
          <div className="crm-panel-head">
            <h2 style={{ fontSize: '1.05rem', margin: 0 }}>Lead Funnel Breakdown</h2>
            <button type="button" className="btn btn--secondary btn--sm" onClick={() => onNavigateModule('M02')}>Inspect Pipeline &rarr;</button>
          </div>
          {stages.length ? (
            <div style={{ display: 'grid', gap: 12, marginTop: 14 }}>
              {stages.map((s) => (
                <button
                  key={s.stage}
                  type="button"
                  onClick={() => onNavigateModule('M02')}
                  className="crm-bar-row"
                  title="Open CRM Leads"
                >
                  <div className="crm-bar-row__top">
                    <span>{s.stage}</span>
                    <strong>{s.cnt}</strong>
                  </div>
                  <div className="crm-bar-track">
                    <div className="crm-bar-fill" style={{ width: `${Math.max(10, Math.round((s.cnt / maxStage) * 100))}%` }} />
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <p className="crm-muted-empty">No leads recorded in your current scope yet.</p>
          )}
        </section>

        <section className="crm-panel" style={{ margin: 0 }}>
          <div className="crm-panel-head">
            <h2 style={{ fontSize: '1.05rem', margin: 0 }}>Recent Workspace Activity</h2>
            <button type="button" className="btn btn--secondary btn--sm" onClick={() => onNavigateModule('M23')}>Audit Trail &rarr;</button>
          </div>
          {audits.length ? (
            <div className="crm-feed-list" style={{ marginTop: 12 }}>
              {audits.map((a) => {
                const dt = formatDateTime(a.created_at);
                return (
                  <div key={a.id} className="crm-feed-item">
                    <div>
                      <code style={{ fontSize: '0.76rem' }}>{a.action}</code>
                      <div style={{ fontSize: '0.8rem', color: 'var(--ink-600)' }}>{a.actor_email || 'System'}</div>
                    </div>
                    <span className="crm-dt-text">{dt.date}<br />{dt.time}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="crm-muted-empty">Audit timeline is restricted or empty for this role.</p>
          )}
        </section>
      </div>

      <section className="crm-panel">
        <h2 style={{ fontSize: '1.05rem', marginBottom: 14 }}>Quick Jump Across Active Modules</h2>
        <div className="crm-quickmod-grid">
          {catalog.modules
            .filter((m) => (ctx.permissions[m.code] || []).length > 0 && m.code !== 'M01')
            .map((m) => {
              const cnt = modEntries.find(([k]) => k === m.code)?.[1] ?? (m.code === 'M02' ? dash.lead_total : null);
              return (
                <button key={m.code} type="button" className="crm-quickmod-tile" onClick={() => onNavigateModule(m.code)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="crm-id-code">{m.code}</span>
                    {cnt !== null && <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--cobalt-600)' }}>{cnt} items</span>}
                  </div>
                  <div style={{ fontWeight: 700, color: 'var(--navy-900)', fontSize: '0.9rem', marginTop: 6 }}>{m.name}</div>
                </button>
              );
            })}
        </div>
      </section>
    </div>
  );
}

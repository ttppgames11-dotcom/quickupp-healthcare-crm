import React, { useEffect, useState } from 'react';
import { applyFilterSort, formatDateTime, shortCode } from '../../crm/moduleSchemas';
import CrmFilterToolbar, { DEFAULT_FILTER_STATE } from './CrmFilterToolbar';

export function M20ApiKeysModule({ apiCall, showToast }) {
  const [keys, setKeys] = useState([]);
  const [keyName, setKeyName] = useState('');
  const [newKeyOnce, setNewKeyOnce] = useState('');

  const loadKeys = async () => {
    const r = await apiCall('/api/tenant/overview');
    if (r && r.ok) {
      const d = await r.json();
      setKeys(d.api_keys || []);
    }
  };

  useEffect(() => { loadKeys(); }, []);

  const createKey = async (e) => {
    e.preventDefault();
    const r = await apiCall('/api/tenant/api-keys', { method: 'POST', body: JSON.stringify({ name: keyName.trim() }) });
    const res = await r.json();
    if (!r.ok) return showToast(res.error, true);
    setNewKeyOnce(res.api_key_once);
    setKeyName('');
    showToast('Scoped API key generated');
    loadKeys();
  };

  const revokeKey = async (id) => {
    const r = await apiCall(`/api/tenant/api-keys/${id}/revoke`, { method: 'POST', body: '{}' });
    if (r && r.ok) { showToast('API key revoked'); loadKeys(); }
  };

  return (
    <>
      <h1 style={{ fontSize: '1.55rem', fontWeight: 800, marginBottom: 16 }}>M20 &bull; Integrations &amp; Scoped API Keys</h1>
      <div className="crm-panel">
        <form onSubmit={createKey} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
          <input type="text" className="form-input" style={{ flex: '1 1 220px' }} placeholder="Key Name (e.g., Landing Page Webhook)" value={keyName} onChange={(e) => setKeyName(e.target.value)} required />
          <button type="submit" className="btn btn--primary btn--sm">Generate Scoped API Key</button>
        </form>
        {newKeyOnce && (
          <div style={{ fontSize: '0.84rem', color: 'var(--teal-600)', fontWeight: 700, wordBreak: 'break-all', marginBottom: 14 }}>
            Copy API Key Now (shown once): {newKeyOnce}
          </div>
        )}
        <div className="crm-table-wrap">
          <table className="crm-table">
            <thead><tr><th>Name</th><th>Prefix</th><th>Scopes</th><th>Action</th></tr></thead>
            <tbody>
              {keys.map((k) => (
                <tr key={k.id}>
                  <td>{k.name}</td>
                  <td><code>{k.key_prefix}...</code></td>
                  <td><code>{k.scopes_json}</code></td>
                  <td>{k.revoked_at ? 'Revoked' : <button type="button" className="btn btn--secondary btn--sm" onClick={() => revokeKey(k.id)}>Revoke</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export function M21TenantAdminModule({ apiCall, showToast, meData }) {
  const [ov, setOv] = useState(null);
  const [invEmail, setInvEmail] = useState('');
  const [invRole, setInvRole] = useState('T13');
  const [invBranch, setInvBranch] = useState('');
  const [invToken, setInvToken] = useState('');
  const [unitKind, setUnitKind] = useState('branch');
  const [unitName, setUnitName] = useState('');
  const [crName, setCrName] = useState('');
  const [crScope, setCrScope] = useState('team');
  const [crM02, setCrM02] = useState('C');

  const loadOverview = async () => {
    const r = await apiCall('/api/tenant/overview');
    if (r && r.ok) setOv(await r.json());
  };

  useEffect(() => { loadOverview(); }, []);

  if (!ov) return <div className="crm-panel">Loading Tenant Administration...</div>;
  const isOwner = (meData?.active_context?.role_ids || []).includes('T01');

  const inviteStaff = async (e) => {
    e.preventDefault();
    const r = await apiCall('/api/tenant/invitations', { method: 'POST', body: JSON.stringify({ email: invEmail.trim(), role_id: invRole, branch_id: invBranch || null }) });
    const res = await r.json();
    if (!r.ok) return showToast(res.error, true);
    setInvToken(res.invite_token_preview);
    setInvEmail('');
    showToast('Invitation token issued');
  };

  const addUnit = async (e) => {
    e.preventDefault();
    const r = await apiCall('/api/tenant/branches', { method: 'POST', body: JSON.stringify({ kind: unitKind, name: unitName.trim() }) });
    const res = await r.json();
    showToast(r.ok ? 'Unit created' : res.error, !r.ok);
    if (r.ok) { setUnitName(''); loadOverview(); }
  };

  const updateRole = async (mid, role_id) => {
    const r = await apiCall(`/api/tenant/memberships/${mid}/role`, { method: 'POST', body: JSON.stringify({ role_id }) });
    const res = await r.json();
    showToast(r.ok ? 'Role updated & audited' : res.error, !r.ok);
    loadOverview();
  };

  const deactivate = async (mid) => {
    const r = await apiCall(`/api/tenant/memberships/${mid}/deactivate`, { method: 'POST', body: '{}' });
    const res = await r.json();
    showToast(r.ok ? 'User deactivated & active sessions revoked immediately' : res.error, !r.ok);
    if (r.ok) loadOverview();
  };

  const toggleSensitive = async (role_id, granted) => {
    const r = await apiCall('/api/tenant/roles/sensitive-grant', { method: 'POST', body: JSON.stringify({ role_id, granted }) });
    const res = await r.json();
    showToast(r.ok ? 'Sensitive payroll grant updated' : res.error, !r.ok);
  };

  const createCustomRole = async (e) => {
    e.preventDefault();
    const r = await apiCall('/api/tenant/roles/custom', {
      method: 'POST',
      body: JSON.stringify({ name: crName.trim(), default_scope: crScope, grants: { M01: 'V', M02: crM02, M03: 'C', M19: 'C' } }),
    });
    const res = await r.json();
    showToast(r.ok ? `Created custom role ${res.role_id}` : res.error, !r.ok);
    if (r.ok) { setCrName(''); loadOverview(); }
  };

  const decideSupport = async (gid, decision) => {
    const r = await apiCall(`/api/tenant/support-grants/${gid}/decide`, { method: 'POST', body: JSON.stringify({ decision }) });
    const res = await r.json();
    showToast(r.ok ? `Support grant ${decision}` : res.error, !r.ok);
    if (r.ok) loadOverview();
  };

  return (
    <>
      <h1 style={{ fontSize: '1.55rem', fontWeight: 800, marginBottom: 18 }}>M21 &bull; Tenant Administration, Branches, Users &amp; RBAC</h1>
      <div className="service-block__grid" style={{ marginBottom: 20 }}>
        <div className="crm-panel" style={{ margin: 0 }}>
          <h2 style={{ fontSize: '1.05rem', marginBottom: 10 }}>Invite Team Member (Single-Use Expiring Token)</h2>
          <form onSubmit={inviteStaff} style={{ display: 'grid', gap: 10 }}>
            <input type="email" className="form-input" placeholder="employee@hospital.com *" value={invEmail} onChange={(e) => setInvEmail(e.target.value)} required />
            <select className="form-select" value={invRole} onChange={(e) => setInvRole(e.target.value)}>
              {ov.roles.map((r) => <option key={r.id} value={r.id}>{r.id} — {r.name} ({r.default_scope})</option>)}
            </select>
            <select className="form-select" value={invBranch} onChange={(e) => setInvBranch(e.target.value)}>
              <option value="">All / No Specific Branch</option>
              {ov.branches.filter((b) => b.kind === 'branch').map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
            <button type="submit" className="btn btn--primary btn--sm">Generate Invite Token</button>
          </form>
          {invToken && <div style={{ fontSize: '0.8rem', color: 'var(--teal-600)', marginTop: 8, wordBreak: 'break-all' }}>Invite Token: {invToken}</div>}
        </div>

        <div className="crm-panel" style={{ margin: 0 }}>
          <h2 style={{ fontSize: '1.05rem', marginBottom: 10 }}>Create Branch / Dept ({ov.branches.filter((b) => b.kind === 'branch').length}/{ov.plan.max_branches} branches)</h2>
          <form onSubmit={addUnit} style={{ display: 'grid', gap: 10 }}>
            <select className="form-select" value={unitKind} onChange={(e) => setUnitKind(e.target.value)}>
              <option value="branch">Branch / Clinic Location</option>
              <option value="department">Medical / Operational Department</option>
              <option value="team">Team / Queue</option>
            </select>
            <input type="text" className="form-input" placeholder="e.g., Nashik Spine Centre *" value={unitName} onChange={(e) => setUnitName(e.target.value)} required />
            <button type="submit" className="btn btn--teal btn--sm">+ Add Unit</button>
          </form>
        </div>
      </div>

      <div className="crm-panel">
        <h2 style={{ fontSize: '1.1rem', marginBottom: 12 }}>Active &amp; Deactivated Tenant Memberships</h2>
        <div className="crm-table-wrap">
          <table className="crm-table">
            <thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Assign Role</th><th>Offboard</th></tr></thead>
            <tbody>
              {ov.members.map((m) => (
                <tr key={m.membership_id}>
                  <td><strong>{m.full_name}</strong> {m.is_owner ? <span className="tag-pill">Owner</span> : null}</td>
                  <td>{m.email}</td>
                  <td>{m.status}</td>
                  <td>
                    <select className="form-select" style={{ height: 34, fontSize: '0.8rem' }} value={m.primary_role_id || ''} onChange={(e) => updateRole(m.membership_id, e.target.value)}>
                      {ov.roles.map((r) => <option key={r.id} value={r.id}>{r.id} — {r.name}</option>)}
                    </select>
                  </td>
                  <td>
                    {!m.is_owner && m.status === 'active'
                      ? <button type="button" className="btn btn--secondary btn--sm" onClick={() => deactivate(m.membership_id)}>Deactivate &amp; Revoke</button>
                      : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isOwner && (
        <div className="crm-panel">
          <h2 style={{ fontSize: '1.1rem', marginBottom: 8 }}>Sensitive Payroll Field Grant (T01 Super Admin Only)</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--ink-600)', marginBottom: 12 }}>Grant or revoke M09 unmasked salary/bank visibility for HR Admin (T07):</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn--secondary btn--sm" onClick={() => toggleSensitive('T07', true)}>Unlock M09 Sensitive for T07 HR Manager</button>
            <button type="button" className="btn btn--secondary btn--sm" onClick={() => toggleSensitive('T07', false)}>Mask M09 Sensitive for T07 HR Manager</button>
          </div>
        </div>
      )}

      <div className="crm-panel">
        <h2 style={{ fontSize: '1.1rem', marginBottom: 8 }}>Custom Tenant Role Builder (T29+ &bull; {ov.plan.allow_custom_roles ? `Unlocked on ${ov.plan.name}` : 'Requires Business or Enterprise Plan'})</h2>
        <form onSubmit={createCustomRole} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
          <input type="text" className="form-input" placeholder="Custom Role Name (e.g., OPD Coordinator)" value={crName} onChange={(e) => setCrName(e.target.value)} required />
          <select className="form-select" value={crScope} onChange={(e) => setCrScope(e.target.value)}>
            <option value="own">Scope: Own Records Only</option>
            <option value="assigned">Scope: Assigned Queue</option>
            <option value="team">Scope: Team</option>
            <option value="branch">Scope: Branch Only</option>
            <option value="all_tenant">Scope: All Company</option>
          </select>
          <select className="form-select" value={crM02} onChange={(e) => setCrM02(e.target.value)}>
            <option value="C">M02 Leads: Create/Edit Own</option>
            <option value="T">M02 Leads: Team/Branch Manage</option>
            <option value="M">M02 Leads: Full Manage + Export</option>
            <option value="V">M02 Leads: View Only</option>
          </select>
          <button type="submit" className="btn btn--primary btn--sm">+ Create T29+ Role</button>
        </form>
      </div>

      <div className="crm-panel">
        <h2 style={{ fontSize: '1.1rem', marginBottom: 8 }}>Customer-Approved Platform Support Requests (P03)</h2>
        {ov.support_grants.length ? ov.support_grants.map((g) => (
          <div key={g.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, padding: '10px 0', borderBottom: '1px solid var(--border-subtle)' }}>
            <div><strong>{g.support_name}</strong> &bull; Reason: <code>{g.reason_code}</code> &bull; Status: <strong>{g.status}</strong></div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn--teal btn--sm" onClick={() => decideSupport(g.id, 'approved')}>Approve Time-Limited</button>
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => decideSupport(g.id, 'revoked')}>Revoke</button>
            </div>
          </div>
        )) : <p style={{ fontSize: '0.86rem', color: 'var(--ink-500)' }}>No active support requests. Platform staff cannot access tenant records silently.</p>}
      </div>
    </>
  );
}

export function M22BillingModule({ apiCall, showToast, meData, reloadApp }) {
  const ctx = meData.active_context;
  const plans = Object.values(meData.plans || {});

  const switchPlan = async (plan_id) => {
    const r = await apiCall('/api/tenant/upgrade-plan', { method: 'POST', body: JSON.stringify({ plan_id }) });
    const d = await r.json();
    showToast(r.ok ? `Plan switched to ${d.plan_id}` : d.error, !r.ok);
    if (r.ok) reloadApp();
  };

  return (
    <>
      <h1 style={{ fontSize: '1.55rem', fontWeight: 800, marginBottom: 16 }}>M22 &bull; Subscription Plan &amp; Module Entitlements</h1>
      <div className="service-block__grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))' }}>
        {plans.map((p) => (
          <div key={p.id} className="crm-panel" style={{ margin: 0, border: p.id === ctx.membership.plan_id ? '2px solid var(--cobalt-600)' : '1px solid var(--border-subtle)' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: 4 }}>{p.name}</h2>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--cobalt-600)', marginBottom: 8 }}>&#8377;{p.price_inr.toLocaleString('en-IN')}/mo</div>
            <p style={{ fontSize: '0.84rem', color: 'var(--ink-600)', marginBottom: 12 }}>{p.summary}</p>
            <div style={{ fontSize: '0.78rem', color: 'var(--ink-500)', marginBottom: 14 }}>{p.max_seats} seats &bull; {p.max_branches} branches &bull; {p.modules.length} modules</div>
            {p.id === ctx.membership.plan_id ? <span className="tag-pill">Current Active Plan</span> : (
              <button type="button" className="btn btn--primary btn--sm" onClick={() => switchPlan(p.id)}>Switch to {p.name}</button>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

export function M23AuditLogsModule({ apiCall }) {
  const [logs, setLogs] = useState([]);
  const [err, setErr] = useState('');
  const [filter, setFilter] = useState({ ...DEFAULT_FILTER_STATE });

  useEffect(() => {
    apiCall('/api/tenant/audit-logs').then(async (r) => {
      if (!r) return;
      const d = await r.json();
      if (!r.ok) setErr(d.error || 'Access denied');
      else setLogs(d.logs || []);
    });
  }, []);

  if (err) return <div className="crm-panel">{err}</div>;

  const actions = Array.from(new Set(logs.map((l) => l.action).filter(Boolean)));
  const objTypes = Array.from(new Set(logs.map((l) => l.object_type).filter(Boolean)));
  const list = applyFilterSort(logs, filter, (l) => ({
    idText: shortCode(l.id, 'AUD'),
    name: `${l.actor_email || 'System'} ${l.action}`,
    details: `${l.object_id || ''} ${l.metadata_json || ''}`,
    status: l.action,
    extra: l.object_type,
    amount: 0,
    createdAt: l.created_at,
  }));

  return (
    <>
      <div className="crm-page-head">
        <div>
          <span className="crm-eyebrow-tag">M23 &bull; Security &amp; Governance Trail</span>
          <h1 className="crm-page-title">Immutable Audit &amp; Security Log</h1>
          <p className="crm-page-sub">Search by event ID, actor email, object type, date/time window, or sort chronologically.</p>
        </div>
      </div>

      <CrmFilterToolbar
        searchPlaceholder="Search event ID, actor email, action, metadata, date/time..."
        statuses={actions}
        extraLabel="Object Type"
        extras={objTypes}
        sortOptions={[
          ['newest', 'Newest First (Date & Time)'],
          ['oldest', 'Oldest First'],
          ['name_asc', 'Actor / Action (A → Z)'],
          ['name_desc', 'Actor / Action (Z → A)'],
          ['id_asc', 'Event ID (Ascending)'],
        ]}
        state={filter}
        setState={setFilter}
        totalCount={logs.length}
        visibleCount={list.length}
      />

      <div className="crm-panel">
        <div className="crm-table-wrap">
          <table className="crm-table">
            <thead><tr><th>Event ID</th><th>Date &amp; Time</th><th>Actor</th><th>Action</th><th>Object</th><th>Metadata</th></tr></thead>
            <tbody>
              {list.length ? list.map((l) => {
                const dt = formatDateTime(l.created_at);
                return (
                  <tr key={l.id}>
                    <td><span className="crm-id-code">{shortCode(l.id, 'AUD')}</span></td>
                    <td className="crm-dt-text"><strong>{dt.date}</strong><br />{dt.time}</td>
                    <td>{l.actor_email || 'System'}</td>
                    <td><code>{l.action}</code></td>
                    <td>{l.object_type}</td>
                    <td style={{ fontSize: '0.78rem', whiteSpace: 'normal', maxWidth: 340 }}>{l.metadata_json}</td>
                  </tr>
                );
              }) : <tr><td colSpan="6" style={{ textAlign: 'center', color: 'var(--ink-500)', padding: 24 }}>No audit events match your filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

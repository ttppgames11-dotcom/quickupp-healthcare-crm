import React, { useEffect, useState } from 'react';
import { applyFilterSort, formatDateTime } from '../../../crm/moduleSchemas';
import CrmFilterToolbar, { DEFAULT_FILTER_STATE } from '../CrmFilterToolbar';

const STAGES = ['New', 'Contacted', 'Qualified', 'Appointment Scheduled', 'Visited', 'Lost'];

export default function M02LeadsModule({ apiCall, showToast, canPerm, meData, onNavigateModule }) {
  const [ld, setLd] = useState(null);
  const [ov, setOv] = useState({ members: [], branches: [] });
  const [filter, setFilter] = useState({ ...DEFAULT_FILTER_STATE });
  const [showImport, setShowImport] = useState(false);
  const [csvText, setCsvText] = useState('');
  const [editLead, setEditLead] = useState(null);
  const [newLead, setNewLead] = useState({ full_name: '', phone: '', email: '', source: 'Google Ads', estimated_value: 35000, branch_id: '', notes: '' });

  const loadData = async () => {
    const [r1, r2] = await Promise.all([apiCall('/api/modules/M02/leads'), apiCall('/api/tenant/overview')]);
    if (r1 && r1.ok) setLd(await r1.json());
    if (r2 && r2.ok) {
      const ovJson = await r2.json();
      setOv(ovJson);
      setNewLead((p) => ({ ...p, branch_id: p.branch_id || (ovJson.branches?.[0]?.id || '') }));
    }
  };

  useEffect(() => { loadData(); }, []);
  if (!ld) return <div className="crm-panel">Loading Leads CRM...</div>;

  const canCreate = canPerm('M02', 'create');
  const canEdit = canPerm('M02', 'edit');
  const canAssign = canPerm('M02', 'assign');
  const canExport = canPerm('M02', 'export');
  const canArchive = canPerm('M02', 'archive');
  const sources = Array.from(new Set(ld.leads.map((l) => l.source).filter(Boolean)));

  const list = applyFilterSort(ld.leads, filter, (r) => ({
    idText: r.lead_ref,
    name: r.full_name,
    details: `${r.phone} ${r.email || ''} ${r.branch_name || ''} ${r.owner_name || ''} ${r.utm_campaign || ''} ${r.notes || ''}`,
    status: r.stage,
    extra: r.source,
    amount: r.estimated_value,
    createdAt: r.created_at,
  }));

  const addLead = async (e) => {
    e.preventDefault();
    const r = await apiCall('/api/modules/M02/leads', {
      method: 'POST',
      body: JSON.stringify({ ...newLead, estimated_value: Number(newLead.estimated_value || 0), branch_id: newLead.branch_id || null }),
    });
    const d = await r.json();
    if (!r.ok) return showToast(d.error, true);
    showToast(`Lead created (${d.lead_ref})`);
    setNewLead((p) => ({ ...p, full_name: '', phone: '', email: '', notes: '' }));
    loadData();
  };

  const patchLead = async (id, patch) => {
    const r = await apiCall(`/api/modules/M02/leads/${id}`, { method: 'PATCH', body: JSON.stringify(patch) });
    const d = await r.json();
    showToast(r.ok ? 'Lead updated' : d.error, !r.ok);
    if (r.ok) { setEditLead(null); loadData(); }
  };

  const deleteLead = async (lead) => {
    if (!window.confirm(`Archive lead ${lead.lead_ref} (${lead.full_name})?`)) return;
    const r = await apiCall(`/api/modules/M02/leads/${lead.id}`, { method: 'DELETE' });
    const d = await r.json();
    showToast(r.ok ? `Lead ${lead.lead_ref} archived` : d.error, !r.ok);
    if (r.ok) { setEditLead(null); loadData(); }
  };

  const convertToDeal = async (lead) => {
    const r = await apiCall('/api/modules/M04/records', {
      method: 'POST',
      body: JSON.stringify({
        title: `${lead.full_name} — ${lead.source} Proposal`,
        amount: Number(lead.estimated_value || 35000),
        status: 'Proposal Sent',
        data: { account: lead.full_name, close_date: new Date(Date.now() + 86400000 * 14).toISOString().slice(0, 10), lead_ref: lead.lead_ref },
      }),
    });
    const d = await r.json();
    if (!r.ok) return showToast(d.error || 'Could not create Deal in M04', true);
    await apiCall(`/api/modules/M02/leads/${lead.id}`, { method: 'PATCH', body: JSON.stringify({ stage: 'Qualified' }) });
    showToast(`Converted ${lead.lead_ref} into M04 Deal & moved stage to Qualified`);
    loadData();
    onNavigateModule?.('M04');
  };

  const logFollowUpCall = async (lead) => {
    const note = window.prompt(`Log follow-up call summary for ${lead.full_name} (${lead.phone}):`, 'Connected — discussed treatment options');
    if (!note) return;
    const r = await apiCall('/api/modules/M05/records', {
      method: 'POST',
      body: JSON.stringify({
        title: `Follow-up Call: ${lead.full_name} (${lead.lead_ref})`,
        status: 'Connected',
        data: { type: 'Outbound Call', duration: note },
      }),
    });
    const d = await r.json();
    showToast(r.ok ? 'Call logged in M05 Telecalling' : d.error, !r.ok);
  };

  const importCsv = async () => {
    const rows = csvText.trim().split(/\r?\n/).map((line) => {
      const [full_name, phone, source] = line.split(',').map((s) => s.trim());
      return { full_name: full_name || '', phone: phone || '', source: source || 'CSV Import' };
    }).filter((x) => x.full_name && x.phone);
    if (!rows.length) return showToast('Paste at least one valid CSV line first', true);
    const r = await apiCall('/api/modules/M02/leads/import', { method: 'POST', body: JSON.stringify({ rows }) });
    const d = await r.json();
    showToast(r.ok ? `Imported ${d.created} leads (${d.duplicates_skipped} duplicates skipped)` : d.error, !r.ok);
    if (r.ok) { setCsvText(''); setShowImport(false); loadData(); }
  };

  const exportCsv = async () => {
    const er = await apiCall('/api/modules/M02/leads/export');
    if (!er) return;
    if (!er.ok) return showToast((await er.json()).error, true);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([await er.text()], { type: 'text/csv;charset=utf-8;' }));
    a.download = `${meData.active_context.membership.tenant_slug}-leads.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('Audited CSV exported');
  };

  return (
    <div className="crm-view-stack">
      <div className="crm-page-head">
        <div>
          <span className="crm-eyebrow-tag">M02 &bull; Leads Workspace ({ld.scope} scope)</span>
          <h1 className="crm-page-title">Patient &amp; Client Enquiry Pipeline</h1>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {canCreate && <button type="button" className="btn btn--secondary btn--sm" onClick={() => setShowImport((v) => !v)}>CSV Import</button>}
          <button type="button" className="btn btn--primary btn--sm" onClick={exportCsv}>{canExport ? 'Export CSV' : 'CSV Export (Locked)'}</button>
        </div>
      </div>

      {/* Stage Filter Strip */}
      <div className="crm-stage-strip">
        <button type="button" className={`crm-stage-chip ${filter.status === 'ALL' ? 'is-active' : ''}`} onClick={() => setFilter((p) => ({ ...p, status: 'ALL' }))}>
          All Stages ({ld.leads.length})
        </button>
        {STAGES.map((st) => {
          const cnt = ld.leads.filter((x) => x.stage === st).length;
          return (
            <button key={st} type="button" className={`crm-stage-chip ${filter.status === st ? 'is-active' : ''}`} onClick={() => setFilter((p) => ({ ...p, status: st }))}>
              {st} ({cnt})
            </button>
          );
        })}
      </div>

      {canCreate && (
        <div className="crm-panel">
          <h2 style={{ fontSize: '1rem', marginBottom: 10 }}>Add New Enquiry</h2>
          <form onSubmit={addLead} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
            <input type="text" className="form-input" placeholder="Full Name *" value={newLead.full_name} onChange={(e) => setNewLead((p) => ({ ...p, full_name: e.target.value }))} required />
            <input type="tel" className="form-input" placeholder="Phone *" value={newLead.phone} onChange={(e) => setNewLead((p) => ({ ...p, phone: e.target.value }))} required />
            <input type="email" className="form-input" placeholder="Email" value={newLead.email} onChange={(e) => setNewLead((p) => ({ ...p, email: e.target.value }))} />
            <input type="text" className="form-input" placeholder="Source" value={newLead.source} onChange={(e) => setNewLead((p) => ({ ...p, source: e.target.value }))} />
            <input type="number" className="form-input" placeholder="Value (INR)" value={newLead.estimated_value} onChange={(e) => setNewLead((p) => ({ ...p, estimated_value: e.target.value }))} />
            <select className="form-select" value={newLead.branch_id} onChange={(e) => setNewLead((p) => ({ ...p, branch_id: e.target.value }))}>
              {(ov.branches || []).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
            <button type="submit" className="btn btn--teal btn--sm">+ Create Lead</button>
          </form>

          {showImport && (
            <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border-subtle)' }}>
              <label className="form-label">Bulk Import CSV (<code>Full Name, Phone, Source</code>):</label>
              <textarea className="form-input" style={{ height: 'auto', minHeight: 72, padding: 10, fontFamily: 'monospace', fontSize: '0.82rem' }} value={csvText} onChange={(e) => setCsvText(e.target.value)} placeholder="Dr. Suresh Rao,+91 9823000111,Google Ads" />
              <button type="button" className="btn btn--primary btn--sm" style={{ marginTop: 8 }} onClick={importCsv}>Import with Phone Deduplication</button>
            </div>
          )}
        </div>
      )}

      <CrmFilterToolbar
        searchPlaceholder="Search Ref (APX-101), name, phone, notes, date..."
        statuses={STAGES}
        extraLabel="Source"
        extras={sources}
        state={filter}
        setState={setFilter}
        totalCount={ld.leads.length}
        visibleCount={list.length}
        summaryText={`• Value: ₹${list.reduce((s, r) => s + (Number(r.estimated_value) || 0), 0).toLocaleString('en-IN')}`}
      />

      <div className="crm-panel">
        <div className="crm-table-wrap">
          <table className="crm-table">
            <thead>
              <tr><th>Ref</th><th>Date &amp; Time</th><th>Lead Contact</th><th>Source &amp; Value</th><th>Branch</th><th>Owner</th><th>Stage</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {list.length ? list.map((r) => {
                const dt = formatDateTime(r.created_at);
                return (
                  <tr key={r.id}>
                    <td><span className="crm-id-code">{r.lead_ref}</span></td>
                    <td className="crm-dt-text"><strong>{dt.date}</strong><br />{dt.time}</td>
                    <td style={{ whiteSpace: 'normal', minWidth: 180 }}>
                      <strong>{r.full_name}</strong><br />
                      <small style={{ color: 'var(--ink-600)' }}>
                        <a href={`tel:${r.phone}`} style={{ color: 'var(--cobalt-600)' }}>{r.phone}</a> {r.email ? `• ${r.email}` : ''}
                      </small>
                    </td>
                    <td>{r.source}<br /><strong>&#8377;{Number(r.estimated_value || 0).toLocaleString('en-IN')}</strong></td>
                    <td>{r.branch_name || '-'}</td>
                    <td>
                      {canAssign ? (
                        <select className="form-select" style={{ height: 32, fontSize: '0.78rem' }} value={r.owner_membership_id || ''} onChange={(e) => patchLead(r.id, { owner_membership_id: e.target.value })}>
                          {(ov.members || []).map((m) => <option key={m.membership_id} value={m.membership_id}>{m.full_name}</option>)}
                        </select>
                      ) : (r.owner_name || '-')}
                    </td>
                    <td>
                      {canEdit ? (
                        <select className="form-select" style={{ height: 32, fontSize: '0.78rem' }} value={r.stage} onChange={(e) => patchLead(r.id, { stage: e.target.value })}>
                          {STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
                        </select>
                      ) : r.stage}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {canPerm('M05', 'create') && <button type="button" className="btn btn--secondary btn--sm" onClick={() => logFollowUpCall(r)} title="Log call to M05">Log Call</button>}
                        {canPerm('M04', 'create') && <button type="button" className="btn btn--secondary btn--sm" onClick={() => convertToDeal(r)} title="Convert to M04 Deal">&rarr; Deal</button>}
                        {canEdit && <button type="button" className="btn btn--secondary btn--sm" onClick={() => setEditLead({ ...r })}>Edit</button>}
                        {canArchive && <button type="button" className="btn btn--danger-outline btn--sm" onClick={() => deleteLead(r)}>Delete</button>}
                      </div>
                    </td>
                  </tr>
                );
              }) : <tr><td colSpan="8" style={{ textAlign: 'center', padding: 24, color: 'var(--ink-500)' }}>No matching leads.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {editLead && (
        <div className="guide-modal-backdrop is-open" role="dialog" aria-modal="true" onClick={() => setEditLead(null)}>
          <div className="guide-modal crm-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="crm-modal-header">
              <div>
                <span className="crm-id-code">{editLead.lead_ref}</span>
                <h2 style={{ fontSize: '1.2rem', margin: '6px 0 0' }}>Edit Lead Profile</h2>
              </div>
              <button type="button" className="crm-close-btn" onClick={() => setEditLead(null)}>&times;</button>
            </div>
            <form
              className="audit-form"
              onSubmit={(e) => {
                e.preventDefault();
                patchLead(editLead.id, {
                  full_name: editLead.full_name,
                  phone: editLead.phone,
                  email: editLead.email,
                  source: editLead.source,
                  estimated_value: Number(editLead.estimated_value || 0),
                  stage: editLead.stage,
                  notes: editLead.notes,
                });
              }}
            >
              <div className="form-row-2">
                <div className="form-field"><label className="form-label">Full Name</label><input className="form-input" value={editLead.full_name} onChange={(e) => setEditLead((p) => ({ ...p, full_name: e.target.value }))} required /></div>
                <div className="form-field"><label className="form-label">Phone</label><input className="form-input" value={editLead.phone} onChange={(e) => setEditLead((p) => ({ ...p, phone: e.target.value }))} required /></div>
              </div>
              <div className="form-row-2">
                <div className="form-field"><label className="form-label">Email</label><input type="email" className="form-input" value={editLead.email || ''} onChange={(e) => setEditLead((p) => ({ ...p, email: e.target.value }))} /></div>
                <div className="form-field"><label className="form-label">Source</label><input className="form-input" value={editLead.source} onChange={(e) => setEditLead((p) => ({ ...p, source: e.target.value }))} /></div>
              </div>
              <div className="form-row-2">
                <div className="form-field"><label className="form-label">Est. Value (INR)</label><input type="number" className="form-input" value={editLead.estimated_value} onChange={(e) => setEditLead((p) => ({ ...p, estimated_value: e.target.value }))} /></div>
                <div className="form-field">
                  <label className="form-label">Pipeline Stage</label>
                  <select className="form-select" value={editLead.stage} onChange={(e) => setEditLead((p) => ({ ...p, stage: e.target.value }))}>
                    {STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-field"><label className="form-label">Counsellor Notes</label><textarea className="form-input" style={{ height: 'auto', minHeight: 68, padding: 10 }} value={editLead.notes || ''} onChange={(e) => setEditLead((p) => ({ ...p, notes: e.target.value }))} /></div>
              <div className="crm-modal-actions">
                {canArchive && <button type="button" className="btn btn--danger-outline btn--sm" onClick={() => deleteLead(editLead)}>Archive Lead</button>}
                <button type="submit" className="btn btn--primary btn--sm">Save Lead Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

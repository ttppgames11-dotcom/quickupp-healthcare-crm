import React, { useState } from 'react';
import { formatDateTime, shortCode } from '../../../crm/moduleSchemas';
import CrmFilterToolbar from '../CrmFilterToolbar';
import RecordModal from './RecordModal';

function ShellWrap({ crud, modCode, modInfo, banner, children }) {
  return (
    <div className="crm-view-stack">
      <div className="crm-page-head">
        <div>
          <span className="crm-eyebrow-tag">{modCode} &bull; {crud.schema.eyebrow}</span>
          <h1 className="crm-page-title">{modInfo.name}</h1>
        </div>
        {crud.canCreate && (
          <button type="button" className="btn btn--primary btn--sm" onClick={() => crud.setModalMode('create')}>
            + New {crud.schema.idPrefix}
          </button>
        )}
      </div>

      {banner}

      <CrmFilterToolbar
        searchPlaceholder={`Search ${modInfo.name} by ID, title, details, date...`}
        statuses={crud.statuses}
        extraLabel={crud.schema.extraFilterLabel}
        extras={crud.extras}
        state={crud.filter}
        setState={crud.setFilter}
        totalCount={crud.records.length}
        visibleCount={crud.list.length}
      />

      {children}

      {crud.modalMode && (
        <RecordModal
          schema={crud.schema}
          modInfo={modInfo}
          initial={crud.modalMode === 'create' ? null : crud.modalMode}
          onClose={() => crud.setModalMode(null)}
          onSave={crud.saveRecord}
        />
      )}
    </div>
  );
}

/* M08: Department Grouped HR Roster Cards */
export function M08HrmsView({ crud, modInfo }) {
  return (
    <ShellWrap crud={crud} modCode="M08" modInfo={modInfo}>
      <div style={{ display: 'grid', gap: 10 }}>
        {crud.list.length ? crud.list.map((r) => {
          const onLeave = /leave/i.test(r.status);
          return (
            <div key={r.id} className="crm-roster-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span className={`crm-status-dot ${onLeave ? 'is-amber' : 'is-green'}`} title={r.status} />
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{r.title}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--ink-500)' }}>
                    <span className="crm-id-code" style={{ marginRight: 6 }}>{shortCode(r.id, 'EMP')}</span>
                    Dept: <strong>{r.data?.department || '-'}</strong> &middot; {r.data?.shift || '-'}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <strong>&#8377;{Number(r.amount || 0).toLocaleString('en-IN')}/mo</strong>
                <span className="tag-pill">{r.status}</span>
                {crud.canEdit && <button type="button" className="crm-text-btn" onClick={() => crud.setModalMode(r)}>Edit</button>}
                {crud.canDelete && <button type="button" className="crm-text-btn crm-text-btn--danger" onClick={() => crud.removeRecord(r)}>Delete</button>}
              </div>
            </div>
          );
        }) : <div className="crm-panel crm-muted-empty">No staff records match filters.</div>}
      </div>
    </ShellWrap>
  );
}

/* M09: Restricted Compensation Ledger + Field Mask Drawer */
export function M09PayrollView({ crud, modInfo }) {
  const [inspectRec, setInspectRec] = useState(null);
  return (
    <ShellWrap
      crud={crud}
      modCode="M09"
      modInfo={modInfo}
      banner={(
        <div className="crm-banner-warn" style={{ background: crud.sensitiveUnlocked ? '#ECFDF5' : '#FFF7ED', borderColor: crud.sensitiveUnlocked ? '#6EE7B7' : '#FDBA74', color: crud.sensitiveUnlocked ? '#065F46' : '#9A3412' }}>
          <span>
            <strong>Compensation Security Guardrail:</strong>{' '}
            {crud.sensitiveUnlocked ? 'Explicit M09 view_sensitive granted — Bank/PAN details visible.' : 'Bank account, PAN, and salary structure masked (***RESTRICTED***) unless T01 toggles sensitive grant.'}
          </span>
        </div>
      )}
    >
      <div className="crm-panel">
        <div className="crm-table-wrap">
          <table className="crm-table">
            <thead><tr><th>Run ID</th><th>Employee</th><th>Pay Period</th><th>Department</th><th>Net Pay</th><th>Bank / PAN Mask</th><th>Actions</th></tr></thead>
            <tbody>
              {crud.list.map((r) => (
                <tr key={r.id}>
                  <td><span className="crm-id-code">{shortCode(r.id, 'PAY')}</span></td>
                  <td><strong>{r.title}</strong></td>
                  <td>{r.data?.pay_month || '-'}</td>
                  <td>{r.data?.department || '-'}</td>
                  <td style={{ fontVariantNumeric: 'tabular-nums' }}><strong>&#8377;{Number(r.amount || 0).toLocaleString('en-IN')}</strong></td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.78rem' }}>{r.sensitive_fields?.bank_account || '***RESTRICTED***'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="btn btn--secondary btn--sm" onClick={() => setInspectRec(r)}>Inspect</button>
                      {crud.canEdit && <button type="button" className="crm-text-btn" onClick={() => crud.setModalMode(r)}>Edit</button>}
                      {crud.canDelete && <button type="button" className="crm-text-btn crm-text-btn--danger" onClick={() => crud.removeRecord(r)}>Delete</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {inspectRec && (
        <div className="guide-modal-backdrop is-open" onClick={() => setInspectRec(null)}>
          <div className="guide-modal crm-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="crm-modal-header">
              <h2 style={{ fontSize: '1.15rem', margin: 0 }}>{inspectRec.title}</h2>
              <button type="button" className="crm-close-btn" onClick={() => setInspectRec(null)}>&times;</button>
            </div>
            <div style={{ display: 'grid', gap: 8, fontSize: '0.88rem' }}>
              <div><strong>Net Amount:</strong> &#8377;{Number(inspectRec.amount || 0).toLocaleString('en-IN')}</div>
              {Object.entries(inspectRec.sensitive_fields || {}).map(([k, v]) => (
                <div key={k}><strong>{k}:</strong> <code>{v}</code></div>
              ))}
              {Object.entries(inspectRec.data || {}).map(([k, v]) => (
                <div key={k}><strong>{k}:</strong> {v}</div>
              ))}
            </div>
          </div>
        </div>
      )}
    </ShellWrap>
  );
}

/* M10: Maker-Checker Finance Approval Queue */
export function M10FinanceView({ crud, modInfo, currentMembershipId }) {
  const pendingAmt = crud.list.filter((r) => r.status === 'Pending Approval').reduce((s, r) => s + (Number(r.amount) || 0), 0);
  const approvedAmt = crud.list.filter((r) => r.status === 'Approved').reduce((s, r) => s + (Number(r.amount) || 0), 0);

  return (
    <ShellWrap
      crud={crud}
      modCode="M10"
      modInfo={modInfo}
      banner={(
        <div className="crm-finance-strip">
          <div><span>Pending Maker-Checker Queue</span><strong>&#8377;{pendingAmt.toLocaleString('en-IN')}</strong></div>
          <div><span>Approved Disbursements</span><strong>&#8377;{approvedAmt.toLocaleString('en-IN')}</strong></div>
          <div><span>Rule Enforcement</span><strong>Non-Self-Approval Active</strong></div>
        </div>
      )}
    >
      <div style={{ display: 'grid', gap: 12 }}>
        {crud.list.length ? crud.list.map((r) => {
          const isCreator = r.created_by_membership_id && r.created_by_membership_id === currentMembershipId;
          const dt = formatDateTime(r.created_at);
          return (
            <div key={r.id} className="crm-panel" style={{ margin: 0, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
              <div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                  <span className="crm-id-code">{shortCode(r.id, 'EXP')}</span>
                  <span className="tag-pill">{r.status}</span>
                  <span className="crm-dt-text">{dt.date} {dt.time}</span>
                </div>
                <strong style={{ fontSize: '1rem', color: 'var(--navy-900)' }}>{r.title}</strong>
                <div style={{ fontSize: '0.82rem', color: 'var(--ink-500)', marginTop: 4 }}>
                  Category: {r.data?.category || '-'} &bull; Vendor: {r.data?.vendor || '-'} {isCreator ? '• Submitted by You (Requires Peer Approval)' : ''}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <strong style={{ fontSize: '1.1rem', color: 'var(--navy-900)', fontVariantNumeric: 'tabular-nums' }}>&#8377;{Number(r.amount || 0).toLocaleString('en-IN')}</strong>
                {crud.canApprove && r.status !== 'Approved' && (
                  <button type="button" className="btn btn--teal btn--sm" onClick={() => crud.approveRecord(r.id)}>
                    Approve
                  </button>
                )}
                {crud.canEdit && <button type="button" className="crm-text-btn" onClick={() => crud.setModalMode(r)}>Edit</button>}
                {crud.canDelete && <button type="button" className="crm-text-btn crm-text-btn--danger" onClick={() => crud.removeRecord(r)}>Delete</button>}
              </div>
            </div>
          );
        }) : <div className="crm-panel crm-muted-empty">No finance entries match criteria.</div>}
      </div>
    </ShellWrap>
  );
}

/* M11: Project Delivery Milestone Tracks */
export function M11ProjectsView({ crud, modInfo }) {
  return (
    <ShellWrap crud={crud} modCode="M11" modInfo={modInfo}>
      <div style={{ display: 'grid', gap: 12 }}>
        {crud.list.map((r) => {
          const pctMatch = String(r.data?.owner || '').match(/(\d+)%/);
          const pct = r.status === 'Completed' ? 100 : pctMatch ? Number(pctMatch[1]) : r.status === 'Review' ? 88 : 52;
          return (
            <div key={r.id} className="crm-panel" style={{ margin: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 8 }}>
                <div>
                  <span className="crm-id-code" style={{ marginRight: 8 }}>{shortCode(r.id, 'PRJ')}</span>
                  <strong style={{ color: 'var(--navy-900)' }}>{r.title}</strong>
                </div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <span>Due: <strong>{r.data?.deadline || '-'}</strong></span>
                  <strong>&#8377;{Number(r.amount || 0).toLocaleString('en-IN')}</strong>
                  <span className="tag-pill">{pct}%</span>
                  {crud.canEdit && <button type="button" className="crm-text-btn" onClick={() => crud.setModalMode(r)}>Edit</button>}
                  {crud.canDelete && <button type="button" className="crm-text-btn crm-text-btn--danger" onClick={() => crud.removeRecord(r)}>Delete</button>}
                </div>
              </div>
              <div className="crm-bar-track"><div className="crm-bar-fill" style={{ width: `${pct}%` }} /></div>
            </div>
          );
        })}
      </div>
    </ShellWrap>
  );
}

/* M12: Sprint Backlog & QA Compact Rows */
export function M12SprintView({ crud, modInfo }) {
  const nextStatus = (st) => {
    const idx = crud.statuses.indexOf(st);
    return crud.statuses[(idx + 1) % crud.statuses.length];
  };
  return (
    <ShellWrap crud={crud} modCode="M12" modInfo={modInfo}>
      <div className="crm-panel" style={{ padding: 0, overflow: 'hidden' }}>
        {crud.list.map((r) => {
          const pri = r.data?.priority || 'Normal';
          const borderClr = /crit/i.test(pri) ? '#DC2626' : /high/i.test(pri) ? '#D97706' : '#0284C7';
          return (
            <div key={r.id} className="crm-issue-row" style={{ borderLeft: `4px solid ${borderClr}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span className="crm-id-code">{shortCode(r.id, 'TSK')}</span>
                <strong style={{ color: 'var(--navy-900)' }}>{r.title}</strong>
                <span className="tag-pill">{r.data?.sprint || 'Backlog'}</span>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: borderClr }}>{pri}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {crud.canEdit ? (
                  <button type="button" className="btn btn--secondary btn--sm" onClick={() => crud.quickPatch(r.id, { status: nextStatus(r.status) })}>
                    {r.status} &rarr;
                  </button>
                ) : <span className="tag-pill">{r.status}</span>}
                {crud.canEdit && <button type="button" className="crm-text-btn" onClick={() => crud.setModalMode(r)}>Edit</button>}
                {crud.canDelete && <button type="button" className="crm-text-btn crm-text-btn--danger" onClick={() => crud.removeRecord(r)}>Delete</button>}
              </div>
            </div>
          );
        })}
      </div>
    </ShellWrap>
  );
}

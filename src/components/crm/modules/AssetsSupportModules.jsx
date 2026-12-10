import React, { useState } from 'react';
import { formatDateTime, shortCode } from '../../../crm/moduleSchemas';
import CrmFilterToolbar from '../CrmFilterToolbar';
import RecordModal from './RecordModal';

function CommonModHeader({ crud, modCode, modInfo, children }) {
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

/* M13: Equipment Serial Plate Registry Cards */
export function M13InventoryView({ crud, modInfo }) {
  return (
    <CommonModHeader crud={crud} modCode="M13" modInfo={modInfo}>
      <div className="crm-dir-grid">
        {crud.list.map((r) => (
          <article key={r.id} className="crm-dir-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <code className="crm-serial-plate">{r.data?.asset_tag || shortCode(r.id, 'AST')}</code>
              <span className="tag-pill">{r.status}</span>
            </div>
            <h3 style={{ fontSize: '0.96rem', color: 'var(--navy-900)', margin: '4px 0 8px' }}>{r.title}</h3>
            <div style={{ fontSize: '0.82rem', color: 'var(--ink-600)' }}>{r.data?.warranty || 'Active Coverage'}</div>
            <div style={{ fontWeight: 800, color: 'var(--cobalt-600)', marginTop: 8 }}>&#8377;{Number(r.amount || 0).toLocaleString('en-IN')}</div>
            <div className="crm-card-foot" style={{ marginTop: 10 }}>
              <span className="crm-dt-text">{formatDateTime(r.created_at).date}</span>
              <div className="crm-card-actions">
                {crud.canEdit && <button type="button" className="crm-text-btn" onClick={() => crud.setModalMode(r)}>Edit</button>}
                {crud.canDelete && <button type="button" className="crm-text-btn crm-text-btn--danger" onClick={() => crud.removeRecord(r)}>Delete</button>}
              </div>
            </div>
          </article>
        ))}
      </div>
    </CommonModHeader>
  );
}

/* M14: Billing, PO & Invoices Ledger + Preview Modal */
export function M14ProcurementView({ crud, modInfo }) {
  const [preview, setPreview] = useState(null);
  return (
    <CommonModHeader crud={crud} modCode="M14" modInfo={modInfo}>
      <div className="crm-panel">
        <div className="crm-table-wrap">
          <table className="crm-table">
            <thead><tr><th>Doc #</th><th>Date</th><th>Document Title</th><th>Type</th><th>Party / Entity</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {crud.list.map((r) => (
                <tr key={r.id}>
                  <td><span className="crm-id-code">{shortCode(r.id, 'INV')}</span></td>
                  <td className="crm-dt-text">{formatDateTime(r.created_at).date}</td>
                  <td><strong>{r.title}</strong></td>
                  <td><span className="tag-pill">{r.data?.doc_type || 'Invoice'}</span></td>
                  <td>{r.data?.party || '-'}</td>
                  <td><strong>&#8377;{Number(r.amount || 0).toLocaleString('en-IN')}</strong></td>
                  <td>{r.status}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="btn btn--secondary btn--sm" onClick={() => setPreview(r)}>Preview</button>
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

      {preview && (
        <div className="guide-modal-backdrop is-open" onClick={() => setPreview(null)}>
          <div className="guide-modal crm-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="crm-modal-header">
              <div>
                <span className="crm-id-code">{shortCode(preview.id, 'INV')}</span>
                <h2 style={{ fontSize: '1.2rem', margin: '6px 0 0' }}>{preview.data?.doc_type || 'Tax Invoice'}</h2>
              </div>
              <button type="button" className="crm-close-btn" onClick={() => setPreview(null)}>&times;</button>
            </div>
            <div style={{ border: '1px solid #CBD5E1', borderRadius: 10, padding: 18, background: '#FFFFFF' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: '0.82rem', color: '#475569' }}>
                <div><strong>QUICKUPP SOFTECH PVT. LTD.</strong><br />Hinjewadi Phase 1, Pune</div>
                <div style={{ textAlign: 'right' }}><strong>Date:</strong> {formatDateTime(preview.created_at).date}<br /><strong>Status:</strong> {preview.status}</div>
              </div>
              <div style={{ fontWeight: 700, fontSize: '1.02rem', marginBottom: 4 }}>{preview.title}</div>
              <div style={{ fontSize: '0.84rem', color: 'var(--ink-600)', marginBottom: 14 }}>Bill To: {preview.data?.party || 'Client Organization'}</div>
              <div style={{ display: 'grid', gap: 6, borderTop: '1px solid #E2E8F0', paddingTop: 10, fontSize: '0.86rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><span>&#8377;{Number(preview.amount || 0).toLocaleString('en-IN')}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B' }}><span>GST (18%)</span><span>&#8377;{Math.round(Number(preview.amount || 0) * 0.18).toLocaleString('en-IN')}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #E2E8F0', paddingTop: 8, fontSize: '1.08rem' }}>
                  <strong>Grand Total</strong>
                  <strong style={{ color: 'var(--navy-900)' }}>&#8377;{Math.round(Number(preview.amount || 0) * 1.18).toLocaleString('en-IN')}</strong>
                </div>
              </div>
            </div>
            <div className="crm-modal-actions">
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => window.print()}>Print / Save PDF</button>
              <button type="button" className="btn btn--primary btn--sm" onClick={() => setPreview(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </CommonModHeader>
  );
}

/* M15: Two-Pane Helpdesk Ticket Inbox */
export function M15SupportDeskView({ crud, modInfo }) {
  const [selectedId, setSelectedId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const active = crud.list.find((r) => r.id === selectedId) || crud.list[0] || null;

  const appendNote = async (e) => {
    e.preventDefault();
    if (!active || !replyText.trim()) return;
    const stamp = formatDateTime(Math.floor(Date.now() / 1000)).full;
    const prev = active.data?.notes ? `${active.data.notes}\n` : '';
    const updatedNotes = `${prev}[${stamp}] ${replyText.trim()}`;
    await crud.quickPatch(active.id, { data: { ...(active.data || {}), notes: updatedNotes } }, 'Ticket update saved');
    setReplyText('');
  };

  return (
    <CommonModHeader crud={crud} modCode="M15" modInfo={modInfo}>
      <div className="crm-inbox-split">
        <div className="crm-inbox-list">
          {crud.list.length ? crud.list.map((r) => (
            <button
              key={r.id}
              type="button"
              className={`crm-inbox-item ${active?.id === r.id ? 'is-selected' : ''}`}
              onClick={() => setSelectedId(r.id)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span className="crm-id-code">{shortCode(r.id, 'TKT')}</span>
                <span className="tag-pill">{r.status}</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--navy-900)', textAlign: 'left' }}>{r.title}</div>
              <div style={{ fontSize: '0.76rem', color: 'var(--ink-500)', marginTop: 4 }}>
                {r.data?.priority || 'Normal'} &bull; {r.data?.channel || 'Portal'}
              </div>
            </button>
          )) : <p className="crm-muted-empty" style={{ padding: 16 }}>No tickets in inbox.</p>}
        </div>

        <div className="crm-panel" style={{ margin: 0 }}>
          {active ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, paddingBottom: 14, borderBottom: '1px solid var(--border-subtle)', marginBottom: 14 }}>
                <div>
                  <span className="crm-id-code">{shortCode(active.id, 'TKT')}</span>
                  <h2 style={{ fontSize: '1.2rem', margin: '8px 0 4px' }}>{active.title}</h2>
                  <div style={{ fontSize: '0.82rem', color: 'var(--ink-500)' }}>
                    Logged {formatDateTime(active.created_at).full} &bull; Channel: {active.data?.channel || 'Portal'}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {crud.canEdit && <button type="button" className="btn btn--secondary btn--sm" onClick={() => crud.setModalMode(active)}>Edit Ticket</button>}
                  {crud.canDelete && <button type="button" className="btn btn--danger-outline btn--sm" onClick={() => crud.removeRecord(active)}>Delete</button>}
                </div>
              </div>
              <div style={{ display: 'grid', gap: 12 }}>
                <div><strong>SLA Priority:</strong> {active.data?.priority || 'Normal'}</div>
                {active.portal_email && <div><strong>External Portal Account:</strong> {active.portal_email}</div>}
                <div>
                  <strong>Activity &amp; Resolution Notes:</strong>
                  <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontSize: '0.84rem', color: 'var(--ink-700)', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 8, padding: 10, marginTop: 6 }}>
                    {active.data?.notes || 'No resolution notes recorded yet.'}
                  </pre>
                </div>
                {crud.canEdit && (
                  <>
                    <form onSubmit={appendNote} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <input type="text" className="form-input" style={{ flex: '1 1 220px' }} placeholder="Add timestamped update or internal reply..." value={replyText} onChange={(e) => setReplyText(e.target.value)} />
                      <button type="submit" className="btn btn--primary btn--sm">Post Update</button>
                    </form>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                      <span className="form-label" style={{ margin: 0 }}>Transition:</span>
                      {crud.statuses.map((st) => (
                        <button key={st} type="button" className={`btn btn--sm ${active.status === st ? 'btn--primary' : 'btn--secondary'}`} onClick={() => crud.quickPatch(active.id, { status: st })}>
                          {st}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </>
          ) : <p className="crm-muted-empty">Select a ticket from the left queue to inspect details.</p>}
        </div>
      </div>
    </CommonModHeader>
  );
}

/* M16: Document Shelf */
export function M16DocsVaultView({ crud, modInfo }) {
  return (
    <CommonModHeader crud={crud} modCode="M16" modInfo={modInfo}>
      <div className="crm-panel" style={{ padding: 0, overflow: 'hidden' }}>
        {crud.list.map((r) => (
          <div key={r.id} className="crm-issue-row">
            <div>
              <span className="crm-id-code" style={{ marginRight: 8 }}>{shortCode(r.id, 'DOC')}</span>
              <strong style={{ color: 'var(--navy-900)' }}>{r.title}</strong>
              <div style={{ fontSize: '0.8rem', color: 'var(--ink-500)', marginTop: 3 }}>
                Category: <strong>{r.data?.category || 'General'}</strong> &bull; {r.data?.version || 'v1.0'} &bull; Updated {formatDateTime(r.created_at).date}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span className="tag-pill">{r.status}</span>
              {crud.canEdit && <button type="button" className="crm-text-btn" onClick={() => crud.setModalMode(r)}>Edit</button>}
              {crud.canDelete && <button type="button" className="crm-text-btn crm-text-btn--danger" onClick={() => crud.removeRecord(r)}>Delete</button>}
            </div>
          </div>
        ))}
      </div>
    </CommonModHeader>
  );
}

/* M17: Trigger -> Action Automation Rules */
export function M17AutomationsView({ crud, modInfo }) {
  return (
    <CommonModHeader crud={crud} modCode="M17" modInfo={modInfo}>
      <div style={{ display: 'grid', gap: 12 }}>
        {crud.list.map((r) => {
          const on = r.status === 'Enabled';
          return (
            <div key={r.id} className="crm-panel" style={{ margin: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 10 }}>
                <div>
                  <span className="crm-id-code" style={{ marginRight: 8 }}>{shortCode(r.id, 'RUL')}</span>
                  <strong>{r.title}</strong>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {crud.canEdit && (
                    <button type="button" className={`btn btn--sm ${on ? 'btn--teal' : 'btn--secondary'}`} onClick={() => crud.quickPatch(r.id, { status: on ? 'Paused' : 'Enabled' }, `Rule ${on ? 'Paused' : 'Enabled'}`)}>
                      {on ? 'Enabled' : r.status}
                    </button>
                  )}
                  {crud.canEdit && <button type="button" className="crm-text-btn" onClick={() => crud.setModalMode(r)}>Edit</button>}
                  {crud.canDelete && <button type="button" className="crm-text-btn crm-text-btn--danger" onClick={() => crud.removeRecord(r)}>Delete</button>}
                </div>
              </div>
              <div className="crm-flow-strip">
                <span className="crm-flow-node">Trigger: {r.data?.trigger || 'Event'}</span>
                <span className="crm-flow-arrow">&rarr;</span>
                <span className="crm-flow-node crm-flow-node--act">Action: {r.data?.action || 'Execute'}</span>
              </div>
            </div>
          );
        })}
      </div>
    </CommonModHeader>
  );
}

/* M18: Scheduled Analytics Reports + CSV Snapshot Export */
export function M18ReportsView({ crud, modInfo, showToast }) {
  const exportSnap = (r) => {
    const csv = `ID,Title,Cadence,Scope,Status,Generated\n${shortCode(r.id, 'RPT')},"${r.title}","${r.data?.cadence || '-'}","${r.data?.scope || '-'}",${r.status},${formatDateTime(r.created_at).full}\n`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `${shortCode(r.id, 'report')}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('Report snapshot downloaded');
  };

  return (
    <CommonModHeader crud={crud} modCode="M18" modInfo={modInfo}>
      <div className="crm-dir-grid">
        {crud.list.map((r, i) => (
          <article key={r.id} className="crm-dir-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="crm-id-code">{shortCode(r.id, 'RPT')}</span>
              <span className="tag-pill">{r.status}</span>
            </div>
            <h3 style={{ fontSize: '0.96rem', margin: '10px 0 4px' }}>{r.title}</h3>
            <div style={{ fontSize: '0.8rem', color: 'var(--ink-500)', marginBottom: 12 }}>{r.data?.cadence || 'On Demand'} &bull; {r.data?.scope || 'Tenant'}</div>
            <div className="crm-spark-bars" aria-hidden="true">
              {[38 + ((i * 19) % 45), 62, 48, 84, 71, 95].map((h, idx) => (
                <span key={idx} style={{ height: `${h}%` }} />
              ))}
            </div>
            <div className="crm-card-foot" style={{ marginTop: 12 }}>
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => exportSnap(r)}>Download CSV</button>
              <div className="crm-card-actions">
                {crud.canEdit && <button type="button" className="crm-text-btn" onClick={() => crud.setModalMode(r)}>Edit</button>}
                {crud.canDelete && <button type="button" className="crm-text-btn crm-text-btn--danger" onClick={() => crud.removeRecord(r)}>Delete</button>}
              </div>
            </div>
          </article>
        ))}
      </div>
    </CommonModHeader>
  );
}

/* M19: Messaging Templates + One-Click Copy + M24 Portal View */
export function M19TemplatesAndM24View({ crud, modCode, modInfo, showToast }) {
  const copyTpl = (r) => {
    navigator.clipboard?.writeText(`${r.title} [${r.data?.template_id || ''}]`);
    showToast('Template copied to clipboard');
  };

  return (
    <CommonModHeader crud={crud} modCode={modCode} modInfo={modInfo}>
      <div className="crm-dir-grid">
        {crud.list.map((r) => (
          <article key={r.id} className="crm-dir-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className="tag-pill">{modCode === 'M19' ? (r.data?.channel || 'WhatsApp') : (r.status)}</span>
              <span className="crm-id-code">{shortCode(r.id, crud.schema.idPrefix)}</span>
            </div>
            <h3 style={{ fontSize: '0.96rem', marginBottom: 6 }}>{r.title}</h3>
            <div style={{ fontSize: '0.8rem', color: 'var(--ink-600)' }}>
              {modCode === 'M19' ? (
                <code>{r.data?.template_id || 'TEMPLATE_ID'}</code>
              ) : (
                <>
                  <div><strong>Client:</strong> {r.portal_email || r.data?.portal_email || '-'}</div>
                  <div><strong>Value:</strong> &#8377;{Number(r.amount || 0).toLocaleString('en-IN')}</div>
                </>
              )}
            </div>
            <div className="crm-card-foot" style={{ marginTop: 12 }}>
              {modCode === 'M19' ? (
                <button type="button" className="btn btn--secondary btn--sm" onClick={() => copyTpl(r)}>Copy Template</button>
              ) : (
                <span className="crm-dt-text">{formatDateTime(r.created_at).date}</span>
              )}
              <div className="crm-card-actions">
                {crud.canEdit && <button type="button" className="crm-text-btn" onClick={() => crud.setModalMode(r)}>Edit</button>}
                {crud.canDelete && <button type="button" className="crm-text-btn crm-text-btn--danger" onClick={() => crud.removeRecord(r)}>Delete</button>}
              </div>
            </div>
          </article>
        ))}
      </div>
    </CommonModHeader>
  );
}

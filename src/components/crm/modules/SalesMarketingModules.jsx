import React, { useState } from 'react';
import { formatDateTime, shortCode } from '../../../crm/moduleSchemas';
import CrmFilterToolbar from '../CrmFilterToolbar';
import RecordModal from './RecordModal';

function ModuleFrame({ crud, modCode, modInfo, rightExtra, children }) {
  return (
    <div className="crm-view-stack">
      <div className="crm-page-head">
        <div>
          <span className="crm-eyebrow-tag">{modCode} &bull; {crud.schema.eyebrow}</span>
          <h1 className="crm-page-title">{modInfo.name}</h1>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {rightExtra}
          {crud.canCreate && (
            <button type="button" className="btn btn--primary btn--sm" onClick={() => crud.setModalMode('create')}>
              + New {crud.schema.idPrefix}
            </button>
          )}
        </div>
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

function CardActions({ crud, rec }) {
  return (
    <div className="crm-card-actions">
      {crud.canEdit && <button type="button" className="crm-text-btn" onClick={() => crud.setModalMode(rec)}>Edit</button>}
      {crud.canDelete && <button type="button" className="crm-text-btn crm-text-btn--danger" onClick={() => crud.removeRecord(rec)}>Delete</button>}
    </div>
  );
}

/* M03: 3-Column Account & Contact Directory Cards */
export function M03ContactsView({ crud, modInfo }) {
  return (
    <ModuleFrame crud={crud} modCode="M03" modInfo={modInfo}>
      <div className="crm-dir-grid">
        {crud.list.length ? crud.list.map((r) => {
          const dt = formatDateTime(r.created_at);
          const initials = (r.title || 'AC').split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
          return (
            <article key={r.id} className="crm-dir-card">
              <div className="crm-dir-card__head">
                <span className="crm-avatar-mono">{initials}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, alignItems: 'center' }}>
                    <span className="crm-id-code">{shortCode(r.id, 'CNT')}</span>
                    <span className="tag-pill">{r.status}</span>
                  </div>
                  <h3 style={{ fontSize: '0.98rem', margin: '6px 0 2px', color: 'var(--navy-900)' }}>{r.title}</h3>
                </div>
              </div>
              <div className="crm-dir-card__meta">
                <div><strong>Org:</strong> {r.data?.organization || '-'}</div>
                <div><strong>Contact:</strong> {r.data?.city || '-'}</div>
                <div><strong>Value:</strong> &#8377;{Number(r.amount || 0).toLocaleString('en-IN')}/yr</div>
              </div>
              <div className="crm-card-foot">
                <span className="crm-dt-text">{dt.date}</span>
                <CardActions crud={crud} rec={r} />
              </div>
            </article>
          );
        }) : <div className="crm-panel crm-muted-empty">No matching contacts.</div>}
      </div>
    </ModuleFrame>
  );
}

/* M04: 5-Column Interactive Pipeline Kanban Board + Table Toggle + Generate Invoice */
export function M04PipelineView({ crud, modInfo, apiCall, showToast, canPerm, onNavigateModule }) {
  const [boardView, setBoardView] = useState(true);
  const stages = crud.schema.statuses;

  const shiftStage = (rec, dir) => {
    const idx = stages.indexOf(rec.status);
    const next = stages[idx + dir];
    if (next) crud.quickPatch(rec.id, { status: next }, `Moved to ${next}`);
  };

  const generateInvoice = async (deal) => {
    const r = await apiCall('/api/modules/M14/records', {
      method: 'POST',
      body: JSON.stringify({
        title: `Invoice for ${deal.title}`,
        amount: Number(deal.amount || 0),
        status: 'Sent',
        data: { doc_type: 'Tax Invoice', party: deal.data?.account || 'Hospital Client', source_deal: shortCode(deal.id, 'DL') },
      }),
    });
    const d = await r.json();
    showToast(r.ok ? 'Invoice generated in M14 Billing' : d.error, !r.ok);
    if (r.ok) onNavigateModule?.('M14');
  };

  return (
    <ModuleFrame
      crud={crud}
      modCode="M04"
      modInfo={modInfo}
      rightExtra={(
        <button type="button" className="btn btn--secondary btn--sm" onClick={() => setBoardView((v) => !v)}>
          {boardView ? 'Switch to Table' : 'Switch to Stage Board'}
        </button>
      )}
    >
      {boardView ? (
        <div className="crm-pipeline-board">
          {stages.map((stage) => {
            const colItems = crud.list.filter((r) => r.status === stage);
            const colTotal = colItems.reduce((s, r) => s + (Number(r.amount) || 0), 0);
            return (
              <div key={stage} className="crm-pipeline-col">
                <div className="crm-pipeline-col__head">
                  <strong>{stage}</strong>
                  <span>{colItems.length} &bull; &#8377;{colTotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="crm-pipeline-col__body">
                  {colItems.map((r) => {
                    const idx = stages.indexOf(r.status);
                    return (
                      <div key={r.id} className="crm-pipeline-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className="crm-id-code">{shortCode(r.id, 'DL')}</span>
                          <CardActions crud={crud} rec={r} />
                        </div>
                        <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--navy-900)' }}>{r.title}</div>
                        <div style={{ fontWeight: 800, fontSize: '0.96rem', color: 'var(--cobalt-600)' }}>&#8377;{Number(r.amount || 0).toLocaleString('en-IN')}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--ink-500)' }}>{r.data?.account || '-'} &middot; {r.data?.close_date || '-'}</div>
                        {crud.canEdit && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, gap: 4 }}>
                            <button type="button" className="crm-mini-arrow" disabled={idx <= 0} onClick={() => shiftStage(r, -1)}>&larr;</button>
                            {canPerm?.('M14', 'create') && (
                              <button type="button" className="crm-text-btn" style={{ fontSize: '0.72rem' }} onClick={() => generateInvoice(r)}>+ Invoice</button>
                            )}
                            <button type="button" className="crm-mini-arrow" disabled={idx < 0 || idx >= stages.length - 1} onClick={() => shiftStage(r, 1)}>&rarr;</button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="crm-panel"><div className="crm-table-wrap">
          <table className="crm-table">
            <thead><tr><th>ID</th><th>Deal Name</th><th>Account</th><th>Close Date</th><th>Value</th><th>Stage</th><th>Actions</th></tr></thead>
            <tbody>
              {crud.list.map((r) => (
                <tr key={r.id}>
                  <td><span className="crm-id-code">{shortCode(r.id, 'DL')}</span></td>
                  <td><strong>{r.title}</strong></td>
                  <td>{r.data?.account || '-'}</td>
                  <td>{r.data?.close_date || '-'}</td>
                  <td>&#8377;{Number(r.amount || 0).toLocaleString('en-IN')}</td>
                  <td><span className="tag-pill">{r.status}</span></td>
                  <td><CardActions crud={crud} rec={r} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div></div>
      )}
    </ModuleFrame>
  );
}

/* M05: Chronological Call & Activity Timeline */
export function M05TelecallingView({ crud, modInfo }) {
  return (
    <ModuleFrame crud={crud} modCode="M05" modInfo={modInfo}>
      <div className="crm-panel">
        <div className="crm-timeline-list">
          {crud.list.length ? crud.list.map((r) => {
            const dt = formatDateTime(r.created_at);
            return (
              <div key={r.id} className="crm-timeline-row">
                <div className="crm-timeline-dot" />
                <div className="crm-timeline-time">
                  <strong>{dt.time}</strong>
                  <span>{dt.date}</span>
                </div>
                <div className="crm-timeline-content">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                    <div>
                      <span className="crm-id-code" style={{ marginRight: 8 }}>{shortCode(r.id, 'CALL')}</span>
                      <strong style={{ color: 'var(--navy-900)' }}>{r.title}</strong>
                    </div>
                    <CardActions crud={crud} rec={r} />
                  </div>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 6, fontSize: '0.8rem', color: 'var(--ink-600)' }}>
                    <span className="tag-pill">{r.data?.type || 'Outbound Call'}</span>
                    <span>{r.data?.duration || 'Duration logged'}</span>
                    {crud.canEdit ? (
                      <select className="form-select" style={{ height: 28, fontSize: '0.76rem', width: 'auto' }} value={r.status} onChange={(e) => crud.quickPatch(r.id, { status: e.target.value })}>
                        {crud.statuses.map((st) => <option key={st} value={st}>{st}</option>)}
                      </select>
                    ) : <span className="tag-pill">{r.status}</span>}
                  </div>
                </div>
              </div>
            );
          }) : <p className="crm-muted-empty">No call activity matching filters.</p>}
        </div>
      </div>
    </ModuleFrame>
  );
}

/* M06: Marketing Campaigns Budget Matrix */
export function M06CampaignsView({ crud, modInfo }) {
  const maxBudget = Math.max(1, ...crud.list.map((r) => Number(r.amount) || 0));
  return (
    <ModuleFrame crud={crud} modCode="M06" modInfo={modInfo}>
      <div style={{ display: 'grid', gap: 14 }}>
        {crud.list.length ? crud.list.map((r) => {
          const pct = Math.max(8, Math.round(((Number(r.amount) || 0) / maxBudget) * 100));
          const isActive = r.status === 'Active';
          return (
            <div key={r.id} className="crm-panel" style={{ margin: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                <div>
                  <span className="crm-id-code" style={{ marginRight: 8 }}>{shortCode(r.id, 'CMP')}</span>
                  <strong style={{ fontSize: '1rem', color: 'var(--navy-900)' }}>{r.title}</strong>
                  <div style={{ fontSize: '0.82rem', color: 'var(--ink-500)', marginTop: 4 }}>
                    Channel: <strong>{r.data?.channel || '-'}</strong> &bull; Target: <strong>{r.data?.speciality || '-'}</strong>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--cobalt-600)' }}>&#8377;{Number(r.amount || 0).toLocaleString('en-IN')}</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--ink-500)' }}>Monthly Cap</div>
                  </div>
                  {crud.canEdit && (
                    <button
                      type="button"
                      className={`btn btn--sm ${isActive ? 'btn--teal' : 'btn--secondary'}`}
                      onClick={() => crud.quickPatch(r.id, { status: isActive ? 'Paused' : 'Active' }, `Campaign ${isActive ? 'Paused' : 'Activated'}`)}
                    >
                      {isActive ? 'Active' : r.status}
                    </button>
                  )}
                  <CardActions crud={crud} rec={r} />
                </div>
              </div>
              <div className="crm-bar-track" style={{ marginTop: 12 }}>
                <div className="crm-bar-fill" style={{ width: `${pct}%`, background: isActive ? 'var(--cobalt-600)' : '#94A3B8' }} />
              </div>
            </div>
          );
        }) : <div className="crm-panel crm-muted-empty">No matching campaigns.</div>}
      </div>
    </ModuleFrame>
  );
}

/* M07: Social Media Editorial Calendar Grid */
export function M07SocialView({ crud, modInfo }) {
  return (
    <ModuleFrame crud={crud} modCode="M07" modInfo={modInfo}>
      <div className="crm-dir-grid">
        {crud.list.length ? crud.list.map((r) => {
          const dt = formatDateTime(r.created_at);
          return (
            <article key={r.id} className="crm-panel" style={{ margin: 0, borderTop: '3px solid var(--cobalt-600)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span className="tag-pill">{r.data?.platform || 'Instagram'}</span>
                <span className="crm-id-code">{shortCode(r.id, 'SOC')}</span>
              </div>
              <h3 style={{ fontSize: '0.98rem', color: 'var(--navy-900)', marginBottom: 6 }}>{r.title}</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--ink-600)', marginBottom: 12 }}>{r.data?.format || 'Social Asset'}</p>
              <div className="crm-card-foot">
                {crud.canEdit ? (
                  <select className="form-select" style={{ height: 30, fontSize: '0.76rem', width: 'auto' }} value={r.status} onChange={(e) => crud.quickPatch(r.id, { status: e.target.value })}>
                    {crud.statuses.map((st) => <option key={st} value={st}>{st}</option>)}
                  </select>
                ) : <span className="tag-pill">{r.status}</span>}
                <span className="crm-dt-text">{dt.date}</span>
              </div>
              <div style={{ marginTop: 10 }}><CardActions crud={crud} rec={r} /></div>
            </article>
          );
        }) : <div className="crm-panel crm-muted-empty">No scheduled social assets.</div>}
      </div>
    </ModuleFrame>
  );
}

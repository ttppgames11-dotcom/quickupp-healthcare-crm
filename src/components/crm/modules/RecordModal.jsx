import React, { useState } from 'react';

export default function RecordModal({ schema, modInfo, initial, onClose, onSave }) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    amount: initial?.amount ?? 0,
    status: initial?.status || schema.statuses[0],
    f1: initial?.data?.[schema.f1Key] || '',
    f2: initial?.data?.[schema.f2Key] || '',
    notes: initial?.data?.notes || '',
  });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const data = { ...(initial?.data || {}) };
    if (form.f1.trim()) data[schema.f1Key] = form.f1.trim();
    if (form.f2.trim()) data[schema.f2Key] = form.f2.trim();
    if (form.notes.trim()) data.notes = form.notes.trim();
    await onSave({
      title: form.title.trim(),
      amount: Number(form.amount || 0),
      status: form.status,
      portal_email: initial?.portal_email || (form.f1.includes('@') ? form.f1.trim() : undefined),
      data,
    });
    setBusy(false);
  };

  return (
    <div className="guide-modal-backdrop is-open" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="guide-modal crm-modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="crm-modal-header">
          <div>
            <span className="crm-id-code">{initial ? 'EDIT RECORD' : `NEW ${schema.idPrefix}`}</span>
            <h2 style={{ fontSize: '1.2rem', margin: '6px 0 0' }}>{initial ? `Edit ${modInfo.name}` : `Create ${modInfo.name}`}</h2>
          </div>
          <button type="button" className="crm-close-btn" onClick={onClose} aria-label="Close modal">&times;</button>
        </div>

        <form className="audit-form" onSubmit={submit}>
          <div className="form-field">
            <label className="form-label">{schema.titleLabel} *</label>
            <input type="text" className="form-input" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} required />
          </div>

          <div className="form-row-2">
            {!schema.hideAmount && (
              <div className="form-field">
                <label className="form-label">{schema.amountLabel}</label>
                <input type="number" className="form-input" value={form.amount} onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))} />
              </div>
            )}
            <div className="form-field">
              <label className="form-label">Status / Stage</label>
              <select className="form-select" value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}>
                {Array.from(new Set([...schema.statuses, form.status].filter(Boolean))).map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label className="form-label">{schema.f1Label}</label>
              <input type="text" className="form-input" placeholder={schema.f1Placeholder} value={form.f1} onChange={(e) => setForm((p) => ({ ...p, f1: e.target.value }))} />
            </div>
            <div className="form-field">
              <label className="form-label">{schema.f2Label}</label>
              <input type="text" className="form-input" placeholder={schema.f2Placeholder} value={form.f2} onChange={(e) => setForm((p) => ({ ...p, f2: e.target.value }))} />
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">Internal Notes / Context</label>
            <textarea className="form-input" style={{ height: 'auto', minHeight: 68, padding: 10 }} value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} placeholder="Optional follow-up or reference notes..." />
          </div>

          <div className="crm-modal-actions">
            <button type="button" className="btn btn--secondary btn--sm" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>{busy ? 'Saving...' : initial ? 'Save Changes' : `Create ${schema.idPrefix}`}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

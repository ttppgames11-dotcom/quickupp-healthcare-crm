import { useEffect, useState } from 'react';
import { applyFilterSort, MODULE_SCHEMAS, shortCode } from './moduleSchemas';
import { DEFAULT_FILTER_STATE } from '../components/crm/CrmFilterToolbar';

export function useModuleCrud({ modCode, modInfo, apiCall, showToast, canPerm }) {
  const schema = MODULE_SCHEMAS[modCode] || {
    eyebrow: 'Workspace Module', idPrefix: 'REC', titleLabel: 'Record Title', amountLabel: 'Value (INR)',
    statuses: ['Active', 'In Progress', 'Completed'], f1Key: 'category', f1Label: 'Category', f1Placeholder: 'Category',
    f2Key: 'notes', f2Label: 'Notes', f2Placeholder: 'Notes', extraAttrKey: 'category', extraFilterLabel: 'Category',
    detailCols: ['Category', 'Details'],
  };

  const [records, setRecords] = useState([]);
  const [sensitiveUnlocked, setSensitiveUnlocked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState({ ...DEFAULT_FILTER_STATE });
  const [modalMode, setModalMode] = useState(null); // null | 'create' | recordObject

  const load = async () => {
    setLoading(true);
    setError('');
    const r = await apiCall(`/api/modules/${modCode}/records`);
    setLoading(false);
    if (!r) return;
    const d = await r.json();
    if (!r.ok) {
      setError(d.error || 'Unable to load records');
      return;
    }
    setRecords(d.records || []);
    setSensitiveUnlocked(Boolean(d.sensitive_unlocked));
  };

  useEffect(() => {
    setFilter({ ...DEFAULT_FILTER_STATE });
    setModalMode(null);
    load();
  }, [modCode]);

  const canCreate = canPerm(modCode, 'create');
  const canEdit = canPerm(modCode, 'edit');
  const canApprove = canPerm(modCode, 'approve');
  const canDelete = canPerm(modCode, 'archive');

  const statuses = Array.from(new Set([...schema.statuses, ...records.map((r) => r.status).filter(Boolean)]));
  const extras = Array.from(new Set(records.map((r) => (r.data && r.data[schema.extraAttrKey]) || '').filter(Boolean)));

  const list = applyFilterSort(records, filter, (r) => ({
    idText: shortCode(r.id, schema.idPrefix),
    name: r.title,
    details: `${JSON.stringify(r.data || {})} ${JSON.stringify(r.sensitive_fields || {})} ${r.portal_email || ''}`,
    status: r.status,
    extra: (r.data && r.data[schema.extraAttrKey]) || '',
    amount: r.amount,
    createdAt: r.created_at,
  }));

  const saveRecord = async (payload) => {
    const isEdit = Boolean(modalMode && modalMode.id);
    const url = isEdit ? `/api/modules/${modCode}/records/${modalMode.id}` : `/api/modules/${modCode}/records`;
    const r = await apiCall(url, { method: isEdit ? 'PATCH' : 'POST', body: JSON.stringify(payload) });
    const d = await r.json();
    showToast(r.ok ? (isEdit ? `${modInfo.name} updated` : `${modInfo.name} created`) : d.error, !r.ok);
    if (r.ok) {
      setModalMode(null);
      load();
    }
  };

  const quickPatch = async (id, patch, msg) => {
    const r = await apiCall(`/api/modules/${modCode}/records/${id}`, { method: 'PATCH', body: JSON.stringify(patch) });
    const d = await r.json();
    showToast(r.ok ? (msg || 'Updated') : d.error, !r.ok);
    if (r.ok) load();
  };

  const removeRecord = async (rec) => {
    if (!window.confirm(`Delete "${rec.title}" (${shortCode(rec.id, schema.idPrefix)})?`)) return;
    const r = await apiCall(`/api/modules/${modCode}/records/${rec.id}`, { method: 'DELETE' });
    const d = await r.json();
    showToast(r.ok ? 'Record deleted cleanly' : d.error, !r.ok);
    if (r.ok) {
      setModalMode(null);
      load();
    }
  };

  const approveRecord = async (id) => {
    const r = await apiCall(`/api/modules/${modCode}/records/${id}/approve`, { method: 'POST', body: '{}' });
    const d = await r.json();
    showToast(r.ok ? 'Approved via Maker-Checker verification' : d.error, !r.ok);
    if (r.ok) load();
  };

  return {
    schema, records, list, statuses, extras, filter, setFilter,
    loading, error, sensitiveUnlocked, modalMode, setModalMode,
    canCreate, canEdit, canApprove, canDelete,
    saveRecord, quickPatch, removeRecord, approveRecord, reload: load,
  };
}

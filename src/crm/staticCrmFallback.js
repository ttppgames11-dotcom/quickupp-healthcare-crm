/**
 * Browser-local Multi-Tenant CRM & Enquiry fallback for static CDN hosting (e.g. Netlify)
 * when the Python backend (`server.py`) is not running at the current origin.
 */
import { STATIC_CATALOG } from './staticCatalogData';

const STORE_KEY = 'quickupp_static_crm_v1';

const DEMO_HASHES = {
  apex: 'b4916123791e242aef413cd95422b2c7fefd104fd413e602ff435764c0d10694',
  smile: '185893565a51bbecf0bd0f529cd235d86abcc131f8d344524c5eb7b28e5f0adc',
  plat: '00fdc8d12a1b83c0de0df3748fd5079fcda3e6550b493461c08350e3213ac3c7',
};

async function sha256Hex(text) {
  const enc = new TextEncoder().encode(String(text || ''));
  const buf = await window.crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function uid() {
  return (window.crypto?.randomUUID?.() || `id-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
}

function fullModulePerms(codes) {
  const actions = ['view', 'create', 'edit', 'approve', 'assign', 'export', 'archive', 'configure'];
  return Object.fromEntries(codes.map((c) => [c, actions]));
}

function buildInitialState() {
  const allCodes = STATIC_CATALOG.modules.map((m) => m.code);
  const entModules = STATIC_CATALOG.plans.find((p) => p.id === 'enterprise')?.modules || allCodes;
  const starterModules = STATIC_CATALOG.plans.find((p) => p.id === 'starter')?.modules || allCodes.slice(0, 8);

  const tenants = [
    { id: 't-apex', name: 'Apex Multispeciality Care', slug: 'apex-care', plan_id: 'enterprise', status: 'Active', onboarding_step: 8 },
    { id: 't-smile', name: 'SmileBright Dental Studio', slug: 'smilebright', plan_id: 'starter', status: 'Active', onboarding_step: 4 },
  ];

  const users = [
    { id: 'u-apex-owner', email: 'owner@apexcare.example', full_name: 'Dr. Rohan Kulkarni', pass_hash: DEMO_HASHES.apex, verified: true, mfa_enabled: false, platform_role_id: null },
    { id: 'u-apex-sales', email: 'sales@apexcare.example', full_name: 'Neha Deshmukh', pass_hash: DEMO_HASHES.apex, verified: true, mfa_enabled: false, platform_role_id: null },
    { id: 'u-apex-hr', email: 'hr@apexcare.example', full_name: 'Ananya Joshi', pass_hash: DEMO_HASHES.apex, verified: true, mfa_enabled: false, platform_role_id: null },
    { id: 'u-apex-ops', email: 'ops@apexcare.example', full_name: 'Vikram Nair', pass_hash: DEMO_HASHES.apex, verified: true, mfa_enabled: false, platform_role_id: null },
    { id: 'u-apex-client', email: 'client@apexcare.example', full_name: 'Clinic Partner Portal', pass_hash: DEMO_HASHES.apex, verified: true, mfa_enabled: false, platform_role_id: null },
    { id: 'u-smile-owner', email: 'admin@smilebright.example', full_name: 'Dr. Kavita Mehta', pass_hash: DEMO_HASHES.smile, verified: true, mfa_enabled: false, platform_role_id: null },
    { id: 'u-platform', email: 'super@quickupp.platform', full_name: 'Quickupp Platform Admin', pass_hash: DEMO_HASHES.plat, verified: true, mfa_enabled: false, platform_role_id: 'P01' },
  ];

  const memberships = [
    { id: 'm-1', user_id: 'u-apex-owner', tenant_id: 't-apex', role_ids: ['T01'], role_names: ['Tenant Super Admin'], scope: 'all', onboarding_step: 8, is_active: true },
    { id: 'm-2', user_id: 'u-apex-sales', tenant_id: 't-apex', role_ids: ['T05'], role_names: ['Sales Executive'], scope: 'assigned', onboarding_step: 8, is_active: true },
    { id: 'm-3', user_id: 'u-apex-hr', tenant_id: 't-apex', role_ids: ['T09'], role_names: ['HR Executive'], scope: 'department', onboarding_step: 8, is_active: true },
    { id: 'm-4', user_id: 'u-apex-ops', tenant_id: 't-apex', role_ids: ['T06'], role_names: ['Operations Coordinator'], scope: 'branch', onboarding_step: 8, is_active: true },
    { id: 'm-5', user_id: 'u-apex-client', tenant_id: 't-apex', role_ids: ['T14'], role_names: ['External Client User'], scope: 'portal', onboarding_step: 8, is_active: true },
    { id: 'm-6', user_id: 'u-smile-owner', tenant_id: 't-smile', role_ids: ['T01'], role_names: ['Tenant Super Admin'], scope: 'all', onboarding_step: 4, is_active: true },
  ];

  const leads = [
    { id: 'ld-1', tenant_id: 't-apex', lead_ref: 'APX-101', full_name: 'Siddharth Rao', phone: '+91 9823011223', city: 'Pune', clinic_type: 'Multi-speciality Hospital', source: 'Google Ads', stage: 'New', estimated_value: 85000, owner_id: 'u-apex-owner', notes: 'Interested in Cardiology & Orthopaedic campaigns.', created_at: new Date().toISOString() },
    { id: 'ld-2', tenant_id: 't-apex', lead_ref: 'APX-102', full_name: 'Dr. Meera Joshi', phone: '+91 9765422334', city: 'Mumbai', clinic_type: 'IVF & Fertility Centre', source: 'Website Audit Form', stage: 'Qualified', estimated_value: 140000, owner_id: 'u-apex-sales', notes: 'SEO + Landing Page redesign request.', created_at: new Date().toISOString() },
    { id: 'ld-3', tenant_id: 't-smile', lead_ref: 'SMB-201', full_name: 'Nikhil Verma', phone: '+91 9811122330', city: 'Bengaluru', clinic_type: 'Dental Clinic', source: 'Local SEO', stage: 'New', estimated_value: 45000, owner_id: 'u-smile-owner', notes: 'Dental implant funnel enquiry.', created_at: new Date().toISOString() },
  ];

  const records = [
    { id: 'rec-m04-1', tenant_id: 't-apex', module_code: 'M04', record_ref: 'OPP-301', title: 'Apex Pune Cardiology Growth Retainer', status: 'Proposal Sent', amount: 185000, data: { account: 'Apex Heart Wing', stage: 'Proposal Sent' }, created_at: new Date().toISOString() },
    { id: 'rec-m10-1', tenant_id: 't-apex', module_code: 'M10', record_ref: 'APR-11', title: 'Google Ads Q4 Budget Approval', status: 'Pending Approval', amount: 125000, data: { requester: 'Neha Deshmukh' }, created_at: new Date().toISOString() },
    { id: 'rec-m14-1', tenant_id: 't-apex', module_code: 'M14', record_ref: 'INV-401', title: 'Tax Invoice - Monthly Performance Retainer', status: 'Pending Payment', amount: 75000, data: { type: 'Tax Invoice', gst_rate: 18 }, created_at: new Date().toISOString() },
    { id: 'rec-m15-1', tenant_id: 't-apex', module_code: 'M15', record_ref: 'TKT-204', title: 'GA4 Conversion Event Tag Check', status: 'Open', amount: 0, data: { priority: 'High', notes: [] }, created_at: new Date().toISOString() },
    { id: 'rec-m24-1', tenant_id: 't-apex', module_code: 'M24', record_ref: 'PRT-101', title: 'October Hospital Growth Report', status: 'Active', amount: 0, data: { portal: 'Patient & Client Portal' }, created_at: new Date().toISOString() },
  ];

  return { tenants, users, memberships, leads, records, sessions: {}, audit_logs: [], entModules, starterModules };
}

function loadStore() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  const init = buildInitialState();
  saveStore(init);
  return init;
}

function saveStore(st) {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(st));
  } catch {
    /* ignore */
  }
}

function jsonResp(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function buildContext(st, membership, user) {
  if (!membership) return null;
  const tenant = st.tenants.find((t) => t.id === membership.tenant_id) || st.tenants[0];
  const plan = STATIC_CATALOG.plans.find((p) => p.id === tenant.plan_id) || STATIC_CATALOG.plans[3];
  const licensed = membership.scope === 'portal' ? ['M15', 'M24'] : plan.modules;
  return {
    membership: { ...membership, tenant_name: tenant.name, tenant_slug: tenant.slug, plan_id: tenant.plan_id, onboarding_step: tenant.onboarding_step },
    roles: membership.role_ids.map((rid) => ({ id: rid, name: membership.role_names[0] || 'Workspace Member' })),
    role_ids: membership.role_ids,
    role_names: membership.role_names,
    branch_ids: ['br-hq'],
    department_ids: ['dept-main'],
    authority_rank: membership.role_ids.includes('T01') ? 100 : 50,
    effective_scope: membership.scope || 'all',
    licensed_modules: licensed,
    permissions: fullModulePerms(licensed),
    sensitive_modules: ['M09', 'M12'],
    user_id: user.id,
  };
}

export async function handleStaticApi(path, opts = {}) {
  const [cleanPath, qs] = path.split('?');
  const method = (opts.method || 'GET').toUpperCase();
  const headers = opts.headers || {};
  const authHdr = headers.Authorization || headers.authorization || '';
  const tok = authHdr.startsWith('Bearer ') ? authHdr.slice(7).trim() : '';
  let body = {};
  if (opts.body && typeof opts.body === 'string') {
    try { body = JSON.parse(opts.body); } catch { body = {}; }
  }

  const st = loadStore();

  if (cleanPath === '/api/crm/catalog' && method === 'GET') {
    return jsonResp(STATIC_CATALOG, 200);
  }

  if (cleanPath === '/api/public/enquiry' && method === 'POST') {
    const tenant = st.tenants[0];
    const phone = (body.phone || '').trim();
    const existing = st.leads.find((l) => l.tenant_id === tenant.id && l.phone === phone);
    const noteLine = `[${body.source || 'Website'}] Service: ${body.service || body.interested_in || 'General'} | City: ${body.city || '-'} | Budget: ${body.budget || '-'}`;
    if (existing) {
      existing.notes = `${existing.notes || ''}\n${noteLine}`.trim();
      saveStore(st);
      return jsonResp({ ok: true, id: existing.id, lead_ref: existing.lead_ref, updated: true, workspace: tenant.slug }, 200);
    }
    const leadRef = `WEB-${Math.floor(1000 + Math.random() * 8999)}`;
    const newLead = {
      id: uid(),
      tenant_id: tenant.id,
      lead_ref: leadRef,
      full_name: (body.full_name || 'Website Visitor').trim(),
      phone,
      city: (body.city || '').trim(),
      clinic_type: body.clinic_type || 'Multi-speciality Hospital',
      source: body.source || 'Website Audit Form',
      stage: 'New',
      estimated_value: 75000,
      owner_id: 'u-apex-owner',
      notes: noteLine,
      created_at: new Date().toISOString(),
    };
    st.leads.unshift(newLead);
    saveStore(st);
    return jsonResp({ ok: true, id: newLead.id, lead_ref: leadRef, workspace: tenant.slug }, 201);
  }

  if (cleanPath === '/api/auth/signup' && method === 'POST') {
    const email = (body.email || '').trim().toLowerCase();
    const fullName = (body.full_name || 'Workspace Owner').trim();
    const company = (body.company_name || 'Healthcare Clinic').trim();
    const slug = (body.workspace_slug || company.toLowerCase().replace(/[^a-z0-9]+/g, '-')).replace(/^-|-$/g, '') || `ws-${Date.now()}`;
    if (!email || !body.password) return jsonResp({ error: 'Email and password are required.' }, 400);
    const passHash = await sha256Hex(body.password);
    const tenantId = uid();
    const userId = uid();
    const verifyTok = `ver-${Math.random().toString(36).slice(2, 10)}`;
    st.tenants.push({ id: tenantId, name: company, slug, plan_id: body.plan_id || 'growth', status: 'Active', onboarding_step: 1 });
    st.users.push({ id: userId, email, full_name: fullName, pass_hash: passHash, verified: true, mfa_enabled: false, platform_role_id: null, verify_tok: verifyTok });
    st.memberships.push({ id: uid(), user_id: userId, tenant_id: tenantId, role_ids: ['T01'], role_names: ['Tenant Super Admin'], scope: 'all', onboarding_step: 1, is_active: true });
    saveStore(st);
    return jsonResp({ ok: true, workspace_slug: slug, verification_token_preview: verifyTok, message: 'Workspace created cleanly.' }, 201);
  }

  if (cleanPath === '/api/auth/verify-email' && method === 'POST') {
    return jsonResp({ ok: true, message: 'Email verified. You can sign in now.' }, 200);
  }

  if (cleanPath === '/api/auth/login' && method === 'POST') {
    const email = (body.email || '').trim().toLowerCase();
    const user = st.users.find((u) => u.email.toLowerCase() === email);
    if (!user) return jsonResp({ error: 'Invalid email or password.' }, 401);
    const h = await sha256Hex(body.password || '');
    if (h !== user.pass_hash) return jsonResp({ error: 'Invalid email or password.' }, 401);
    const userMems = st.memberships.filter((m) => m.user_id === user.id && m.is_active);
    let activeMem = userMems[0] || null;
    if (body.workspace) {
      const targetTenant = st.tenants.find((t) => t.slug === body.workspace.trim());
      if (targetTenant) activeMem = userMems.find((m) => m.tenant_id === targetTenant.id) || activeMem;
    }
    const newTok = `st_${uid()}`;
    st.sessions[newTok] = { user_id: user.id, tenant_id: activeMem ? activeMem.tenant_id : null };
    saveStore(st);
    return jsonResp({
      token: newTok,
      user: { id: user.id, email: user.email, full_name: user.full_name, mfa_enabled: user.mfa_enabled, platform_role_id: user.platform_role_id },
      tenant_id: activeMem ? activeMem.tenant_id : null,
    }, 200);
  }

  const sess = st.sessions[tok];
  if (!sess) return jsonResp({ error: 'Authentication required' }, 401);
  const user = st.users.find((u) => u.id === sess.user_id);
  if (!user) return jsonResp({ error: 'Invalid session' }, 401);
  const userMems = st.memberships.filter((m) => m.user_id === user.id && m.is_active).map((m) => {
    const t = st.tenants.find((x) => x.id === m.tenant_id) || st.tenants[0];
    return { ...m, tenant_name: t.name, tenant_slug: t.slug, plan_id: t.plan_id };
  });
  const activeMem = userMems.find((m) => m.tenant_id === sess.tenant_id) || userMems[0] || null;
  const activeTid = activeMem ? activeMem.tenant_id : null;

  if (cleanPath === '/api/auth/logout') {
    delete st.sessions[tok];
    saveStore(st);
    return jsonResp({ ok: true }, 200);
  }
  if (cleanPath === '/api/auth/me') {
    return jsonResp({
      user: { id: user.id, email: user.email, full_name: user.full_name, mfa_enabled: user.mfa_enabled, platform_role_id: user.platform_role_id },
      memberships: userMems,
      active_context: buildContext(st, activeMem, user),
      plans: Object.fromEntries(STATIC_CATALOG.plans.map((p) => [p.id, p])),
    }, 200);
  }
  if (cleanPath === '/api/auth/switch-tenant' && method === 'POST') {
    sess.tenant_id = body.tenant_id;
    saveStore(st);
    return jsonResp({ ok: true }, 200);
  }
  if (cleanPath === '/api/auth/mfa/toggle' && method === 'POST') {
    user.mfa_enabled = Boolean(body.enabled);
    saveStore(st);
    return jsonResp({ ok: true, mfa_enabled: user.mfa_enabled }, 200);
  }

  if (cleanPath === '/api/modules/M01/dashboard') {
    const tLeads = st.leads.filter((l) => l.tenant_id === activeTid);
    const tRecs = st.records.filter((r) => r.tenant_id === activeTid);
    const stageMap = {};
    tLeads.forEach((l) => {
      const k = l.stage || 'New';
      stageMap[k] = (stageMap[k] || 0) + 1;
    });
    const modMap = {};
    tRecs.forEach((r) => {
      modMap[r.module_code] = (modMap[r.module_code] || 0) + 1;
    });
    return jsonResp({
      scope: activeMem?.scope || 'all',
      lead_total: tLeads.length,
      stages: Object.entries(stageMap).map(([stage, cnt]) => ({ stage, cnt })),
      module_counts: modMap,
      alerts: {
        new_leads: tLeads.filter((l) => l.stage === 'New').length,
        pending_approvals: tRecs.filter((r) => r.module_code === 'M10' && r.status === 'Pending Approval').length,
        open_tickets: tRecs.filter((r) => r.module_code === 'M15' && !['Resolved', 'Closed'].includes(r.status)).length,
        due_invoices: tRecs.filter((r) => r.module_code === 'M14' && !['Paid', 'Completed'].includes(r.status)).length,
      },
    }, 200);
  }
  if (cleanPath === '/api/tenant/audit-logs') {
    return jsonResp({ logs: st.audit_logs.slice(0, 25) }, 200);
  }

  if (cleanPath === '/api/modules/M02/leads') {
    if (method === 'GET') return jsonResp({ leads: st.leads.filter((l) => l.tenant_id === activeTid) }, 200);
    if (method === 'POST') {
      const nl = { id: uid(), tenant_id: activeTid, lead_ref: `LD-${Math.floor(100 + Math.random() * 899)}`, full_name: body.full_name || 'New Lead', phone: body.phone || '', city: body.city || '', source: body.source || 'Direct', stage: body.stage || 'New', estimated_value: Number(body.estimated_value || 50000), owner_id: user.id, notes: body.notes || '', created_at: new Date().toISOString() };
      st.leads.unshift(nl);
      saveStore(st);
      return jsonResp(nl, 201);
    }
  }
  if (cleanPath.startsWith('/api/modules/M02/leads/')) {
    const id = cleanPath.split('/').pop();
    if (id === 'export') {
      const rows = st.leads.filter((l) => l.tenant_id === activeTid);
      const csv = ['Ref,Name,Phone,Source,Stage,Value', ...rows.map((r) => `${r.lead_ref},"${r.full_name}",${r.phone},${r.source},${r.stage},${r.estimated_value}`)].join('\n');
      return new Response(csv, { status: 200, headers: { 'Content-Type': 'text/csv' } });
    }
    const idx = st.leads.findIndex((l) => l.id === id && l.tenant_id === activeTid);
    if (idx === -1) return jsonResp({ error: 'Not found' }, 404);
    if (method === 'PATCH') {
      Object.assign(st.leads[idx], body);
      saveStore(st);
      return jsonResp(st.leads[idx], 200);
    }
    if (method === 'DELETE') {
      st.leads.splice(idx, 1);
      saveStore(st);
      return jsonResp({ ok: true }, 200);
    }
  }

  const mMatch = cleanPath.match(/^\/api\/modules\/(M\d{2})\/records(?:\/([^/]+))?(?:\/approve)?$/);
  if (mMatch) {
    const [, code, recId] = mMatch;
    if (!recId && method === 'GET') {
      return jsonResp({ records: st.records.filter((r) => r.tenant_id === activeTid && r.module_code === code) }, 200);
    }
    if (!recId && method === 'POST') {
      const nr = { id: uid(), tenant_id: activeTid, module_code: code, record_ref: `${code}-${Math.floor(100 + Math.random() * 899)}`, title: body.title || 'New Record', status: body.status || 'Active', amount: Number(body.amount || 0), data: body.data || {}, created_at: new Date().toISOString() };
      st.records.unshift(nr);
      saveStore(st);
      return jsonResp(nr, 201);
    }
    if (recId) {
      const idx = st.records.findIndex((r) => r.id === recId && r.tenant_id === activeTid);
      if (idx === -1) return jsonResp({ error: 'Not found' }, 404);
      if (cleanPath.endsWith('/approve')) {
        st.records[idx].status = body.status || 'Approved';
        saveStore(st);
        return jsonResp(st.records[idx], 200);
      }
      if (method === 'PATCH') {
        Object.assign(st.records[idx], body, { data: { ...(st.records[idx].data || {}), ...(body.data || {}) } });
        saveStore(st);
        return jsonResp(st.records[idx], 200);
      }
      if (method === 'DELETE') {
        st.records.splice(idx, 1);
        saveStore(st);
        return jsonResp({ ok: true }, 200);
      }
    }
  }

  if (cleanPath === '/api/tenant/overview') {
    const t = st.tenants.find((x) => x.id === activeTid) || st.tenants[0];
    return jsonResp({
      tenant: t,
      memberships: st.memberships.filter((m) => m.tenant_id === activeTid).map((m) => {
        const u = st.users.find((x) => x.id === m.user_id) || {};
        return { ...m, email: u.email, full_name: u.full_name };
      }),
      invitations: [],
      custom_roles: [],
      api_keys: [],
      support_grants: [],
      audit_logs: st.audit_logs.slice(0, 25),
    }, 200);
  }
  if (cleanPath === '/api/tenant/onboarding' && method === 'POST') {
    const t = st.tenants.find((x) => x.id === activeTid);
    if (t) t.onboarding_step = Number(body.step || 8);
    saveStore(st);
    return jsonResp({ ok: true }, 200);
  }
  if (cleanPath === '/api/tenant/upgrade-plan' && method === 'POST') {
    const t = st.tenants.find((x) => x.id === activeTid);
    if (t && body.plan_id) t.plan_id = body.plan_id;
    saveStore(st);
    return jsonResp({ ok: true }, 200);
  }
  if (cleanPath === '/api/platform/overview') {
    return jsonResp({ tenants: st.tenants, support_grants: [] }, 200);
  }

  return jsonResp({ ok: true }, 200);
}

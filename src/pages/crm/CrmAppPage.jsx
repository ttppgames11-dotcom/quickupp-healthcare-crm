import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { clearToken, crmFetch } from '../../crm/crmApi';
import { SIDEBAR_GROUPS, WIZARD_COPY } from '../../crm/moduleSchemas';
import { useModuleCrud } from '../../crm/useModuleCrud';
import { M20ApiKeysModule, M21TenantAdminModule, M22BillingModule, M23AuditLogsModule } from '../../components/crm/CrmAdminViews';
import M01Dashboard from '../../components/crm/modules/M01Dashboard';
import M02LeadsModule from '../../components/crm/modules/M02LeadsModule';
import { M03ContactsView, M04PipelineView, M05TelecallingView, M06CampaignsView, M07SocialView } from '../../components/crm/modules/SalesMarketingModules';
import { M08HrmsView, M09PayrollView, M10FinanceView, M11ProjectsView, M12SprintView } from '../../components/crm/modules/OpsFinanceModules';
import { M13InventoryView, M14ProcurementView, M15SupportDeskView, M16DocsVaultView, M17AutomationsView, M18ReportsView, M19TemplatesAndM24View } from '../../components/crm/modules/AssetsSupportModules';

function DomainModuleRouter({ modCode, modInfo, apiCall, showToast, canPerm, meData, onNavigateModule }) {
  const crud = useModuleCrud({ modCode, modInfo, apiCall, showToast, canPerm });
  if (crud.loading) return <div className="crm-panel">Loading {modInfo.name}...</div>;
  if (crud.error) return <div className="crm-panel">{crud.error}</div>;

  const mid = meData?.active_context?.membership?.id;
  switch (modCode) {
    case 'M03': return <M03ContactsView crud={crud} modInfo={modInfo} />;
    case 'M04': return <M04PipelineView crud={crud} modInfo={modInfo} apiCall={apiCall} showToast={showToast} canPerm={canPerm} onNavigateModule={onNavigateModule} />;
    case 'M05': return <M05TelecallingView crud={crud} modInfo={modInfo} />;
    case 'M06': return <M06CampaignsView crud={crud} modInfo={modInfo} />;
    case 'M07': return <M07SocialView crud={crud} modInfo={modInfo} />;
    case 'M08': return <M08HrmsView crud={crud} modInfo={modInfo} />;
    case 'M09': return <M09PayrollView crud={crud} modInfo={modInfo} />;
    case 'M10': return <M10FinanceView crud={crud} modInfo={modInfo} currentMembershipId={mid} />;
    case 'M11': return <M11ProjectsView crud={crud} modInfo={modInfo} />;
    case 'M12': return <M12SprintView crud={crud} modInfo={modInfo} />;
    case 'M13': return <M13InventoryView crud={crud} modInfo={modInfo} />;
    case 'M14': return <M14ProcurementView crud={crud} modInfo={modInfo} />;
    case 'M15': return <M15SupportDeskView crud={crud} modInfo={modInfo} />;
    case 'M16': return <M16DocsVaultView crud={crud} modInfo={modInfo} />;
    case 'M17': return <M17AutomationsView crud={crud} modInfo={modInfo} />;
    case 'M18': return <M18ReportsView crud={crud} modInfo={modInfo} showToast={showToast} />;
    default: return <M19TemplatesAndM24View crud={crud} modCode={modCode} modInfo={modInfo} showToast={showToast} />;
  }
}

export default function CrmAppPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const supportTenantId = searchParams.get('support_tenant') || '';

  const [catalog, setCatalog] = useState(null);
  const [meData, setMeData] = useState(null);
  const [activeModule, setActiveModule] = useState('M01');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [wizardOpen, setWizardOpen] = useState(searchParams.get('onboarding') === '1');
  const [wizStep, setWizStep] = useState(1);

  const showToast = (msg, isErr = false) => {
    setToast({ msg, isErr });
    setTimeout(() => setToast(null), 4000);
  };

  const apiCall = async (path, opts = {}) => {
    const headers = { ...(opts.headers || {}) };
    if (supportTenantId) headers['X-Support-Tenant-Id'] = supportTenantId;
    const r = await crmFetch(path, { ...opts, headers });
    if (r.status === 401) {
      clearToken();
      navigate('/crm-login');
      return null;
    }
    return r;
  };

  const initApp = async () => {
    const [cR, mR] = await Promise.all([crmFetch('/api/crm/catalog'), apiCall('/api/auth/me')]);
    if (!mR || !mR.ok) return;
    const cat = await cR.json();
    const me = await mR.json();
    setCatalog(cat);
    setMeData(me);

    if (!me.active_context) {
      navigate(me.user?.platform_role_id ? '/crm-platform' : '/crm-signup');
      return;
    }
    if (me.active_context.effective_scope === 'portal') {
      navigate('/crm-portal');
      return;
    }
    setWizStep(me.active_context.membership.onboarding_step || 1);
  };

  useEffect(() => { initApp(); }, [supportTenantId]);

  if (!meData || !catalog) {
    return <div className="crm-shell-body" style={{ padding: 40, textAlign: 'center' }}>Loading Workspace...</div>;
  }

  const ctx = meData.active_context;
  const canPerm = (code, act) => ((ctx.permissions[code] || []).includes(act));
  const modInfo = (code) => catalog.modules.find((m) => m.code === code) || { code, name: code, features: '' };

  const switchTenant = async (tid) => {
    const r = await apiCall('/api/auth/switch-tenant', { method: 'POST', body: JSON.stringify({ tenant_id: tid }) });
    if (r && r.ok) {
      setActiveModule('M01');
      showToast('Workspace switched & scoped permissions reloaded');
      initApp();
    }
  };

  const toggleMfa = async () => {
    const r = await apiCall('/api/auth/mfa/toggle', { method: 'POST', body: JSON.stringify({ enabled: !meData.user.mfa_enabled }) });
    if (r && r.ok) {
      setMeData((p) => ({ ...p, user: { ...p.user, mfa_enabled: !p.user.mfa_enabled } }));
      showToast(`MFA ${!meData.user.mfa_enabled ? 'Enabled' : 'Disabled'}`);
    }
  };

  const signOut = async (all = false) => {
    await apiCall(all ? '/api/auth/logout-all' : '/api/auth/logout', { method: 'POST', body: '{}' });
    clearToken();
    navigate('/crm-login');
  };

  const saveWizardStep = async (nextStep, completed = false) => {
    const r = await apiCall('/api/tenant/onboarding', { method: 'POST', body: JSON.stringify({ step: nextStep, completed }) });
    if (r && r.ok) {
      setWizStep(nextStep);
      if (completed) {
        setWizardOpen(false);
        showToast('Onboarding completed!');
        initApp();
      }
    }
  };

  const selectModule = (mc) => {
    setActiveModule(mc);
    setSidebarOpen(false);
  };

  return (
    <div className="crm-shell-body">
      <header className="crm-topbar">
        <div className="crm-topbar__left">
          <button
            type="button"
            className="crm-mobile-nav-btn"
            aria-label="Toggle Modules Menu"
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen((v) => !v)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3"><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></svg>
          </button>
          <Link to="/" className="brand-pill" style={{ padding: '5px 10px' }}>QUICKUPP CRM</Link>
          <select className="crm-workspace-select" value={ctx.membership.tenant_id} onChange={(e) => switchTenant(e.target.value)} aria-label="Switch Company Workspace">
            {(meData.memberships || []).map((m) => (
              <option key={m.tenant_id} value={m.tenant_id}>{m.tenant_name} ({m.tenant_slug})</option>
            ))}
            {!meData.memberships?.length && supportTenantId && <option value={ctx.membership.tenant_id}>Support Session: {ctx.membership.tenant_name}</option>}
          </select>
          <span className="crm-pill crm-pill--teal">{ctx.membership.plan_id.toUpperCase()}</span>
          <span className="crm-pill crm-pill--light">{(ctx.role_names || []).join(', ')}</span>
        </div>

        <div className="crm-topbar__right">
          {meData.user.platform_role_id && <Link to="/crm-platform" className="btn btn--teal btn--sm">Platform Admin</Link>}
          <button type="button" className="btn btn--ghost-light btn--sm" onClick={toggleMfa}>{meData.user.mfa_enabled ? 'MFA: ON' : 'MFA: OFF'}</button>
          <span className="crm-topbar-user">{meData.user.full_name}</span>
          <button type="button" className="btn btn--ghost-light btn--sm" onClick={() => signOut(true)}>Revoke All</button>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => signOut(false)}>Sign Out</button>
        </div>
      </header>

      <div className="crm-app-layout">
        {sidebarOpen && <div className="crm-sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}
        <aside className={`crm-sidebar ${sidebarOpen ? 'is-open' : ''}`} aria-label="CRM Modules Navigation">
          <div className="crm-sidebar__mobile-head">
            <strong>Modules ({ctx.licensed_modules.length})</strong>
            <button type="button" onClick={() => setSidebarOpen(false)} className="crm-close-btn">&times;</button>
          </div>
          {SIDEBAR_GROUPS.map((grp) => {
            const visible = grp.codes.filter((mc) => (ctx.permissions[mc] || []).length > 0);
            if (!visible.length) return null;
            return (
              <div key={grp.label} className="crm-nav-group">
                <div className="crm-nav-group__label">{grp.label}</div>
                {visible.map((mc) => {
                  const info = modInfo(mc);
                  return (
                    <button key={mc} type="button" className={`crm-nav-btn ${activeModule === mc ? 'is-active' : ''}`} onClick={() => selectModule(mc)}>
                      <span>{info.name}</span>
                      <span style={{ fontSize: '0.7rem', opacity: 0.65 }}>{mc}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </aside>

        <main className="crm-main">
          {supportTenantId && (
            <div className="crm-banner-warn" style={{ background: '#FEF3C7', borderColor: '#F59E0B', color: '#92400E' }}>
              <span><strong>Audited Platform Support Session:</strong> Customer-approved access active; all actions recorded in M23 Audit Logs.</span>
              <Link to="/crm-platform" className="btn btn--secondary btn--sm">Exit Support View</Link>
            </div>
          )}

          {!ctx.membership.onboarding_completed && (
            <div className="crm-banner-warn">
              <span><strong>Setup Incomplete:</strong> Complete the 8-step workspace checklist before going live.</span>
              <button type="button" className="btn btn--primary btn--sm" onClick={() => setWizardOpen(true)}>Resume Setup</button>
            </div>
          )}

          {activeModule === 'M01' && <M01Dashboard apiCall={apiCall} meData={meData} catalog={catalog} onNavigateModule={selectModule} onOpenWizard={() => setWizardOpen(true)} />}
          {activeModule === 'M02' && <M02LeadsModule apiCall={apiCall} showToast={showToast} canPerm={canPerm} meData={meData} onNavigateModule={selectModule} />}
          {activeModule === 'M20' && <M20ApiKeysModule apiCall={apiCall} showToast={showToast} />}
          {activeModule === 'M21' && <M21TenantAdminModule apiCall={apiCall} showToast={showToast} meData={meData} />}
          {activeModule === 'M22' && <M22BillingModule apiCall={apiCall} showToast={showToast} meData={meData} reloadApp={initApp} />}
          {activeModule === 'M23' && <M23AuditLogsModule apiCall={apiCall} />}
          {!['M01', 'M02', 'M20', 'M21', 'M22', 'M23'].includes(activeModule) && (
            <DomainModuleRouter modCode={activeModule} modInfo={modInfo(activeModule)} apiCall={apiCall} showToast={showToast} canPerm={canPerm} meData={meData} onNavigateModule={selectModule} />
          )}
        </main>
      </div>

      {wizardOpen && (
        <div className="guide-modal-backdrop is-open" role="dialog" aria-modal="true" onClick={() => setWizardOpen(false)}>
          <div className="guide-modal crm-modal-box" style={{ maxWidth: 720 }} onClick={(e) => e.stopPropagation()}>
            <div className="crm-modal-header">
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>8-Step Workspace Setup</h2>
              <button type="button" onClick={() => setWizardOpen(false)} className="crm-close-btn">&times;</button>
            </div>
            <div className="crm-wizard-steps">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <button key={s} type="button" className={`crm-wizard-step ${s <= wizStep ? 'is-active' : ''}`} onClick={() => setWizStep(s)}>
                  {WIZARD_COPY[s].title.replace('Step ', '')}
                </button>
              ))}
            </div>
            <div style={{ padding: '14px 16px', border: '1px solid var(--border-subtle)', borderRadius: 10, background: '#F8FAFC', marginBottom: 16 }}>
              <h3 style={{ fontSize: '1rem', marginBottom: 6 }}>{WIZARD_COPY[wizStep]?.title}</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--ink-600)', margin: 0 }}>{WIZARD_COPY[wizStep]?.desc}</p>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn--secondary btn--sm" disabled={wizStep <= 1} onClick={() => setWizStep((s) => Math.max(1, s - 1))}>&larr; Previous</button>
              <div style={{ display: 'flex', gap: 10 }}>
                {wizStep < 8 && <button type="button" className="btn btn--primary btn--sm" onClick={() => saveWizardStep(wizStep + 1, false)}>Save &amp; Next &rarr;</button>}
                <button type="button" className="btn btn--teal btn--sm" onClick={() => saveWizardStep(8, true)}>Complete Setup</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div style={{ position: 'fixed', bottom: 22, right: 22, zIndex: 200, background: toast.isErr ? '#BE123C' : '#0B1F3A', color: '#FFFFFF', padding: '11px 16px', borderRadius: 10, fontWeight: 600, fontSize: '0.86rem', boxShadow: '0 10px 25px rgba(15,23,42,0.22)' }}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}

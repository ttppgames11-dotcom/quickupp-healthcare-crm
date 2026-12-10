"""Section 19.1 Must-Pass Multi-Tenant CRM SaaS Acceptance Test Suite.

Runs against an isolated HTTP server + temporary SQLite DB so production/demo DB state
is never polluted while validating every RBAC, isolation, plan-gating, maker-checker,
support-grant, and session revocation rule end-to-end.
"""

import json
import os
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.request
from functools import partial
from http.server import ThreadingHTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

import server as app_server  # noqa: E402
from server import crm_core  # noqa: E402


def http_call(base_url, method, path, body=None, token=None, headers=None):
    url = base_url + path
    data = json.dumps(body).encode('utf-8') if body is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header('Content-Type', 'application/json')
    if token:
        req.add_header('Authorization', f'Bearer {token}')
    if headers:
        for k, v in headers.items():
            req.add_header(k, v)
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            raw = resp.read().decode('utf-8')
            return resp.status, (json.loads(raw) if raw.strip().startswith('{') else raw)
    except urllib.error.HTTPError as e:
        raw = e.read().decode('utf-8', errors='replace')
        try:
            payload = json.loads(raw)
        except Exception:
            payload = {'raw': raw}
        return e.code, payload


def login(base_url, email, password, workspace=None, mfa_otp=None):
    payload = {'email': email, 'password': password}
    if workspace:
        payload['workspace'] = workspace
    if mfa_otp:
        payload['mfa_otp'] = mfa_otp
    return http_call(base_url, 'POST', '/api/auth/login', payload)


def run_all_tests():
    tmp_dir = tempfile.mkdtemp(prefix='quickupp_crm_test_')
    test_db = os.path.join(tmp_dir, 'test_crm.db')
    crm_core.DB_PATH = test_db
    crm_core.init_db()

    handler = partial(app_server.CRMHTTPHandler, directory=ROOT)
    httpd = ThreadingHTTPServer(('127.0.0.1', 0), handler)
    port = httpd.server_address[1]
    base_url = f'http://127.0.0.1:{port}'
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()

    results = []

    def check(name, cond, detail=''):
        results.append((name, bool(cond), detail))
        status_str = 'PASS' if cond else 'FAIL'
        print(f'[{status_str}] {name}' + (f' -- {detail}' if detail and not cond else ''))
        if not cond:
            raise AssertionError(f'{name} failed: {detail}')

    try:
        # Pre-fetch overview IDs for seeded tenants
        st, apex_login = login(base_url, 'owner@apexcare.example', 'Apex@123', workspace='apex-care')
        check('Demo Seed Login (Apex Owner T01)', st == 200 and 'token' in apex_login, f'status={st}')
        tok_apex_owner = apex_login['token']
        apex_tid = apex_login['tenant_id']

        st, smile_login = login(base_url, 'admin@smilebright.example', 'Smile@123', workspace='smilebright')
        check('Demo Seed Login (SmileBright Owner T01)', st == 200 and 'token' in smile_login, f'status={st}')
        tok_smile_owner = smile_login['token']
        smile_tid = smile_login['tenant_id']

        # TEST 1: Concurrent Company A vs Company B isolation
        st1, apex_leads = http_call(base_url, 'GET', '/api/modules/M02/leads', token=tok_apex_owner)
        st2, smile_leads = http_call(base_url, 'GET', '/api/modules/M02/leads', token=tok_smile_owner)
        apex_refs = {x['lead_ref'] for x in apex_leads.get('leads', [])}
        smile_refs = {x['lead_ref'] for x in smile_leads.get('leads', [])}
        check(
            '19.1-01 Concurrent Multi-Tenant Isolation',
            st1 == 200 and st2 == 200 and apex_refs.isdisjoint(smile_refs) and 'APX-101' in apex_refs and 'SBD-201' in smile_refs,
            f'apex={apex_refs} smile={smile_refs}',
        )

        # TEST 2: Cross-Tenant IDOR Prevention (Tenant B Owner tries to read/edit Tenant A lead UUID)
        victim_lead_id = apex_leads['leads'][0]['id']
        st_get, _ = http_call(base_url, 'GET', f'/api/modules/M02/leads/{victim_lead_id}', token=tok_smile_owner)
        st_patch, _ = http_call(base_url, 'PATCH', f'/api/modules/M02/leads/{victim_lead_id}', {'stage': 'Won'}, token=tok_smile_owner)
        check(
            '19.1-02 Cross-Tenant IDOR Blocked (404)',
            st_get == 404 and st_patch == 404,
            f'get={st_get}, patch={st_patch}',
        )

        # TEST 3: Role Hierarchy / Privilege Escalation Prevention
        st_ov, apex_ov = http_call(base_url, 'GET', '/api/tenant/overview', token=tok_apex_owner)
        sales_mem = next(m for m in apex_ov['members'] if m['email'] == 'counsellor@apexcare.example')
        branch_mem = next(m for m in apex_ov['members'] if m['email'] == 'punehead@apexcare.example')
        st, branch_login = login(base_url, 'punehead@apexcare.example', 'Apex@123', workspace='apex-care')
        tok_branch = branch_login['token']
        # Branch Manager (rank 65) tries to promote staff to T01 Super Admin (rank 100) OR invite T01
        st_esc1, _ = http_call(base_url, 'POST', f"/api/tenant/memberships/{sales_mem['membership_id']}/role", {'role_id': 'T01'}, token=tok_branch)
        st_esc2, _ = http_call(base_url, 'POST', '/api/tenant/invitations', {'email': 'hacker@apexcare.example', 'role_id': 'T01'}, token=tok_branch)
        check(
            '19.1-03 Privilege Escalation Blocked (403)',
            st_esc1 == 403 and st_esc2 == 403,
            f'role_esc={st_esc1}, invite_esc={st_esc2}',
        )

        # TEST 4: Sales Exec (T13 Admission Counsellor) own/assigned scope & no export
        st, sales_login = login(base_url, 'counsellor@apexcare.example', 'Apex@123', workspace='apex-care')
        tok_sales = sales_login['token']
        st_sl, sl_data = http_call(base_url, 'GET', '/api/modules/M02/leads', token=tok_sales)
        sl_refs = {x['lead_ref'] for x in sl_data.get('leads', [])}
        st_exp, _ = http_call(base_url, 'GET', '/api/modules/M02/leads/export', token=tok_sales)
        # Sales cannot edit APX-102 (owned by Owner)
        other_lead = next(x for x in apex_leads['leads'] if x['lead_ref'] == 'APX-102')
        st_other, _ = http_call(base_url, 'GET', f"/api/modules/M02/leads/{other_lead['id']}", token=tok_sales)
        check(
            '19.1-04 Sales Exec Assigned Scope + No Bulk Export',
            st_sl == 200 and sl_refs == {'APX-101'} and st_exp == 403 and st_other == 404,
            f'refs={sl_refs}, export={st_exp}, other_lead={st_other}',
        )

        # TEST 5: HR Restriction + Payroll Sensitive Field Masking vs Explicit Sensitive Grant
        st, hr_login = login(base_url, 'hr@apexcare.example', 'Apex@123', workspace='apex-care')
        tok_hr = hr_login['token']
        st_hr_fin, _ = http_call(base_url, 'GET', '/api/modules/M10/records', token=tok_hr)
        st_hr_pay, _ = http_call(base_url, 'GET', '/api/modules/M09/records', token=tok_hr)
        # T07 HR Admin has M09 view_masked until T01 grants view_sensitive
        st_o_pay, o_pay = http_call(base_url, 'GET', '/api/modules/M09/records', token=tok_apex_owner)
        # Assign branch_mem temporarily or check Owner (T01 has M09 sensitive) vs T07; promote a test user to T07 via invitation
        st_inv_hr, inv_hr = http_call(base_url, 'POST', '/api/tenant/invitations', {'email': 'hradmin@apexcare.example', 'role_id': 'T07'}, token=tok_apex_owner)
        st_acc, acc_res = http_call(base_url, 'POST', '/api/auth/accept-invite', {
            'token': inv_hr['invite_token_preview'], 'full_name': 'HR Lead Manager', 'password': 'HrAdmin@123'
        })
        tok_hr_admin = acc_res['token']
        st_m9_masked, m9_masked = http_call(base_url, 'GET', '/api/modules/M09/records', token=tok_hr_admin)
        masked_bank = m9_masked['records'][0]['sensitive_fields']['bank_account']
        # Now T01 grants M09 view_sensitive to T07
        http_call(base_url, 'POST', '/api/tenant/roles/sensitive-grant', {'role_id': 'T07', 'granted': True}, token=tok_apex_owner)
        st_m9_open, m9_open = http_call(base_url, 'GET', '/api/modules/M09/records', token=tok_hr_admin)
        open_bank = m9_open['records'][0]['sensitive_fields']['bank_account']
        check(
            '19.1-05 HR Exec Denied Finance/Payroll + M09 Field Masking',
            st_hr_fin == 403 and st_hr_pay == 403 and '***RESTRICTED' in masked_bank and open_bank == 'HDFC-XXXX-4412',
            f'fin={st_hr_fin}, pay={st_hr_pay}, masked={masked_bank}, open={open_bank}',
        )

        # TEST 6: Branch Isolation (Pune Branch Head sees Pune leads, NOT Mumbai lead APX-103)
        st_bl, bl_data = http_call(base_url, 'GET', '/api/modules/M02/leads', token=tok_branch)
        bl_refs = {x['lead_ref'] for x in bl_data.get('leads', [])}
        check(
            '19.1-06 Branch Isolation Enforced',
            st_bl == 200 and 'APX-101' in bl_refs and 'APX-102' in bl_refs and 'APX-103' not in bl_refs,
            f'branch_refs={bl_refs}',
        )

        # TEST 7: Deactivated Staff Membership Immediately Revokes Active Sessions
        st_deact, _ = http_call(base_url, 'POST', f"/api/tenant/memberships/{sales_mem['membership_id']}/deactivate", {}, token=tok_apex_owner)
        st_after_deact, _ = http_call(base_url, 'GET', '/api/modules/M02/leads', token=tok_sales)
        check(
            '19.1-07 Deactivated Membership Revokes Sessions Immediately',
            st_deact == 200 and st_after_deact == 401,
            f'deact={st_deact}, post_revoke={st_after_deact}',
        )

        # TEST 8: Expired & Reused Tokens Rejected (Signup -> Verify -> Reuse verify -> Reset Password -> Reuse reset)
        st_su, su_res = http_call(base_url, 'POST', '/api/auth/signup', {
            'company_name': 'Lotus Cardio Center',
            'slug': 'lotus-cardio',
            'industry': 'Hospital',
            'full_name': 'Dr. Meenakshi Iyer',
            'email': 'meenakshi@lotuscardio.example',
            'password': 'Lotus@1234',
            'confirm_password': 'Lotus@1234',
            'plan_id': 'starter',
            'terms_accepted': True,
            'privacy_accepted': True,
        })
        v_tok = su_res['verification_token_preview']
        st_v1, v1_res = http_call(base_url, 'POST', '/api/auth/verify-email', {'token': v_tok})
        st_v2, _ = http_call(base_url, 'POST', '/api/auth/verify-email', {'token': v_tok})
        st_fp, fp_res = http_call(base_url, 'POST', '/api/auth/forgot-password', {'email': 'meenakshi@lotuscardio.example'})
        r_tok = fp_res['reset_token_preview']
        st_rp1, _ = http_call(base_url, 'POST', '/api/auth/reset-password', {'token': r_tok, 'new_password': 'Lotus@New99'})
        st_rp2, _ = http_call(base_url, 'POST', '/api/auth/reset-password', {'token': r_tok, 'new_password': 'Lotus@New100'})
        check(
            '19.1-08 Verification & Password Reset Single-Use Enforcement',
            st_su == 201 and st_v1 == 200 and st_v2 == 400 and st_rp1 == 200 and st_rp2 == 400,
            f'su={st_su}, v1={st_v1}, v2={st_v2}, rp1={st_rp1}, rp2={st_rp2}',
        )

        # TEST 9: Support Access Impersonation Requires Approval + Writes Audit Log
        st_ps, ps_login = login(base_url, 'support@quickuppsoftech.com', 'Support@123')
        tok_support = ps_login['token']
        # Try accessing Apex Care without approval -> must fail 403
        st_unapproved, _ = http_call(base_url, 'GET', '/api/modules/M02/leads', token=tok_support, headers={'X-Support-Tenant-Id': apex_tid})
        # Request grant
        st_greq, greq = http_call(base_url, 'POST', '/api/platform/support-grants', {
            'tenant_id': apex_tid, 'reason_code': 'TICKET-404-SYNC-CHECK', 'duration_minutes': 30
        }, token=tok_support)
        # Tenant Owner approves grant
        st_gapp, _ = http_call(base_url, 'POST', f"/api/tenant/support-grants/{greq['grant_id']}/decide", {'decision': 'approved'}, token=tok_apex_owner)
        # Now support agent succeeds with audit log recorded
        st_approved, _ = http_call(base_url, 'GET', '/api/modules/M02/leads', token=tok_support, headers={'X-Support-Tenant-Id': apex_tid})
        st_aud, aud_data = http_call(base_url, 'GET', '/api/tenant/audit-logs', token=tok_apex_owner)
        actions = [a['action'] for a in aud_data.get('logs', [])]
        check(
            '19.1-09 Support Access Requires Customer Approval + Audited',
            st_unapproved == 403 and st_greq == 201 and st_gapp == 200 and st_approved == 200
            and 'support.audited_action' in actions and 'support.access_denied' in actions,
            f'unapproved={st_unapproved}, approved={st_approved}, actions={actions[:8]}',
        )

        # TEST 10: Unlicensed Plan Module Access Returns 403 (SmileBright on Growth lacks M09 Payroll / M08 HRMS)
        st_unlic, unlic_res = http_call(base_url, 'GET', '/api/modules/M09/records', token=tok_smile_owner)
        check(
            '19.1-10 Unlicensed Plan Module Access Returns 403',
            st_unlic == 403 and 'not licensed' in json.dumps(unlic_res).lower(),
            f'status={st_unlic}, res={unlic_res}',
        )

        # BONUS CHECKS: Tenant Switcher, M10 Maker-Checker Non-Self-Approval, Scoped API Key & Revocation, MFA Login Flow
        # A. Tenant Switcher (Dr. Arvind is T01 on Apex Care and T03 on SmileBright)
        st_sw, sw_res = http_call(base_url, 'POST', '/api/auth/switch-tenant', {'tenant_id': smile_tid}, token=tok_apex_owner)
        st_sw_leads, sw_leads = http_call(base_url, 'GET', '/api/modules/M02/leads', token=tok_apex_owner)
        check(
            'Bonus-A Multi-Company Tenant Switcher Updates Scope',
            st_sw == 200 and any(r['lead_ref'] == 'SBD-201' for r in sw_leads.get('leads', [])),
            f'sw={st_sw}, leads={sw_leads}',
        )
        # Switch back to Apex Care
        http_call(base_url, 'POST', '/api/auth/switch-tenant', {'tenant_id': apex_tid}, token=tok_apex_owner)

        # B. M10 Maker-Checker: Owner creates an expense and tries to self-approve -> 403; another approver -> or check pre-seeded Branch expense
        st_c_exp, exp_res = http_call(base_url, 'POST', '/api/modules/M10/records', {'title': 'Self-Created Expense', 'amount': 12000}, token=tok_apex_owner)
        st_self_app, self_app_res = http_call(base_url, 'POST', f"/api/modules/M10/records/{exp_res['id']}/approve", {}, token=tok_apex_owner)
        # Pre-seeded M10 record was created by Branch Head (m_branch); Owner CAN approve it!
        st_m10_list, m10_list = http_call(base_url, 'GET', '/api/modules/M10/records', token=tok_apex_owner)
        other_exp = next(r for r in m10_list['records'] if r['id'] != exp_res['id'])
        st_other_app, _ = http_call(base_url, 'POST', f"/api/modules/M10/records/{other_exp['id']}/approve", {}, token=tok_apex_owner)
        check(
            'Bonus-B M10 Maker-Checker Non-Self-Approval',
            st_c_exp == 201 and st_self_app == 403 and st_other_app == 200,
            f'create={st_c_exp}, self_approve={st_self_app}, other_approve={st_other_app}',
        )

        # C. Scoped API Key + Revocation + Portal Isolation (M24)
        st_ak, ak_res = http_call(base_url, 'POST', '/api/tenant/api-keys', {'name': 'Lead Webhook', 'scopes': ['M02:view', 'M02:create']}, token=tok_apex_owner)
        api_key = ak_res['api_key_once']
        st_ak_ok, _ = http_call(base_url, 'GET', '/api/modules/M02/leads', headers={'X-API-Key': api_key})
        st_ak_deny, _ = http_call(base_url, 'GET', '/api/modules/M10/records', headers={'X-API-Key': api_key})
        http_call(base_url, 'POST', f"/api/tenant/api-keys/{ak_res['id']}/revoke", {}, token=tok_apex_owner)
        st_ak_revoked, _ = http_call(base_url, 'GET', '/api/modules/M02/leads', headers={'X-API-Key': api_key})
        st_pt, pt_login = login(base_url, 'portalclient@apexcare.example', 'Apex@123', workspace='apex-care')
        st_pt_m24, pt_m24 = http_call(base_url, 'GET', '/api/modules/M24/records', token=pt_login['token'])
        st_pt_m02, _ = http_call(base_url, 'GET', '/api/modules/M02/leads', token=pt_login['token'])
        check(
            'Bonus-C Scoped API Keys & External Portal Isolation',
            st_ak == 201 and st_ak_ok == 200 and st_ak_deny == 403 and st_ak_revoked == 401 and st_pt_m24 == 200 and st_pt_m02 == 403 and pt_login.get('portal_only') is True,
            f'ak_ok={st_ak_ok}, ak_deny={st_ak_deny}, ak_rev={st_ak_revoked}, pt_m24={st_pt_m24}, pt_m02={st_pt_m02}, portal_only={pt_login.get("portal_only")}',
        )

        # D. Plan Upgrade unlocks licensed modules immediately (Starter Lotus -> Business unlocks M09/M20)
        # Verify old token prior to password reset was revoked (401), then log in with new password
        st_old_rev, _ = http_call(base_url, 'GET', '/api/modules/M02/leads', token=v1_res['token'])
        st_l_in, l_in = login(base_url, 'meenakshi@lotuscardio.example', 'Lotus@New99', workspace='lotus-cardio')
        lotus_tok = l_in['token']
        st_st_m09, _ = http_call(base_url, 'GET', '/api/modules/M09/records', token=lotus_tok)
        st_upg, _ = http_call(base_url, 'POST', '/api/tenant/upgrade-plan', {'plan_id': 'business'}, token=lotus_tok)
        st_bus_m09, _ = http_call(base_url, 'GET', '/api/modules/M09/records', token=lotus_tok)
        check(
            'Bonus-D Plan Upgrade Dynamically Unlocks M09 Module',
            st_old_rev == 401 and st_l_in == 200 and st_st_m09 == 403 and st_upg == 200 and st_bus_m09 == 200,
            f'old_rev={st_old_rev}, login={st_l_in}, starter={st_st_m09}, upg={st_upg}, business={st_bus_m09}',
        )

        # E. MFA Toggle + Two-Step OTP Login Challenge
        st_mfa_on, _ = http_call(base_url, 'POST', '/api/auth/mfa/toggle', {'enabled': True}, token=lotus_tok)
        st_mfa1, mfa1_res = login(base_url, 'meenakshi@lotuscardio.example', 'Lotus@New99', workspace='lotus-cardio')
        otp = mfa1_res.get('mfa_demo_code')
        st_mfa_bad, _ = login(base_url, 'meenakshi@lotuscardio.example', 'Lotus@New99', workspace='lotus-cardio', mfa_otp='000000')
        st_mfa2, mfa2_res = login(base_url, 'meenakshi@lotuscardio.example', 'Lotus@New99', workspace='lotus-cardio', mfa_otp=otp)
        check(
            'Bonus-E Two-Factor MFA Challenge Flow',
            st_mfa_on == 200 and st_mfa1 == 200 and mfa1_res.get('mfa_required') is True and st_mfa_bad == 401 and st_mfa2 == 200 and 'token' in mfa2_res,
            f'mfa1={mfa1_res}, bad={st_mfa_bad}, mfa2={st_mfa2}',
        )

        # F. Custom Role Builder (T29+) + M02 CSV Bulk Import Deduplication + Onboarding Progression
        st_cr_fail, _ = http_call(base_url, 'POST', '/api/tenant/roles/custom', {'name': 'StarterRole', 'default_scope': 'team'}, token=tok_smile_owner)
        st_cr_ok, cr_res = http_call(base_url, 'POST', '/api/tenant/roles/custom', {'name': 'OPD Triage Lead', 'default_scope': 'branch', 'grants': {'M01': 'V', 'M02': 'T'}}, token=tok_apex_owner)
        st_imp, imp_res = http_call(base_url, 'POST', '/api/modules/M02/leads/import', {
            'rows': [
                {'full_name': 'Bulk Lead One', 'phone': '+91 9811199001', 'source': 'CSV'},
                {'full_name': 'Bulk Lead Duplicate', 'phone': '+91 9811199001', 'source': 'CSV'},
            ]
        }, token=tok_apex_owner)
        st_wiz, wiz_res = http_call(base_url, 'POST', '/api/tenant/onboarding', {'step': 8, 'completed': True}, token=lotus_tok)
        check(
            'Bonus-F Custom Roles (Plan-Gated), CSV Lead Import Dedupe & Onboarding Wizard',
            st_cr_fail == 403 and st_cr_ok == 201 and st_imp == 200 and imp_res.get('created') == 1 and imp_res.get('duplicates_skipped') == 1 and st_wiz == 200 and wiz_res.get('completed') is True,
            f'cr_fail={st_cr_fail}, cr_ok={st_cr_ok}, imp={imp_res}, wiz={wiz_res}',
        )

        # G. Inline Status PATCH on Domain Modules (M04 Deals) + Tenant Isolation Check on PATCH
        st_m04_c, m04_c = http_call(base_url, 'POST', '/api/modules/M04/records', {
            'title': 'Corporate Wellness Package', 'amount': 250000, 'status': 'Discovery', 'data': {'account': 'TechPark'}
        }, token=tok_apex_owner)
        st_m04_p, m04_p = http_call(base_url, 'PATCH', f"/api/modules/M04/records/{m04_c['id']}", {'status': 'Closed Won'}, token=tok_apex_owner)
        st_m04_idor, _ = http_call(base_url, 'PATCH', f"/api/modules/M04/records/{m04_c['id']}", {'status': 'Closed Lost'}, token=tok_smile_owner)
        check(
            'Bonus-G Domain Module Status PATCH & Cross-Tenant PATCH Isolation',
            st_m04_c == 201 and st_m04_p == 200 and m04_p.get('status') == 'Closed Won' and st_m04_idor == 404,
            f'create={st_m04_c}, patch={st_m04_p}, idor={st_m04_idor}',
        )

        # H. Full CRUD (Edit all fields + Delete/Archive) & Cross-Tenant Delete Block
        st_m04_edit, _ = http_call(base_url, 'PATCH', f"/api/modules/M04/records/{m04_c['id']}", {
            'title': 'Updated Wellness Tie-Up', 'amount': 320000, 'data': {'account': 'TechPark Revised'}
        }, token=tok_apex_owner)
        st_m04_del_idor, _ = http_call(base_url, 'DELETE', f"/api/modules/M04/records/{m04_c['id']}", token=tok_smile_owner)
        st_m04_del, _ = http_call(base_url, 'DELETE', f"/api/modules/M04/records/{m04_c['id']}", token=tok_apex_owner)
        st_m02_c, m02_c = http_call(base_url, 'POST', '/api/modules/M02/leads', {
            'full_name': 'Temp CRUD Lead', 'phone': '+91 9876500111', 'source': 'Referral'
        }, token=tok_apex_owner)
        st_m02_upd, _ = http_call(base_url, 'PATCH', f"/api/modules/M02/leads/{m02_c['id']}", {
            'full_name': 'Temp CRUD Lead Edited', 'estimated_value': 48000, 'notes': 'Verified follow-up'
        }, token=tok_apex_owner)
        st_m02_del, _ = http_call(base_url, 'DELETE', f"/api/modules/M02/leads/{m02_c['id']}", token=tok_apex_owner)
        check(
            'Bonus-H Full CRUD Edit & Delete + Cross-Tenant Delete Blocked',
            st_m04_edit == 200 and st_m04_del_idor == 404 and st_m04_del == 200 and st_m02_c == 201 and st_m02_upd == 200 and st_m02_del == 200,
            f'm04_edit={st_m04_edit}, m04_idor={st_m04_del_idor}, m04_del={st_m04_del}, m02=({st_m02_c},{st_m02_upd},{st_m02_del})',
        )

        # Bonus-I: Public website enquiry -> CRM M02 lead + repeat merge + M01 action queue alerts
        st_pub1, pub1 = http_call(base_url, 'POST', '/api/public/enquiry', {
            'full_name': 'Public Audit Lead',
            'phone': '+91 9812345678',
            'clinic_type': 'Dental Clinic',
            'city': 'Pune',
            'interested_in': 'Google Ads & Patient Enquiries',
            'budget': '₹75,000 – ₹1,50,000',
            'source': 'Website Audit Form',
        })
        st_pub2, pub2 = http_call(base_url, 'POST', '/api/public/enquiry', {
            'full_name': 'Public Audit Lead',
            'phone': '+91 9812345678',
            'clinic_type': 'Dental Clinic',
            'city': 'Pune',
            'interested_in': 'SEO & Google Visibility',
            'budget': '₹75,000 – ₹1,50,000',
            'source': 'Strategy Call Request',
        })
        lead_ref = pub1.get('lead_ref', '')
        st_leads_pub, leads_pub = http_call(base_url, 'GET', '/api/modules/M02/leads', token=tok_apex_owner)
        found_pub = any(l.get('lead_ref') == lead_ref for l in leads_pub.get('leads', []))
        st_m01_alerts, m01_alerts = http_call(base_url, 'GET', '/api/modules/M01/dashboard', token=tok_apex_owner)
        alerts_obj = m01_alerts.get('alerts', {})
        alerts_ok = all(isinstance(alerts_obj.get(k), int) for k in ('new_leads', 'pending_approvals', 'open_tickets', 'due_invoices'))
        check(
            'Bonus-I Public Enquiry -> M02 Lead + Repeat Merge + M01 Action Queue',
            st_pub1 == 201 and lead_ref.startswith('WEB-') and st_pub2 == 200 and pub2.get('updated') is True and st_leads_pub == 200 and found_pub and st_m01_alerts == 200 and alerts_ok,
            f'pub1=({st_pub1},{lead_ref}), pub2=({st_pub2},{pub2.get("updated")}), found={found_pub}, alerts={alerts_obj}',
        )

        print(f'\nALL {len(results)} MULTI-TENANT CRM ACCEPTANCE TESTS PASSED!')
    finally:
        httpd.shutdown()
        httpd.server_close()
        try:
            os.remove(test_db)
            os.rmdir(tmp_dir)
        except OSError:
            pass


if __name__ == '__main__':
    run_all_tests()

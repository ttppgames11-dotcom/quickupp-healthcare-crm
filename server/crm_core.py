"""
Quickupp Softech Multi-Tenant CRM Platform — Database, RBAC & Tenant Isolation Engine
Implements Sections 2-19 of the Multi-Tenant CRM Blueprint using SQLite + zero dependencies.
"""
import hashlib
import hmac
import json
import os
import secrets
import sqlite3
import time
import uuid

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'crm_saas.db')
SECRET_KEY = os.environ.get('QUICKUPP_CRM_SECRET', 'quickupp-crm-dev-signing-secret-change-in-prod').encode('utf-8')

RESERVED_SLUGS = {
    'admin', 'api', 'app', 'auth', 'billing', 'blog', 'crm', 'dashboard',
    'docs', 'help', 'login', 'platform', 'portal', 'quickupp', 'root',
    'settings', 'signup', 'support', 'system', 'www'
}

PLANS = {
    'starter': {
        'id': 'starter',
        'name': 'Starter',
        'price_inr': 4999,
        'max_seats': 5,
        'max_branches': 1,
        'max_records': 2500,
        'allow_custom_roles': False,
        'allow_sso': False,
        'allow_api': False,
        'modules': ['M01', 'M02', 'M03', 'M04', 'M19', 'M21', 'M22', 'M23'],
        'summary': 'Core CRM, contacts, basic pipeline, up to 5 seats, 1 branch, standard dashboards.',
    },
    'growth': {
        'id': 'growth',
        'name': 'Growth',
        'price_inr': 11999,
        'max_seats': 20,
        'max_branches': 3,
        'max_records': 15000,
        'allow_custom_roles': False,
        'allow_sso': False,
        'allow_api': True,
        'modules': ['M01', 'M02', 'M03', 'M04', 'M05', 'M06', 'M07', 'M18', 'M19', 'M20', 'M21', 'M22', 'M23'],
        'summary': 'Starter + automation, telecalling integrations, campaigns, social media, analytics reports, API webhooks.',
    },
    'business': {
        'id': 'business',
        'name': 'Business',
        'price_inr': 24999,
        'max_seats': 75,
        'max_branches': 15,
        'max_records': 100000,
        'allow_custom_roles': True,
        'allow_sso': False,
        'allow_api': True,
        'modules': [
            'M01', 'M02', 'M03', 'M04', 'M05', 'M06', 'M07', 'M08', 'M09', 'M10',
            'M11', 'M12', 'M13', 'M14', 'M15', 'M16', 'M17', 'M18', 'M19', 'M20',
            'M21', 'M22', 'M23',
        ],
        'summary': 'Growth + HRMS, payroll (restricted fields), projects, finance, inventory, custom roles & workflows.',
    },
    'enterprise': {
        'id': 'enterprise',
        'name': 'Enterprise',
        'price_inr': 49999,
        'max_seats': 500,
        'max_branches': 100,
        'max_records': 1000000,
        'allow_custom_roles': True,
        'allow_sso': True,
        'allow_api': True,
        'modules': [f'M{i:02d}' for i in range(1, 25)],
        'summary': 'All 24 modules + SAML/OIDC SSO, Client/Vendor Portals (M24), advanced audit & custom retention.',
    },
}

MODULES = [
    ('M01', 'Executive Dashboard', 'Overview', 'KPIs, trend charts, department summaries, alerts, drill-down, saved views'),
    ('M02', 'CRM / Leads', 'CRM', 'Lead capture, source tracking, deduplication, assignment, stages, notes, export'),
    ('M03', 'Contacts & Accounts', 'CRM', 'People/company profiles, relationships, history, consent & segmentation'),
    ('M04', 'Sales Pipeline', 'Sales & Calling', 'Opportunities, stages, quotations, discount approvals, win/loss forecasting'),
    ('M05', 'Telecalling', 'Sales & Calling', 'Call queues, scripts, dispositions, callbacks, call logs, QA & SLA alerts'),
    ('M06', 'Marketing & Campaigns', 'Marketing', 'Campaign calendar, channels, UTM attribution, budgets, approvals, ROI'),
    ('M07', 'Social Media', 'Marketing', 'Content calendar, asset library, approvals, publishing queue & engagement'),
    ('M08', 'HRMS', 'People / HR', 'Employee directory, recruitment, onboarding, attendance, leave & exits'),
    ('M09', 'Payroll & Compensation', 'People / HR', 'Salary structures, payroll runs, payslips, bank/tax identifiers (restricted)'),
    ('M10', 'Finance & Accounting', 'Finance', 'Expenses, invoices, receipts, payments, budgets & maker-checker approvals'),
    ('M11', 'Projects & Tasks', 'Projects & IT', 'Projects, tasks, milestones, dependencies, time logs & deliverables'),
    ('M12', 'Development / IT Hub', 'Projects & IT', 'Bugs, releases, test cases, deployments & technical documentation'),
    ('M13', 'Inventory & Assets', 'Inventory & Assets', 'Items, stock, warehouses, goods receipt, issue/return & stock audits'),
    ('M14', 'Vendor / Procurement', 'Operations', 'Vendor onboarding, RFQs, quotations, purchase orders & invoice matching'),
    ('M15', 'Customer Support', 'Support', 'Tickets, SLA tracking, priority routing, macros, CSAT & escalations'),
    ('M16', 'Documents & Files', 'Operations', 'Folders, versioning, access rules, expiry reminders & download audit'),
    ('M17', 'Workflow & Approvals', 'Operations', 'No-code rules, triggers, conditions, approval chains & escalations'),
    ('M18', 'Reports & Analytics', 'Reports', 'Custom report builder, dashboards, drill-down & audited CSV exports'),
    ('M19', 'Notifications & Communication', 'CRM', 'In-app, email, SMS/WhatsApp templates, preferences & delivery logs'),
    ('M20', 'Integrations & API', 'Administration', 'Webhooks, scoped API keys, SSO configuration & integration logs'),
    ('M21', 'Tenant Administration', 'Administration', 'Company profile, branches, departments, users, invites & custom roles'),
    ('M22', 'Subscription & Billing', 'Subscription', 'Plan, seat & record usage meters, invoices & plan upgrades'),
    ('M23', 'Audit & Security', 'Administration', 'Login history, activity trail, role elevation & privileged export logs'),
    ('M24', 'Client / Vendor Portals', 'Support', 'External sign-in, scoped tickets, project milestones, RFQs & invoices'),
]

PLATFORM_ROLES = [
    ('P01', 'Platform Owner / SaaS Super Admin', 100, 'Create/suspend/restore tenants, plans, billing rules, feature flags, platform analytics'),
    ('P02', 'Platform Operations Admin', 90, 'Provision tenants, onboarding status, usage metadata & tenant health'),
    ('P03', 'Platform Support Agent', 70, 'Support tickets, tenant metadata, request temporary customer-approved delegated access'),
    ('P04', 'Platform Billing Admin', 80, 'Plans, invoices, payment status, refunds/credits within policy'),
    ('P05', 'Platform Product / Config Manager', 80, 'Module catalogue, default role templates, feature flags & global templates'),
    ('P06', 'Platform Security / Audit Officer', 85, 'Platform audit logs, privileged access monitoring & security incident checks'),
    ('P07', 'Platform Read-only Analyst', 40, 'Aggregated cross-tenant usage, adoption & subscription metrics (no tenant PII)'),
]

# Full 28 Built-in Customer Company Tenant Roles (T01..T28; T29+ is Custom Role)
# Format: (id, name, default_scope, authority_rank, module_grants_dict)
# Grant characters:
#   M = manage (view, create, edit, assign, approve, configure, export)
#   T = team/department/branch/own scoped create/edit/view (no config/delete)
#   C = operational create/edit/view own records (no bulk export/delete/config)
#   V = read-only view
#   * appended means requires explicit sensitive field grant for payroll/bank/HR notes
TENANT_ROLE_TEMPLATES = [
    ('T01', 'Tenant Super Admin / Company Owner', 'all_tenant', 100, {m: 'M' for m in [f'M{i:02d}' for i in range(1, 25)]}),
    ('T02', 'Tenant Admin', 'all_tenant', 90, {m: 'M' for m in [f'M{i:02d}' for i in range(1, 25)] if m != 'M22'} | {'M22': 'V'}),
    ('T03', 'CEO / Managing Director', 'all_tenant', 85, {
        'M01': 'V', 'M02': 'V', 'M03': 'V', 'M04': 'V', 'M05': 'V', 'M06': 'V', 'M07': 'V',
        'M10': 'M', 'M11': 'V', 'M13': 'V', 'M14': 'V', 'M15': 'V', 'M17': 'M', 'M18': 'V', 'M23': 'V', 'M22': 'V'
    }),
    ('T04', 'COO / Operations Head', 'all_tenant', 80, {
        'M01': 'V', 'M02': 'T', 'M03': 'T', 'M04': 'T', 'M05': 'T', 'M06': 'V', 'M07': 'V',
        'M11': 'M', 'M13': 'T', 'M14': 'M', 'M15': 'T', 'M17': 'M', 'M18': 'V', 'M21': 'V'
    }),
    ('T05', 'Operations Manager', 'branch', 65, {
        'M01': 'T', 'M02': 'T', 'M03': 'T', 'M04': 'T', 'M05': 'T', 'M06': 'V', 'M07': 'V',
        'M11': 'M', 'M13': 'T', 'M14': 'T', 'M15': 'T', 'M17': 'T', 'M18': 'V'
    }),
    ('T06', 'Department Head / Team Head', 'department', 60, {
        'M01': 'T', 'M02': 'T', 'M03': 'T', 'M04': 'T', 'M05': 'T', 'M11': 'T', 'M15': 'T', 'M18': 'V'
    }),
    ('T07', 'HR Admin / HR Manager', 'all_tenant', 70, {
        'M01': 'V', 'M08': 'M', 'M09': 'M*', 'M16': 'T', 'M17': 'T', 'M18': 'V', 'M19': 'T', 'M21': 'V'
    }),
    ('T08', 'HR Executive / Recruiter', 'assigned', 45, {
        'M01': 'V', 'M08': 'C', 'M11': 'C', 'M16': 'C'
    }),
    ('T09', 'Finance Head / Finance Manager', 'all_tenant', 75, {
        'M01': 'V', 'M04': 'V', 'M09': 'V*', 'M10': 'M', 'M13': 'V', 'M14': 'M', 'M18': 'V', 'M22': 'V'
    }),
    ('T10', 'Accountant / Finance Executive', 'assigned', 50, {
        'M01': 'V', 'M04': 'V', 'M10': 'C', 'M14': 'C', 'M16': 'V'
    }),
    ('T11', 'Sales Head / Business Development Head', 'all_tenant', 72, {
        'M01': 'V', 'M02': 'M', 'M03': 'M', 'M04': 'M', 'M05': 'M', 'M06': 'V', 'M07': 'V', 'M17': 'T', 'M18': 'V', 'M19': 'T'
    }),
    ('T12', 'Sales Manager / Team Lead', 'team', 58, {
        'M01': 'T', 'M02': 'T', 'M03': 'T', 'M04': 'T', 'M05': 'T', 'M18': 'V', 'M19': 'C'
    }),
    ('T13', 'Sales Executive / Telecaller', 'own', 35, {
        'M01': 'V', 'M02': 'C', 'M03': 'C', 'M04': 'C', 'M05': 'C', 'M19': 'C'
    }),
    ('T14', 'Telecalling Head / Contact Centre Supervisor', 'department', 60, {
        'M01': 'T', 'M02': 'T', 'M03': 'T', 'M05': 'M', 'M18': 'V', 'M19': 'T'
    }),
    ('T15', 'Marketing Head / Digital Marketing Manager', 'all_tenant', 68, {
        'M01': 'V', 'M02': 'V', 'M03': 'V', 'M04': 'V', 'M06': 'M', 'M07': 'M', 'M16': 'T', 'M18': 'V', 'M19': 'M', 'M20': 'T'
    }),
    ('T16', 'Social Media Manager / Content Executive', 'assigned', 45, {
        'M01': 'V', 'M06': 'C', 'M07': 'C', 'M16': 'C'
    }),
    ('T17', 'Project Manager', 'assigned', 55, {
        'M01': 'V', 'M02': 'V', 'M11': 'M', 'M12': 'T', 'M13': 'T', 'M16': 'T', 'M18': 'V', 'M24': 'T'
    }),
    ('T18', 'Developer / Technical Team Member', 'own', 35, {
        'M01': 'V', 'M11': 'C', 'M12': 'C', 'M16': 'V'
    }),
    ('T19', 'QA / Tester', 'assigned', 35, {
        'M01': 'V', 'M11': 'V', 'M12': 'C', 'M16': 'V'
    }),
    ('T20', 'IT / System Administrator (Tenant)', 'all_tenant', 78, {
        'M01': 'V', 'M12': 'M', 'M16': 'V', 'M20': 'M', 'M21': 'T', 'M23': 'V'
    }),
    ('T21', 'Customer Support Manager', 'department', 60, {
        'M01': 'T', 'M02': 'V', 'M03': 'V', 'M15': 'M', 'M16': 'V', 'M18': 'V', 'M19': 'T', 'M24': 'T'
    }),
    ('T22', 'Customer Support Agent', 'own', 35, {
        'M01': 'V', 'M02': 'V', 'M03': 'V', 'M15': 'C', 'M19': 'C'
    }),
    ('T23', 'Inventory / Assets Manager', 'all_tenant', 60, {
        'M01': 'V', 'M13': 'M', 'M14': 'T', 'M18': 'V'
    }),
    ('T24', 'Branch / Gallery Head', 'branch', 65, {
        'M01': 'T', 'M02': 'T', 'M03': 'T', 'M04': 'T', 'M05': 'T', 'M06': 'T', 'M07': 'T',
        'M11': 'T', 'M13': 'T', 'M15': 'T', 'M18': 'V'
    }),
    ('T25', 'Branch / Gallery Asset Manager', 'branch', 48, {
        'M01': 'V', 'M13': 'C', 'M14': 'V'
    }),
    ('T26', 'Vendor / Supplier User', 'portal', 15, {
        'M14': 'V', 'M24': 'C'
    }),
    ('T27', 'Client / Customer Portal User', 'portal', 15, {
        'M15': 'C', 'M24': 'C'
    }),
    ('T28', 'Auditor / Compliance Viewer', 'all_tenant', 50, {
        'M01': 'V', 'M02': 'V', 'M03': 'V', 'M04': 'V', 'M05': 'V', 'M06': 'V', 'M07': 'V',
        'M11': 'V', 'M13': 'V', 'M15': 'V', 'M16': 'V', 'M18': 'V', 'M22': 'V', 'M23': 'V'
    }),
]


def get_conn():
    conn = sqlite3.connect(DB_PATH, timeout=15)
    conn.row_factory = sqlite3.Row
    conn.execute('PRAGMA foreign_keys = ON;')
    return conn


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt.encode('utf-8'), 120000)
    return f'pbkdf2_sha256${salt}${dk.hex()}'


def verify_password(password: str, stored: str) -> bool:
    try:
        alg, salt, expected = stored.split('$')
        if alg != 'pbkdf2_sha256':
            return False
        dk = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt.encode('utf-8'), 120000).hex()
        return hmac.compare_digest(dk, expected)
    except Exception:
        return False


def sha256_hex(val: str) -> str:
    return hashlib.sha256(val.encode('utf-8')).hexdigest()


def expand_grant_actions(grant_code: str, mod_code: str):
    """Map concise matrix level (M/T/C/V/*) into concrete module action list."""
    clean = grant_code.replace('*', '')
    actions = ['view']
    if clean == 'C':
        actions += ['create', 'edit']
    elif clean == 'T':
        actions += ['create', 'edit', 'assign', 'approve']
    elif clean == 'M':
        actions += ['create', 'edit', 'assign', 'approve', 'export', 'configure', 'archive']
    if mod_code == 'M09' and '*' not in grant_code and clean == 'M':
        actions.append('view_sensitive')
    elif mod_code == 'M09' and grant_code == 'M*':
        # Sensitive payroll fields require explicit grant toggle by Tenant Super Admin
        pass
    return actions


def init_db():
    conn = get_conn()
    cur = conn.cursor()
    cur.executescript(
        """
        CREATE TABLE IF NOT EXISTS tenants (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          legal_name TEXT NOT NULL,
          slug TEXT NOT NULL UNIQUE,
          custom_domain TEXT UNIQUE,
          industry TEXT NOT NULL,
          website TEXT,
          country TEXT NOT NULL DEFAULT 'India',
          timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
          currency TEXT NOT NULL DEFAULT 'INR',
          company_size TEXT,
          plan_id TEXT NOT NULL DEFAULT 'starter',
          status TEXT NOT NULL DEFAULT 'pending_verification',
          trial_ends_at INTEGER,
          onboarding_completed INTEGER NOT NULL DEFAULT 0,
          onboarding_step INTEGER NOT NULL DEFAULT 1,
          branding_json TEXT NOT NULL DEFAULT '{}',
          created_at INTEGER NOT NULL
        );

        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          email TEXT NOT NULL UNIQUE,
          password_hash TEXT NOT NULL,
          full_name TEXT NOT NULL,
          phone TEXT,
          designation TEXT,
          email_verified INTEGER NOT NULL DEFAULT 0,
          verification_token_hash TEXT,
          verification_expires_at INTEGER,
          reset_token_hash TEXT,
          reset_expires_at INTEGER,
          mfa_enabled INTEGER NOT NULL DEFAULT 0,
          mfa_code TEXT,
          platform_role_id TEXT,
          failed_attempts INTEGER NOT NULL DEFAULT 0,
          locked_until INTEGER,
          created_at INTEGER NOT NULL
        );

        CREATE TABLE IF NOT EXISTS tenant_memberships (
          id TEXT PRIMARY KEY,
          tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          status TEXT NOT NULL DEFAULT 'active',
          is_owner INTEGER NOT NULL DEFAULT 0,
          joined_at INTEGER NOT NULL,
          UNIQUE(tenant_id, user_id)
        );

        CREATE TABLE IF NOT EXISTS departments (
          id TEXT PRIMARY KEY,
          tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
          parent_id TEXT,
          kind TEXT NOT NULL DEFAULT 'branch',
          name TEXT NOT NULL,
          code TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'active',
          UNIQUE(tenant_id, kind, code)
        );

        CREATE TABLE IF NOT EXISTS roles (
          id TEXT PRIMARY KEY,
          tenant_id TEXT REFERENCES tenants(id) ON DELETE CASCADE,
          name TEXT NOT NULL,
          description TEXT,
          default_scope TEXT NOT NULL DEFAULT 'own',
          authority_rank INTEGER NOT NULL DEFAULT 10,
          is_system_role INTEGER NOT NULL DEFAULT 1
        );

        CREATE TABLE IF NOT EXISTS role_permissions (
          role_id TEXT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
          module_code TEXT NOT NULL,
          action TEXT NOT NULL,
          sensitive_granted INTEGER NOT NULL DEFAULT 0,
          PRIMARY KEY (role_id, module_code, action)
        );

        CREATE TABLE IF NOT EXISTS membership_roles (
          membership_id TEXT NOT NULL REFERENCES tenant_memberships(id) ON DELETE CASCADE,
          role_id TEXT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
          branch_id TEXT REFERENCES departments(id) ON DELETE SET NULL,
          department_id TEXT REFERENCES departments(id) ON DELETE SET NULL,
          PRIMARY KEY (membership_id, role_id)
        );

        CREATE TABLE IF NOT EXISTS tenant_modules (
          tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
          module_code TEXT NOT NULL,
          enabled INTEGER NOT NULL DEFAULT 1,
          configuration_json TEXT NOT NULL DEFAULT '{}',
          PRIMARY KEY (tenant_id, module_code)
        );

        CREATE TABLE IF NOT EXISTS subscriptions (
          id TEXT PRIMARY KEY,
          tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
          plan_id TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'trialing',
          billing_cycle TEXT NOT NULL DEFAULT 'monthly',
          trial_ends_at INTEGER,
          renewal_at INTEGER
        );

        CREATE TABLE IF NOT EXISTS sessions (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          tenant_id TEXT REFERENCES tenants(id) ON DELETE CASCADE,
          session_hash TEXT NOT NULL UNIQUE,
          mfa_verified INTEGER NOT NULL DEFAULT 1,
          device_metadata TEXT,
          expires_at INTEGER NOT NULL,
          revoked_at INTEGER
        );

        CREATE TABLE IF NOT EXISTS invitations (
          id TEXT PRIMARY KEY,
          tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
          email TEXT NOT NULL,
          token_hash TEXT NOT NULL UNIQUE,
          role_id TEXT NOT NULL REFERENCES roles(id),
          branch_id TEXT,
          department_id TEXT,
          expires_at INTEGER NOT NULL,
          accepted_at INTEGER
        );

        CREATE TABLE IF NOT EXISTS api_keys (
          id TEXT PRIMARY KEY,
          tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
          name TEXT NOT NULL,
          key_prefix TEXT NOT NULL,
          key_hash TEXT NOT NULL UNIQUE,
          scopes_json TEXT NOT NULL,
          expires_at INTEGER NOT NULL,
          revoked_at INTEGER,
          created_at INTEGER NOT NULL
        );

        CREATE TABLE IF NOT EXISTS audit_logs (
          id TEXT PRIMARY KEY,
          tenant_id TEXT,
          actor_user_id TEXT,
          action TEXT NOT NULL,
          object_type TEXT NOT NULL,
          object_id TEXT,
          metadata_json TEXT NOT NULL DEFAULT '{}',
          created_at INTEGER NOT NULL
        );

        CREATE TABLE IF NOT EXISTS support_access_grants (
          id TEXT PRIMARY KEY,
          tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
          support_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          approved_by_user_id TEXT,
          reason_code TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'pending',
          expires_at INTEGER NOT NULL,
          created_at INTEGER NOT NULL
        );

        -- Operational Module Records (Scoped by tenant_id + optional branch_id + owner_membership_id)
        CREATE TABLE IF NOT EXISTS leads (
          id TEXT PRIMARY KEY,
          tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
          branch_id TEXT,
          department_id TEXT,
          owner_membership_id TEXT,
          lead_ref TEXT NOT NULL,
          full_name TEXT NOT NULL,
          phone TEXT NOT NULL,
          email TEXT,
          source TEXT NOT NULL DEFAULT 'Website',
          utm_campaign TEXT,
          stage TEXT NOT NULL DEFAULT 'New',
          estimated_value REAL NOT NULL DEFAULT 0,
          notes TEXT,
          is_archived INTEGER NOT NULL DEFAULT 0,
          created_at INTEGER NOT NULL,
          UNIQUE(tenant_id, phone)
        );

        CREATE TABLE IF NOT EXISTS business_records (
          id TEXT PRIMARY KEY,
          tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
          module_code TEXT NOT NULL,
          branch_id TEXT,
          department_id TEXT,
          owner_membership_id TEXT,
          created_by_membership_id TEXT,
          portal_email TEXT,
          title TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'Active',
          amount REAL NOT NULL DEFAULT 0,
          sensitive_json TEXT NOT NULL DEFAULT '{}',
          data_json TEXT NOT NULL DEFAULT '{}',
          created_at INTEGER NOT NULL
        );
        """
    )

    # Seed System Roles & Permissions idempotently
    for rid, name, rank, desc in PLATFORM_ROLES:
        cur.execute(
            'INSERT OR IGNORE INTO roles (id, tenant_id, name, description, default_scope, authority_rank, is_system_role) VALUES (?, NULL, ?, ?, ?, ?, 1)',
            (rid, name, desc, 'platform', rank),
        )

    for rid, name, scope, rank, grants in TENANT_ROLE_TEMPLATES:
        cur.execute(
            'INSERT OR IGNORE INTO roles (id, tenant_id, name, description, default_scope, authority_rank, is_system_role) VALUES (?, NULL, ?, ?, ?, ?, 1)',
            (rid, name, f'Default role: {name}', scope, rank),
        )
        for mod_code, grant_val in grants.items():
            for act in expand_grant_actions(grant_val, mod_code):
                cur.execute(
                    'INSERT OR IGNORE INTO role_permissions (role_id, module_code, action, sensitive_granted) VALUES (?, ?, ?, ?)',
                    (rid, mod_code, act, 0 if '*' in grant_val else 1),
                )

    conn.commit()
    seed_demo_environment(conn)
    conn.close()


def provision_tenant_modules(conn, tenant_id: str, plan_id: str):
    plan = PLANS.get(plan_id, PLANS['starter'])
    licensed = set(plan['modules'])
    for mod_code, _, _, _ in MODULES:
        enabled = 1 if mod_code in licensed else 0
        conn.execute(
            """
            INSERT INTO tenant_modules (tenant_id, module_code, enabled, configuration_json)
            VALUES (?, ?, ?, '{}')
            ON CONFLICT(tenant_id, module_code) DO UPDATE SET enabled = excluded.enabled
            """,
            (tenant_id, mod_code, enabled),
        )


def log_audit(conn, tenant_id, actor_user_id, action: str, object_type: str, object_id=None, metadata=None):
    conn.execute(
        'INSERT INTO audit_logs (id, tenant_id, actor_user_id, action, object_type, object_id, metadata_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        (
            str(uuid.uuid4()),
            tenant_id,
            actor_user_id,
            action,
            object_type,
            object_id,
            json.dumps(metadata or {}),
            int(time.time()),
        ),
    )


def seed_demo_environment(conn):
    """Seeds Platform Super Admin, Support Agent, and two concurrent Demo Companies for instant testing."""
    existing = conn.execute('SELECT COUNT(*) FROM users').fetchone()[0]
    if existing > 0:
        return

    now = int(time.time())
    # 1. Quickupp Internal Platform Users
    p_owner_id = str(uuid.uuid4())
    p_support_id = str(uuid.uuid4())
    conn.execute(
        'INSERT INTO users (id, email, password_hash, full_name, phone, designation, email_verified, platform_role_id, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)',
        (p_owner_id, 'platform@quickuppsoftech.com', hash_password('Platform@123'), 'Quickupp SaaS Owner', '+91 9975683395', 'Platform Owner', 'P01', now),
    )
    conn.execute(
        'INSERT INTO users (id, email, password_hash, full_name, phone, designation, email_verified, platform_role_id, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)',
        (p_support_id, 'support@quickuppsoftech.com', hash_password('Support@123'), 'Quickupp Support Engineer', '+91 9975683396', 'Onboarding Support', 'P03', now),
    )

    # 2. Demo Tenant A: Apex Care Multi-Speciality Hospital (Enterprise)
    t_a_id = str(uuid.uuid4())
    conn.execute(
        'INSERT INTO tenants (id, name, legal_name, slug, industry, website, country, timezone, currency, company_size, plan_id, status, trial_ends_at, onboarding_completed, onboarding_step, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 8, ?)',
        (t_a_id, 'Apex Care Hospital', 'Apex Care Hospitals Pvt Ltd', 'apex-care', 'Multi-speciality Hospital', 'https://apexcare.example', 'India', 'Asia/Kolkata', 'INR', '51-200', 'enterprise', 'active', now + 86400 * 30, now),
    )
    conn.execute('INSERT INTO subscriptions (id, tenant_id, plan_id, status, billing_cycle, renewal_at) VALUES (?, ?, ?, ?, ?, ?)',
                 (str(uuid.uuid4()), t_a_id, 'enterprise', 'active', 'annual', now + 86400 * 365))
    provision_tenant_modules(conn, t_a_id, 'enterprise')

    b_pune = str(uuid.uuid4())
    b_mum = str(uuid.uuid4())
    d_cardio = str(uuid.uuid4())
    conn.execute('INSERT INTO departments (id, tenant_id, kind, name, code) VALUES (?, ?, ?, ?, ?)', (b_pune, t_a_id, 'branch', 'Pune Hinjewadi Branch', 'PNQ'))
    conn.execute('INSERT INTO departments (id, tenant_id, kind, name, code) VALUES (?, ?, ?, ?, ?)', (b_mum, t_a_id, 'branch', 'Mumbai Andheri Branch', 'BOM'))
    conn.execute('INSERT INTO departments (id, tenant_id, parent_id, kind, name, code) VALUES (?, ?, ?, ?, ?, ?)', (d_cardio, t_a_id, b_pune, 'department', 'Cardiology & OPD', 'CARDIO'))

    # Users inside Apex Care
    u_a_owner = str(uuid.uuid4())
    u_a_sales = str(uuid.uuid4())
    u_a_branch = str(uuid.uuid4())
    u_a_hr = str(uuid.uuid4())
    u_a_client = str(uuid.uuid4())
    for uid, em, pw, fn, des in [
        (u_a_owner, 'owner@apexcare.example', 'Apex@123', 'Dr. Arvind Kulkarni', 'Medical Director'),
        (u_a_sales, 'counsellor@apexcare.example', 'Apex@123', 'Priya Sharma', 'Admission Counsellor'),
        (u_a_branch, 'punehead@apexcare.example', 'Apex@123', 'Rohan Deshmukh', 'Pune Branch Head'),
        (u_a_hr, 'hr@apexcare.example', 'Apex@123', 'Sneha Joshi', 'HR Executive'),
        (u_a_client, 'portalclient@apexcare.example', 'Apex@123', 'Meera Nair (Client Portal)', 'Corporate Partner'),
    ]:
        conn.execute('INSERT INTO users (id, email, password_hash, full_name, phone, designation, email_verified, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)',
                     (uid, em, hash_password(pw), fn, '+91 9822000001', des, now))

    m_owner = str(uuid.uuid4())
    m_sales = str(uuid.uuid4())
    m_branch = str(uuid.uuid4())
    m_hr = str(uuid.uuid4())
    m_client = str(uuid.uuid4())
    for mid, uid, owner_flag in [(m_owner, u_a_owner, 1), (m_sales, u_a_sales, 0), (m_branch, u_a_branch, 0), (m_hr, u_a_hr, 0), (m_client, u_a_client, 0)]:
        conn.execute('INSERT INTO tenant_memberships (id, tenant_id, user_id, status, is_owner, joined_at) VALUES (?, ?, ?, ?, ?, ?)',
                     (mid, t_a_id, uid, 'active', owner_flag, now))

    conn.execute('INSERT INTO membership_roles (membership_id, role_id) VALUES (?, ?)', (m_owner, 'T01'))
    conn.execute('INSERT INTO membership_roles (membership_id, role_id, branch_id, department_id) VALUES (?, ?, ?, ?)', (m_sales, 'T13', b_pune, d_cardio))
    conn.execute('INSERT INTO membership_roles (membership_id, role_id, branch_id) VALUES (?, ?, ?)', (m_branch, 'T24', b_pune))
    conn.execute('INSERT INTO membership_roles (membership_id, role_id) VALUES (?, ?)', (m_hr, 'T08'))
    conn.execute('INSERT INTO membership_roles (membership_id, role_id) VALUES (?, ?)', (m_client, 'T27'))

    # Demo Leads in Apex Care (Pune & Mumbai, assigned & unassigned)
    demo_leads = [
        (str(uuid.uuid4()), t_a_id, b_pune, d_cardio, m_sales, 'APX-101', 'Rakesh Patil', '+91 9811111001', 'rakesh.p@example.com', 'Google Ads', 'cardio-pune-search', 'Qualified', 35000, 'OPD Cardiac checkup request', 0, now - 7200),
        (str(uuid.uuid4()), t_a_id, b_pune, d_cardio, m_owner, 'APX-102', 'Ananya Verma', '+91 9811111002', 'ananya.v@example.com', 'Website', 'organic-seo', 'Appointment Scheduled', 45000, 'Senior specialist consult', 0, now - 3600),
        (str(uuid.uuid4()), t_a_id, b_mum, None, m_owner, 'APX-103', 'Vikram Sethi', '+91 9811111003', 'vikram.s@example.com', 'Meta Ads', 'mumbai-ortho', 'New', 55000, 'Knee replacement enquiry (Mumbai branch)', 0, now - 1800),
    ]
    conn.executemany(
        'INSERT INTO leads (id, tenant_id, branch_id, department_id, owner_membership_id, lead_ref, full_name, phone, email, source, utm_campaign, stage, estimated_value, notes, is_archived, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        demo_leads,
    )

    # Payroll / HR / Finance / Support / Portal records in Apex Care
    conn.execute(
        'INSERT INTO business_records (id, tenant_id, module_code, branch_id, owner_membership_id, title, status, amount, sensitive_json, data_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        (str(uuid.uuid4()), t_a_id, 'M09', b_pune, m_owner, 'Dr. Arvind Kulkarni — Payroll Sheet', 'Processed', 185000,
         json.dumps({'salary_net': 'INR 1,85,000', 'bank_account': 'HDFC-XXXX-4412', 'pan_id': 'ABCDE1234F'}),
         json.dumps({'pay_month': 'November 2026', 'department': 'Medical Leadership'}), now),
    )
    conn.execute(
        'INSERT INTO business_records (id, tenant_id, module_code, branch_id, owner_membership_id, created_by_membership_id, title, status, amount, data_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        (str(uuid.uuid4()), t_a_id, 'M10', b_pune, m_owner, m_branch, 'Google Ads Monthly Ad Spend Invoice', 'Pending Approval', 75000,
         json.dumps({'category': 'Marketing Spend', 'vendor': 'Google India'}), now),
    )
    conn.execute(
        'INSERT INTO business_records (id, tenant_id, module_code, branch_id, owner_membership_id, portal_email, title, status, amount, data_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        (str(uuid.uuid4()), t_a_id, 'M24', b_pune, m_client, 'portalclient@apexcare.example', 'Corporate Annual Health Screening Milestone #1', 'In Progress', 120000,
         json.dumps({'milestone': 'Phase 1 Diagnostics Onboarding', 'owner': 'Apex Pune'}), now),
    )
    conn.execute(
        'INSERT INTO business_records (id, tenant_id, module_code, branch_id, owner_membership_id, portal_email, title, status, amount, data_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        (str(uuid.uuid4()), t_a_id, 'M15', b_pune, m_client, 'portalclient@apexcare.example', 'Request Updated GST Tax Invoice Copy', 'Open', 0,
         json.dumps({'priority': 'Normal', 'channel': 'Client Portal'}), now - 1400),
    )

    extra_apex_records = [
        ('M03', b_pune, m_owner, 'Dr. Vikram Gokhale — Referral Partner', 'VIP Account', 240000, {'organization': 'Sahyadri Ortho Care', 'city': 'Pune / +91 9822011223'}, now - 86400 * 3),
        ('M03', b_pune, m_sales, 'Sunita Deshpande — Corporate HR Contact', 'Active', 180000, {'organization': 'Infosys Hinjewadi Wellness', 'city': 'Pune / +91 9823044556'}, now - 36000),
        ('M03', b_mum, m_owner, 'Rajeshwari Iyer — Diagnostics Supply Lead', 'Partner', 115000, {'organization': 'ThyroLab West Logistics', 'city': 'Mumbai / +91 9821077889'}, now - 86400 * 5),
        ('M04', b_pune, m_sales, 'Annual Executive Health Checkup Package (250 Staff)', 'Proposal Sent', 425000, {'account': 'TechPark IT Solutions', 'close_date': '2026-12-22'}, now - 86400 * 2),
        ('M04', b_mum, m_owner, 'Multi-Speciality Cashless Insurance Tie-up', 'Negotiation', 950000, {'account': 'MedAssist TPA Network', 'close_date': '2026-12-30'}, now - 14400),
        ('M04', b_pune, m_owner, 'Maternity & NICU Wellness Corporate Retainer', 'Discovery', 310000, {'account': 'Wakad IT Campus Clinic', 'close_date': '2027-01-12'}, now - 86400 * 4),
        ('M04', b_pune, m_branch, 'Campus Eye Screening Annual Contract', 'Closed Won', 215000, {'account': 'Symbiosis Education Trust', 'close_date': '2026-12-03'}, now - 86400 * 7),
        ('M05', b_pune, m_sales, 'Follow-up Call: Rakesh Patil Cardiology Slot', 'Connected', 0, {'type': 'Outbound Call', 'duration': '6m 18s — OPD Confirmed'}, now - 10800),
        ('M05', b_pune, m_branch, 'WhatsApp Reminder: Post-Op Knee Physio Schedule', 'Scheduled', 0, {'type': 'WhatsApp Follow-up', 'duration': '2m 05s — Slot Locked'}, now - 2700),
        ('M05', b_pune, m_sales, 'Callback Check: Ananya Verma Senior Consult Docs', 'Callback Requested', 0, {'type': 'Inbound Call', 'duration': '4m 10s — Reports Pending'}, now - 86400),
        ('M06', b_pune, m_owner, 'Google Search — Pune Cardiac & Bypass Enquiries', 'Active', 120000, {'channel': 'Google Ads', 'speciality': 'Cardiology • CPL ₹380'}, now - 86400 * 4),
        ('M06', b_mum, m_owner, 'Meta Reel Campaign — Joint Replacement Awareness', 'Paused', 65000, {'channel': 'Meta Ads', 'speciality': 'Orthopaedics • CPL ₹490'}, now - 54000),
        ('M06', b_pune, m_branch, 'Local Maps & SEO — Hinjewadi Dental & Root Canal', 'Active', 45000, {'channel': 'SEO / Local', 'speciality': 'Dental • Organic +42%'}, now - 86400 * 6),
        ('M07', b_pune, m_owner, 'Doctor Reel: 5 Early Signs of Cardiac Strain', 'Published', 0, {'platform': 'Instagram & YouTube', 'format': '60s Doctor Reel — 14.2k views'}, now - 86400),
        ('M07', b_pune, m_branch, 'Carousel: What to Expect During Dental Implants', 'Scheduled', 0, {'platform': 'Instagram', 'format': 'Educational Carousel — Dec 12 6PM'}, now - 9000),
        ('M07', b_mum, m_owner, 'LinkedIn Thought Leadership: NABH Digital Transparency', 'In Review', 0, {'platform': 'LinkedIn', 'format': 'Executive Article — Medical Director'}, now - 86400 * 2),
        ('M08', b_pune, m_hr, 'Priya Sharma — Admission Counsellor', 'Active Staff', 42000, {'department': 'Patient Coordination', 'shift': 'Day Shift (9AM-6PM)'}, now - 86400 * 5),
        ('M08', b_pune, m_hr, 'Dr. Rohan Mehta — Consultant Cardiologist', 'On Leave', 195000, {'department': 'Cardiology & OPD', 'shift': 'Leave Dec 11'}, now - 43200),
        ('M08', b_mum, m_hr, 'Neha Deshmukh — Diagnostic Lab Supervisor', 'Day Shift', 68000, {'department': 'Pathology Wing', 'shift': 'Morning 7AM-4PM'}, now - 86400 * 3),
        ('M10', b_pune, m_branch, 'Meta Ads Ortho Awareness Sprint Invoice #M91', 'Pending Approval', 42000, {'category': 'Marketing Spend', 'vendor': 'Meta Platforms Ireland'}, now - 86400 * 2),
        ('M11', b_pune, m_owner, 'New Pune OPD Booking Microsite & Funnel Launch', 'In Progress', 85000, {'owner': 'Web & Funnel Squad (78%)', 'deadline': '2026-12-20'}, now - 86400 * 2),
        ('M11', b_mum, m_owner, 'WhatsApp Bot Triage & CRM Sync Rollout', 'Review', 54000, {'owner': 'Automation Engineering (92%)', 'deadline': '2026-12-15'}, now - 86400 * 4),
        ('M12', b_pune, m_owner, 'Fix Google Tag Manager Conversion Pixel on Book-Call Form', 'QA Testing', 0, {'priority': 'High', 'sprint': 'Sprint-14 • Web Telemetry'}, now - 7200),
        ('M12', b_pune, m_owner, 'Enforce M09 Bank Account Masking on Export Endpoint', 'Done', 0, {'priority': 'Critical', 'sprint': 'Sprint-14 • Security'}, now - 86400 * 3),
        ('M13', b_pune, m_branch, 'Philips ECG 12-Lead Digital Monitor (OPD Suite 2)', 'Operational', 145000, {'asset_tag': 'AST-PNQ-019', 'warranty': 'Warranty Jun 2028'}, now - 86400 * 6),
        ('M13', b_mum, m_owner, 'GE Ultrasound Portable Probe Unit #3', 'Maintenance Due', 380000, {'asset_tag': 'AST-BOM-008', 'warranty': 'Calibration Due Dec 18'}, now - 86400 * 2),
        ('M14', b_pune, m_owner, 'Invoice #INV-2026-118 — Retainer Growth Plan', 'Paid', 65000, {'doc_type': 'Tax Invoice', 'party': 'Apex Care Pune • Due Dec 05'}, now - 86400 * 3),
        ('M14', b_mum, m_owner, 'PO #PO-2026-044 — Annual Lab Reagent Supply', 'Sent', 128000, {'doc_type': 'Purchase Order', 'party': 'MedSupply India • Due Dec 24'}, now - 86400),
        ('M15', b_pune, m_branch, 'CRM Lead Auto-Assignment Delay on After-Hours Forms', 'In Progress', 0, {'priority': 'High', 'channel': 'Internal Ops Desk'}, now - 36000),
        ('M16', b_pune, m_owner, 'NABH Patient Consent & Ad Disclaimer SOP v2.1', 'Verified', 0, {'category': 'Compliance SOP', 'version': 'v2.1 • Review Jun 2027'}, now - 86400 * 7),
        ('M16', b_mum, m_owner, 'Doctor Digital Profile & Trademark Authorization Pack', 'Pending Review', 0, {'category': 'Legal / NDA', 'version': 'v1.4 • Signed'}, now - 86400 * 2),
        ('M17', b_pune, m_owner, 'Auto-Assign Pune Cardio Google Ads Leads to T13 Queue', 'Enabled', 0, {'trigger': 'M02 Lead Created', 'action': 'Round-Robin Pune Cardio'}, now - 86400 * 4),
        ('M17', b_pune, m_owner, 'Notify Branch Head When Lead Unattended > 30 Mins', 'Enabled', 0, {'trigger': 'SLA Timer 30m', 'action': 'Alert T24 Branch Head'}, now - 86400 * 2),
        ('M18', b_pune, m_owner, 'Weekly Branch Lead-to-OPD Conversion Attribution Report', 'Ready', 0, {'cadence': 'Every Monday 9:00 AM', 'scope': 'All Branches ROI'}, now - 18000),
        ('M18', b_mum, m_owner, 'Monthly Paid vs Organic Cost-Per-Enquiry Benchmark', 'Scheduled', 0, {'cadence': '1st of Month', 'scope': 'Google + Meta Ads'}, now - 86400 * 3),
        ('M19', b_pune, m_sales, 'WhatsApp Appointment Confirmation ({{patient_name}})', 'Approved', 0, {'channel': 'WhatsApp Business', 'template_id': 'WA_OPD_CONFIRM_01'}, now - 86400 * 2),
        ('M19', b_pune, m_owner, 'Post-Consultation Feedback Request ({{clinic_branch}})', 'Approved', 0, {'channel': 'SMS + Email', 'template_id': 'DLT_FDBK_204'}, now - 86400 * 5),
        ('M24', b_pune, m_client, 'Phase 2 Cardiac Preventive Camp Dashboard Share', 'Awaiting Sign-off', 95000, {'portal_email': 'portalclient@apexcare.example', 'milestone': 'Phase 2 Camp Tracking'}, now - 43200),
    ]
    for mod_c, br_id, own_id, tit, st_val, amt, d_obj, ts in extra_apex_records:
        conn.execute(
            'INSERT INTO business_records (id, tenant_id, module_code, branch_id, owner_membership_id, created_by_membership_id, title, status, amount, data_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            (str(uuid.uuid4()), t_a_id, mod_c, br_id, own_id, own_id, tit, st_val, amt, json.dumps(d_obj), ts),
        )

    # 3. Demo Tenant B: SmileBright Dental Group (Growth Plan — NO M08 HRMS / M09 Payroll licensed!)
    t_b_id = str(uuid.uuid4())
    conn.execute(
        'INSERT INTO tenants (id, name, legal_name, slug, industry, website, country, timezone, currency, company_size, plan_id, status, trial_ends_at, onboarding_completed, onboarding_step, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 8, ?)',
        (t_b_id, 'SmileBright Dental', 'SmileBright Oral Healthcare LLP', 'smilebright', 'Dental Clinic', 'https://smilebright.example', 'India', 'Asia/Kolkata', 'INR', '11-50', 'growth', 'active', now + 86400 * 30, now),
    )
    conn.execute('INSERT INTO subscriptions (id, tenant_id, plan_id, status, billing_cycle, renewal_at) VALUES (?, ?, ?, ?, ?, ?)',
                 (str(uuid.uuid4()), t_b_id, 'growth', 'active', 'monthly', now + 86400 * 30))
    provision_tenant_modules(conn, t_b_id, 'growth')

    b_sb = str(uuid.uuid4())
    conn.execute('INSERT INTO departments (id, tenant_id, kind, name, code) VALUES (?, ?, ?, ?, ?)', (b_sb, t_b_id, 'branch', 'Bengaluru Indiranagar', 'BLR'))

    u_b_owner = str(uuid.uuid4())
    conn.execute('INSERT INTO users (id, email, password_hash, full_name, phone, designation, email_verified, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)',
                 (u_b_owner, 'admin@smilebright.example', hash_password('Smile@123'), 'Dr. Kavita Rao', '+91 9845000002', 'Founder & Implantologist', now))
    # Notice: Dr. Arvind (u_a_owner) ALSO has a secondary membership in SmileBright to demonstrate Tenant Switcher!
    m_b_owner = str(uuid.uuid4())
    m_b_arvind = str(uuid.uuid4())
    conn.execute('INSERT INTO tenant_memberships (id, tenant_id, user_id, status, is_owner, joined_at) VALUES (?, ?, ?, ?, 1, ?)',
                 (m_b_owner, t_b_id, u_b_owner, 'active', now))
    conn.execute('INSERT INTO tenant_memberships (id, tenant_id, user_id, status, is_owner, joined_at) VALUES (?, ?, ?, ?, 0, ?)',
                 (m_b_arvind, t_b_id, u_a_owner, 'active', now))
    conn.execute('INSERT INTO membership_roles (membership_id, role_id) VALUES (?, ?)', (m_b_owner, 'T01'))
    conn.execute('INSERT INTO membership_roles (membership_id, role_id) VALUES (?, ?)', (m_b_arvind, 'T03'))

    conn.execute(
        'INSERT INTO leads (id, tenant_id, branch_id, owner_membership_id, lead_ref, full_name, phone, email, source, utm_campaign, stage, estimated_value, notes, is_archived, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)',
        (str(uuid.uuid4()), t_b_id, b_sb, m_b_owner, 'SBD-201', 'Karthik Menon', '+91 9900002001', 'karthik@example.com', 'Google Ads', 'implants-blr', 'New', 28000, 'Dental implant inquiry', now - 900),
    )
    log_audit(conn, None, p_owner_id, 'platform.seeded', 'system', 'demo', {'tenants': ['apex-care', 'smilebright']})
    conn.commit()


def create_session(conn, user_id: str, tenant_id=None, mfa_verified: int = 1, device='Web Browser', ttl_sec=86400 * 7) -> str:
    raw = secrets.token_urlsafe(32)
    now = int(time.time())
    conn.execute(
        'INSERT INTO sessions (id, user_id, tenant_id, session_hash, mfa_verified, device_metadata, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        (str(uuid.uuid4()), user_id, tenant_id, sha256_hex(raw), mfa_verified, device, now + ttl_sec),
    )
    return raw


def get_membership_context(conn, user_id: str, tenant_id: str):
    if not tenant_id:
        return None
    mem = conn.execute(
        """
        SELECT tm.*, t.name AS tenant_name, t.slug AS tenant_slug, t.plan_id, t.status AS tenant_status,
               t.onboarding_completed, t.onboarding_step, t.currency, t.timezone
        FROM tenant_memberships tm
        JOIN tenants t ON t.id = tm.tenant_id
        WHERE tm.user_id = ? AND tm.tenant_id = ? AND tm.status = 'active'
        """,
        (user_id, tenant_id),
    ).fetchone()
    if not mem:
        return None

    role_rows = conn.execute(
        """
        SELECT mr.role_id, mr.branch_id, mr.department_id, r.name AS role_name, r.default_scope, r.authority_rank
        FROM membership_roles mr
        JOIN roles r ON r.id = mr.role_id
        WHERE mr.membership_id = ?
        """,
        (mem['id'],),
    ).fetchall()

    role_ids = [r['role_id'] for r in role_rows]
    branch_ids = [r['branch_id'] for r in role_rows if r['branch_id']]
    dept_ids = [r['department_id'] for r in role_rows if r['department_id']]
    max_rank = max([r['authority_rank'] for r in role_rows], default=0)
    scopes = [r['default_scope'] for r in role_rows]

    # Pick broadest scope assigned across user's roles
    scope_order = ['portal', 'own', 'assigned', 'team', 'department', 'branch', 'all_tenant']
    effective_scope = 'own'
    best_idx = -1
    for s in scopes:
        if s in scope_order and scope_order.index(s) > best_idx:
            best_idx = scope_order.index(s)
            effective_scope = s

    # Collect permitted actions per licensed module
    licensed_rows = conn.execute('SELECT module_code FROM tenant_modules WHERE tenant_id = ? AND enabled = 1', (tenant_id,)).fetchall()
    licensed_modules = {r['module_code'] for r in licensed_rows}

    perms = {}
    sensitive_modules = set()
    if role_ids:
        placeholders = ','.join(['?'] * len(role_ids))
        perm_rows = conn.execute(
            f'SELECT module_code, action, sensitive_granted FROM role_permissions WHERE role_id IN ({placeholders})',
            tuple(role_ids),
        ).fetchall()
        for pr in perm_rows:
            mc = pr['module_code']
            if mc in licensed_modules:
                perms.setdefault(mc, set()).add(pr['action'])
                if pr['sensitive_granted']:
                    sensitive_modules.add(mc)

    return {
        'membership': dict(mem),
        'roles': [dict(r) for r in role_rows],
        'role_ids': role_ids,
        'role_names': [r['role_name'] for r in role_rows],
        'branch_ids': branch_ids,
        'department_ids': dept_ids,
        'authority_rank': max_rank,
        'effective_scope': effective_scope,
        'licensed_modules': sorted(licensed_modules),
        'permissions': {k: sorted(v) for k, v in perms.items()},
        'sensitive_modules': sorted(sensitive_modules),
    }


def check_module_action(ctx, module_code: str, action: str):
    """Returns (allowed: bool, reason: str)."""
    if not ctx:
        return False, 'No active tenant membership'
    if module_code not in ctx['licensed_modules']:
        return False, f'Module {module_code} is not licensed by your active subscription plan'
    mod_actions = ctx['permissions'].get(module_code, [])
    if action not in mod_actions:
        return False, f'Permission denied: role lacks {module_code}:{action}'
    return True, 'OK'

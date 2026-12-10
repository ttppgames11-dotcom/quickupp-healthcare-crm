-- ============================================================================
-- Quickupp Softech Multi-Tenant CRM Platform — PostgreSQL Production DDL + RLS
-- Mirrors Sections 10, 11, 12 of Multi-Tenant CRM Blueprint
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Core SaaS Tenants
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
  status TEXT NOT NULL DEFAULT 'pending_verification', -- pending_verification, trial, active, suspended, closed
  trial_ends_at TIMESTAMPTZ,
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  onboarding_step INT NOT NULL DEFAULT 1,
  branding_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Global User Identities (1 user can belong to multiple tenants)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT,
  designation TEXT,
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  mfa_secret TEXT,
  platform_role_id TEXT, -- nullable; P01..P07 for Quickupp internal staff
  failed_login_attempts INT NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tenant Memberships
CREATE TABLE tenant_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'active', -- invited, active, deactivated
  is_owner BOOLEAN NOT NULL DEFAULT FALSE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, user_id)
);

-- 4. Departments / Branches / Teams
CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES departments(id) ON DELETE SET NULL,
  kind TEXT NOT NULL DEFAULT 'branch', -- branch, department, team
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  manager_membership_id UUID REFERENCES tenant_memberships(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'active',
  UNIQUE (tenant_id, kind, code)
);

-- 5. Roles & Granular Permissions
CREATE TABLE roles (
  id TEXT PRIMARY KEY, -- P01..P07, T01..T28, or UUID for custom tenant role T29+
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE, -- NULL = global template
  name TEXT NOT NULL,
  description TEXT,
  default_scope TEXT NOT NULL DEFAULT 'own', -- own, assigned, team, department, branch, all_tenant, portal
  authority_rank INT NOT NULL DEFAULT 10, -- prevents assigning roles exceeding grantor authority
  is_system_role BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE permissions (
  id TEXT PRIMARY KEY, -- e.g. M02:view, M02:export, M09:view_sensitive
  module_code TEXT NOT NULL,
  action TEXT NOT NULL,
  field_key TEXT
);

CREATE TABLE role_permissions (
  role_id TEXT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id TEXT NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  scope_override TEXT,
  constraints_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE membership_roles (
  membership_id UUID NOT NULL REFERENCES tenant_memberships(id) ON DELETE CASCADE,
  role_id TEXT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES departments(id) ON DELETE SET NULL,
  department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
  PRIMARY KEY (membership_id, role_id)
);

-- 6. Subscriptions & Licensed Modules
CREATE TABLE tenant_modules (
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  module_code TEXT NOT NULL, -- M01..M24
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  configuration_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  PRIMARY KEY (tenant_id, module_code)
);

CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'trialing',
  billing_cycle TEXT NOT NULL DEFAULT 'monthly',
  trial_ends_at TIMESTAMPTZ,
  renewal_at TIMESTAMPTZ
);

-- 7. Sessions, Invitations, Audit & Support Grants
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  session_hash TEXT NOT NULL UNIQUE,
  device_metadata TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ
);

CREATE TABLE invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  role_id TEXT NOT NULL REFERENCES roles(id),
  branch_id UUID REFERENCES departments(id),
  department_id UUID REFERENCES departments(id),
  expires_at TIMESTAMPTZ NOT NULL,
  accepted_at TIMESTAMPTZ
);

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE SET NULL, -- NULL allowed for platform events
  actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  object_type TEXT NOT NULL,
  object_id TEXT,
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE support_access_grants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  support_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  approved_by_user_id UUID REFERENCES users(id),
  reason_code TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- pending, approved, revoked, expired
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Business Records (Tenant-Isolated via tenant_id + RLS)
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES departments(id),
  department_id UUID REFERENCES departments(id),
  owner_membership_id UUID REFERENCES tenant_memberships(id),
  lead_ref TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  source TEXT NOT NULL DEFAULT 'Website',
  utm_campaign TEXT,
  stage TEXT NOT NULL DEFAULT 'New',
  estimated_value NUMERIC(12,2) DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, lead_ref)
);

-- PostgreSQL Row-Level Security (Defense-in-Depth)
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_departments ON departments
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

CREATE POLICY tenant_isolation_leads ON leads
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

"""
Quickupp Softech — Unified Static Website + Multi-Tenant SaaS CRM Server
Runs cleanly on port 8765 using Python stdlib http.server + ThreadingHTTPServer.
"""
import csv
import functools
import io
import json
import mimetypes
import os
import re
import secrets
import sys
import time
import urllib.parse
import uuid
from http import cookies
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT_DIR, 'server'))
import crm_core  # noqa: E402


class CRMHTTPHandler(SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def log_message(self, format, *args):
        sys.stderr.write('%s - [%s] %s\n' % (self.address_string(), self.log_date_time_string(), format % args))

    def send_cors_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-API-Key, X-Support-Tenant-Id')

    def send_json(self, status_code: int, payload: dict, extra_headers=None):
        body = json.dumps(payload).encode('utf-8')
        self.send_response(status_code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.send_cors_headers()
        if extra_headers:
            for k, v in extra_headers:
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def send_csv(self, filename: str, rows: list, fieldnames: list):
        buf = io.StringIO()
        writer = csv.DictWriter(buf, fieldnames=fieldnames)
        writer.writeheader()
        for r in rows:
            writer.writerow({k: r.get(k, '') for k in fieldnames})
        body = buf.getvalue().encode('utf-8')
        self.send_response(200)
        self.send_header('Content-Type', 'text/csv; charset=utf-8')
        self.send_header('Content-Disposition', f'attachment; filename="{filename}"')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.send_cors_headers()
        self.end_headers()
        self.wfile.write(body)

    def read_json_body(self):
        length = int(self.headers.get('Content-Length') or 0)
        if length <= 0:
            return {}
        raw = self.rfile.read(min(length, 2 * 1024 * 1024))
        try:
            return json.loads(raw.decode('utf-8'))
        except Exception:
            return None

    def get_session_token(self):
        auth = self.headers.get('Authorization', '')
        if auth.startswith('Bearer '):
            return auth[7:].strip()
        raw_cookie = self.headers.get('Cookie', '')
        if raw_cookie:
            c = cookies.SimpleCookie()
            try:
                c.load(raw_cookie)
                if 'quickupp_crm_session' in c:
                    return c['quickupp_crm_session'].value
            except Exception:
                pass
        return None

    def resolve_auth(self, conn):
        """Returns (session_row, user_row, tenant_ctx, api_key_row) or (None, None, None, None)."""
        api_key_raw = self.headers.get('X-API-Key', '').strip()
        now = int(time.time())
        if api_key_raw:
            ak = conn.execute(
                'SELECT * FROM api_keys WHERE key_hash = ? AND revoked_at IS NULL AND expires_at > ?',
                (crm_core.sha256_hex(api_key_raw), now),
            ).fetchone()
            if not ak:
                return None, None, None, None
            # API key acts scoped to tenant with configured scopes
            scopes = json.loads(ak['scopes_json'] or '[]')
            perms = {}
            for sc in scopes:
                if ':' in sc:
                    m, a = sc.split(':', 1)
                    perms.setdefault(m, []).append(a)
            licensed = [r['module_code'] for r in conn.execute('SELECT module_code FROM tenant_modules WHERE tenant_id = ? AND enabled = 1', (ak['tenant_id'],)).fetchall()]
            t = conn.execute('SELECT * FROM tenants WHERE id = ?', (ak['tenant_id'],)).fetchone()
            ctx = {
                'membership': {'id': None, 'tenant_id': ak['tenant_id'], 'tenant_name': t['name'], 'tenant_slug': t['slug'], 'plan_id': t['plan_id']},
                'roles': [{'role_id': 'API_KEY', 'role_name': f"API Key ({ak['name']})", 'default_scope': 'all_tenant'}],
                'role_ids': ['API_KEY'],
                'role_names': [ak['name']],
                'branch_ids': [],
                'department_ids': [],
                'authority_rank': 50,
                'effective_scope': 'all_tenant',
                'licensed_modules': licensed,
                'permissions': {k: sorted(v) for k, v in perms.items() if k in licensed},
                'sensitive_modules': [],
            }
            return None, {'id': None, 'email': f"apikey:{ak['key_prefix']}", 'full_name': ak['name'], 'platform_role_id': None}, ctx, dict(ak)

        tok = self.get_session_token()
        if not tok:
            return None, None, None, None
        sess = conn.execute(
            'SELECT * FROM sessions WHERE session_hash = ? AND revoked_at IS NULL AND expires_at > ?',
            (crm_core.sha256_hex(tok), now),
        ).fetchone()
        if not sess:
            return None, None, None, None
        user = conn.execute('SELECT * FROM users WHERE id = ?', (sess['user_id'],)).fetchone()
        if not user:
            return None, None, None, None
        ctx = crm_core.get_membership_context(conn, user['id'], sess['tenant_id']) if sess['tenant_id'] else None
        return dict(sess), dict(user), ctx, None

    def get_active_support_grant(self, conn, user, tenant_id):
        if not user or not user.get('platform_role_id') or not tenant_id:
            return None
        now = int(time.time())
        g = conn.execute(
            """
            SELECT * FROM support_access_grants
            WHERE support_user_id = ? AND tenant_id = ? AND status = 'approved' AND expires_at > ?
            ORDER BY created_at DESC LIMIT 1
            """,
            (user['id'], tenant_id, now),
        ).fetchone()
        return dict(g) if g else None

    def make_cookie_header(self, token: str, clear=False):
        if clear:
            return ('Set-Cookie', 'quickupp_crm_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0')
        return ('Set-Cookie', f'quickupp_crm_session={token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800')

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_cors_headers()
        self.send_header('Content-Length', '0')
        self.end_headers()

    # Clean React SPA + Root Assets serving (dist/ for React bundle, root assets/ for media)
    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path.startswith('/api/'):
            self.handle_api('GET', parsed)
            return

        dist_dir = os.path.join(ROOT_DIR, 'dist')
        if os.path.isdir(dist_dir):
            rel = urllib.parse.unquote(parsed.path.lstrip('/'))
            dist_candidate = os.path.normpath(os.path.join(dist_dir, rel))
            root_candidate = os.path.normpath(os.path.join(ROOT_DIR, rel))

            if rel and dist_candidate.startswith(dist_dir) and os.path.isfile(dist_candidate):
                self.path = '/dist/' + rel
                super().do_GET()
                return
            if rel.startswith('assets/') and root_candidate.startswith(ROOT_DIR) and os.path.isfile(root_candidate):
                super().do_GET()
                return
            if rel.endswith('.docx') and root_candidate.startswith(ROOT_DIR) and os.path.isfile(root_candidate):
                super().do_GET()
                return
            # Fall back to Vite built React entry dist/index.html for all routes
            self.path = '/dist/index.html'
            super().do_GET()
            return

        super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path.startswith('/api/'):
            self.handle_api('POST', parsed)
            return
        self.send_json(404, {'error': 'Not Found'})

    def do_PATCH(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path.startswith('/api/'):
            self.handle_api('PATCH', parsed)
            return
        self.send_json(404, {'error': 'Not Found'})

    def do_DELETE(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path.startswith('/api/'):
            self.handle_api('DELETE', parsed)
            return
        self.send_json(404, {'error': 'Not Found'})

    def handle_api(self, method: str, parsed):
        path = parsed.path
        qs = urllib.parse.parse_qs(parsed.query)
        conn = crm_core.get_conn()
        try:
            # --- 1. Public Catalog & Website Lead Capture ---
            if method == 'GET' and path == '/api/crm/catalog':
                return self.send_json(200, {
                    'plans': list(crm_core.PLANS.values()),
                    'modules': [{'code': m[0], 'name': m[1], 'group': m[2], 'features': m[3]} for m in crm_core.MODULES],
                    'platform_roles': [{'id': r[0], 'name': r[1], 'rank': r[2], 'desc': r[3]} for r in crm_core.PLATFORM_ROLES],
                    'tenant_roles': [{'id': r[0], 'name': r[1], 'scope': r[2], 'rank': r[3]} for r in crm_core.TENANT_ROLE_TEMPLATES],
                })

            if method == 'POST' and path == '/api/public/enquiry':
                return self.api_public_enquiry(conn)

            # --- 2. Registration / Verification / Auth / Password Reset ---
            if method == 'POST' and path == '/api/auth/signup':
                return self.api_signup(conn)
            if method == 'POST' and path == '/api/auth/verify-email':
                return self.api_verify_email(conn)
            if method == 'POST' and path == '/api/auth/login':
                return self.api_login(conn)
            if method == 'POST' and path == '/api/auth/forgot-password':
                return self.api_forgot_password(conn)
            if method == 'POST' and path == '/api/auth/reset-password':
                return self.api_reset_password(conn)
            if method == 'POST' and path == '/api/auth/accept-invite':
                return self.api_accept_invite(conn)

            # Authenticate remaining routes
            sess, user, ctx, api_key = self.resolve_auth(conn)
            if not user:
                return self.send_json(401, {'error': 'Authentication required'})

            if method == 'POST' and path == '/api/auth/logout':
                if sess:
                    conn.execute('UPDATE sessions SET revoked_at = ? WHERE id = ?', (int(time.time()), sess['id']))
                    conn.commit()
                return self.send_json(200, {'ok': True}, [self.make_cookie_header('', clear=True)])

            if method == 'POST' and path == '/api/auth/logout-all':
                conn.execute('UPDATE sessions SET revoked_at = ? WHERE user_id = ?', (int(time.time()), user['id']))
                crm_core.log_audit(conn, ctx['membership']['tenant_id'] if ctx else None, user['id'], 'auth.logout_all', 'user', user['id'])
                conn.commit()
                return self.send_json(200, {'ok': True}, [self.make_cookie_header('', clear=True)])

            if method == 'GET' and path == '/api/auth/me':
                return self.api_me(conn, sess, user, ctx)

            if method == 'POST' and path == '/api/auth/switch-tenant':
                return self.api_switch_tenant(conn, sess, user)

            if method == 'POST' and path == '/api/auth/mfa/toggle':
                body = self.read_json_body() or {}
                enabled = 1 if body.get('enabled') else 0
                conn.execute('UPDATE users SET mfa_enabled = ? WHERE id = ?', (enabled, user['id']))
                crm_core.log_audit(conn, ctx['membership']['tenant_id'] if ctx else None, user['id'], 'auth.mfa_updated', 'user', user['id'], {'enabled': bool(enabled)})
                conn.commit()
                return self.send_json(200, {'ok': True, 'mfa_enabled': bool(enabled)})

            # --- 3. Platform Control Plane (/api/platform/*) ---
            if path.startswith('/api/platform/'):
                return self.api_platform(conn, method, path, user)

            # Support impersonation context check (if support agent calls tenant routes via header X-Support-Tenant-Id)
            support_tenant_id = self.headers.get('X-Support-Tenant-Id', '').strip()
            if support_tenant_id and user.get('platform_role_id'):
                grant = self.get_active_support_grant(conn, user, support_tenant_id)
                if not grant:
                    crm_core.log_audit(conn, support_tenant_id, user['id'], 'support.access_denied', 'tenant', support_tenant_id)
                    conn.commit()
                    return self.send_json(403, {'error': 'Support access requires an active, customer-approved time-limited grant'})
                # Build scoped temporary support read/troubleshoot context
                t = conn.execute('SELECT * FROM tenants WHERE id = ?', (support_tenant_id,)).fetchone()
                licensed = [r['module_code'] for r in conn.execute('SELECT module_code FROM tenant_modules WHERE tenant_id = ? AND enabled = 1', (support_tenant_id,)).fetchall()]
                ctx = {
                    'membership': {'id': None, 'tenant_id': t['id'], 'tenant_name': t['name'], 'tenant_slug': t['slug'], 'plan_id': t['plan_id']},
                    'roles': [{'role_id': user['platform_role_id'], 'role_name': f"Audited Support ({grant['reason_code']})", 'default_scope': 'all_tenant'}],
                    'role_ids': [user['platform_role_id']],
                    'role_names': [f"Audited Support ({grant['reason_code']})"],
                    'branch_ids': [],
                    'department_ids': [],
                    'authority_rank': 60,
                    'effective_scope': 'all_tenant',
                    'licensed_modules': licensed,
                    'permissions': {mc: ['view', 'configure'] for mc in licensed if mc != 'M09'},
                    'sensitive_modules': [],
                    'support_grant_id': grant['id'],
                }
                crm_core.log_audit(conn, support_tenant_id, user['id'], 'support.audited_action', 'api', path, {'grant_id': grant['id'], 'reason': grant['reason_code']})
                conn.commit()

            if not ctx:
                return self.send_json(403, {'error': 'Active company workspace membership required'})

            # Suspend/closed tenant enforcement
            t_status = ctx['membership'].get('tenant_status', 'active')
            if t_status in ('suspended', 'closed') and path not in ('/api/tenant/upgrade-plan',):
                return self.send_json(403, {'error': f'Tenant workspace is currently {t_status}. Contact platform admin or restore subscription.'})

            # --- 4. Tenant Onboarding, Administration, Invites, Roles, Billing, API Keys ---
            if path.startswith('/api/tenant/'):
                return self.api_tenant(conn, method, path, user, ctx)

            # --- 5. Operational Modules (M01..M24) ---
            if path.startswith('/api/modules/'):
                return self.api_modules(conn, method, path, qs, user, ctx)

            return self.send_json(404, {'error': 'Unknown API endpoint'})
        finally:
            conn.close()

    # ------------------------------------------------------------------------
    # Auth & Signup Implementations
    # ------------------------------------------------------------------------
    def api_signup(self, conn):
        body = self.read_json_body()
        if not body:
            return self.send_json(400, {'error': 'Invalid JSON payload'})

        company_name = (body.get('company_name') or '').strip()
        legal_name = (body.get('legal_name') or company_name).strip()
        slug = re.sub(r'[^a-z0-9-]', '-', (body.get('slug') or '').strip().lower()).strip('-')
        industry = (body.get('industry') or 'Multi-speciality Hospital').strip()
        full_name = (body.get('full_name') or '').strip()
        email = (body.get('email') or '').strip().lower()
        phone = (body.get('phone') or '').strip()
        designation = (body.get('designation') or 'Director').strip()
        password = body.get('password') or ''
        confirm_password = body.get('confirm_password') or password
        plan_id = (body.get('plan_id') or 'starter').strip().lower()
        billing_cycle = (body.get('billing_cycle') or 'monthly').strip().lower()

        if len(company_name) < 2 or len(full_name) < 2 or '@' not in email or len(slug) < 3:
            return self.send_json(400, {'error': 'Company name, workspace slug (min 3 chars), full name, and valid email are required'})
        if slug in crm_core.RESERVED_SLUGS:
            return self.send_json(400, {'error': f'Workspace slug "{slug}" is reserved. Please choose another URL slug.'})
        if len(password) < 8 or password != confirm_password:
            return self.send_json(400, {'error': 'Password must be at least 8 characters and match confirmation'})
        if not (body.get('terms_accepted') and body.get('privacy_accepted')):
            return self.send_json(400, {'error': 'You must acknowledge the Terms & Conditions and Privacy Policy to register'})
        if plan_id not in crm_core.PLANS:
            plan_id = 'starter'

        if conn.execute('SELECT id FROM tenants WHERE slug = ?', (slug,)).fetchone():
            return self.send_json(409, {'error': 'Workspace slug is already taken'})
        if conn.execute('SELECT id FROM users WHERE email = ?', (email,)).fetchone():
            return self.send_json(409, {'error': 'An account with this work email already exists. Please sign in to create or join another tenant.'})

        now = int(time.time())
        tenant_id = str(uuid.uuid4())
        user_id = str(uuid.uuid4())
        mem_id = str(uuid.uuid4())
        branch_id = str(uuid.uuid4())
        verify_token = secrets.token_urlsafe(24)

        conn.execute(
            """
            INSERT INTO tenants (id, name, legal_name, slug, industry, website, country, timezone, currency, company_size, plan_id, status, trial_ends_at, onboarding_completed, onboarding_step, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_verification', ?, 0, 1, ?)
            """,
            (
                tenant_id, company_name, legal_name, slug, industry,
                (body.get('website') or '').strip(),
                (body.get('country') or 'India').strip(),
                (body.get('timezone') or 'Asia/Kolkata').strip(),
                (body.get('currency') or 'INR').strip(),
                (body.get('company_size') or '11-50').strip(),
                plan_id, now + 86400 * 14, now,
            ),
        )
        conn.execute(
            'INSERT INTO subscriptions (id, tenant_id, plan_id, status, billing_cycle, trial_ends_at) VALUES (?, ?, ?, ?, ?, ?)',
            (str(uuid.uuid4()), tenant_id, plan_id, 'trialing', billing_cycle, now + 86400 * 14),
        )
        crm_core.provision_tenant_modules(conn, tenant_id, plan_id)

        conn.execute(
            """
            INSERT INTO users (id, email, password_hash, full_name, phone, designation, email_verified, verification_token_hash, verification_expires_at, mfa_enabled, created_at)
            VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)
            """,
            (user_id, email, crm_core.hash_password(password), full_name, phone, designation,
             crm_core.sha256_hex(verify_token), now + 86400, 1 if body.get('mfa_enabled') else 0, now),
        )
        conn.execute(
            'INSERT INTO tenant_memberships (id, tenant_id, user_id, status, is_owner, joined_at) VALUES (?, ?, ?, ?, 1, ?)',
            (mem_id, tenant_id, user_id, 'active', now),
        )
        conn.execute(
            'INSERT INTO membership_roles (membership_id, role_id) VALUES (?, ?)',
            (mem_id, 'T01'),
        )
        conn.execute(
            'INSERT INTO departments (id, tenant_id, kind, name, code) VALUES (?, ?, ?, ?, ?)',
            (branch_id, tenant_id, 'branch', f'{company_name} — Main Branch', 'HQ'),
        )

        crm_core.log_audit(conn, tenant_id, user_id, 'tenant.registered', 'tenant', tenant_id, {
            'plan_id': plan_id, 'billing_cycle': billing_cycle, 'marketing_opt_in': bool(body.get('marketing_opt_in'))
        })
        conn.commit()
        return self.send_json(201, {
            'ok': True,
            'tenant_id': tenant_id,
            'slug': slug,
            'status': 'pending_verification',
            'verification_token_preview': verify_token,
            'message': 'Workspace created! Verify your email to activate your 14-day trial workspace.',
        })

    def api_verify_email(self, conn):
        body = self.read_json_body() or {}
        tok = (body.get('token') or '').strip()
        if not tok:
            return self.send_json(400, {'error': 'Verification token required'})
        now = int(time.time())
        u = conn.execute(
            'SELECT * FROM users WHERE verification_token_hash = ? AND verification_expires_at > ?',
            (crm_core.sha256_hex(tok), now),
        ).fetchone()
        if not u:
            return self.send_json(400, {'error': 'Invalid or expired verification token'})

        conn.execute('UPDATE users SET email_verified = 1, verification_token_hash = NULL, verification_expires_at = NULL WHERE id = ?', (u['id'],))
        # Activate pending tenants owned by user
        mems = conn.execute('SELECT tenant_id FROM tenant_memberships WHERE user_id = ? AND is_owner = 1', (u['id'],)).fetchall()
        first_tid = mems[0]['tenant_id'] if mems else None
        for m in mems:
            conn.execute("UPDATE tenants SET status = 'trial' WHERE id = ? AND status = 'pending_verification'", (m['tenant_id'],))
            crm_core.log_audit(conn, m['tenant_id'], u['id'], 'tenant.verified_activated', 'tenant', m['tenant_id'])

        raw_sess = crm_core.create_session(conn, u['id'], first_tid, 1, self.headers.get('User-Agent', 'Web')[:80])
        conn.commit()
        return self.send_json(200, {'ok': True, 'token': raw_sess, 'tenant_id': first_tid}, [self.make_cookie_header(raw_sess)])

    def api_login(self, conn):
        body = self.read_json_body() or {}
        email = (body.get('email') or '').strip().lower()
        password = body.get('password') or ''
        workspace_slug = (body.get('workspace') or '').strip().lower()
        mfa_otp = (body.get('mfa_otp') or '').strip()

        u = conn.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone()
        if not u:
            return self.send_json(401, {'error': 'Invalid email or password'})

        now = int(time.time())
        if u['locked_until'] and u['locked_until'] > now:
            return self.send_json(423, {'error': 'Account temporarily locked due to repeated failed attempts. Try again later.'})

        if not crm_core.verify_password(password, u['password_hash']):
            attempts = (u['failed_attempts'] or 0) + 1
            lock = now + 300 if attempts >= 5 else None
            conn.execute('UPDATE users SET failed_attempts = ?, locked_until = ? WHERE id = ?', (attempts, lock, u['id']))
            crm_core.log_audit(conn, None, u['id'], 'auth.login_failed', 'user', u['id'], {'attempts': attempts})
            conn.commit()
            return self.send_json(401, {'error': 'Invalid email or password'})

        if not u['email_verified']:
            return self.send_json(403, {'error': 'Please verify your email address before signing in'})

        # Optional 2FA/MFA challenge check
        if u['mfa_enabled']:
            if not mfa_otp:
                otp = f'{secrets.randbelow(900000) + 100000}'
                conn.execute('UPDATE users SET mfa_code = ? WHERE id = ?', (otp, u['id']))
                conn.commit()
                return self.send_json(200, {'mfa_required': True, 'mfa_demo_code': otp, 'message': 'Enter 6-digit MFA code to finish sign-in.'})
            if mfa_otp != u['mfa_code']:
                return self.send_json(401, {'error': 'Invalid 6-digit MFA code'})
            conn.execute('UPDATE users SET mfa_code = NULL WHERE id = ?', (u['id'],))

        conn.execute('UPDATE users SET failed_attempts = 0, locked_until = NULL WHERE id = ?', (u['id'],))

        # Resolve tenant memberships
        mems = conn.execute(
            """
            SELECT tm.tenant_id, t.slug, t.name, t.status AS tenant_status
            FROM tenant_memberships tm
            JOIN tenants t ON t.id = tm.tenant_id
            WHERE tm.user_id = ? AND tm.status = 'active'
            ORDER BY tm.is_owner DESC, tm.joined_at ASC
            """,
            (u['id'],),
        ).fetchall()

        chosen_tid = None
        if workspace_slug:
            match = [m for m in mems if m['slug'] == workspace_slug]
            if not match:
                return self.send_json(403, {'error': f'You do not have an active membership in workspace "{workspace_slug}"'})
            chosen_tid = match[0]['tenant_id']
        elif mems:
            chosen_tid = mems[0]['tenant_id']

        raw_sess = crm_core.create_session(conn, u['id'], chosen_tid, 1, self.headers.get('User-Agent', 'Web')[:80])
        login_ctx = crm_core.get_membership_context(conn, u['id'], chosen_tid) if chosen_tid else None
        portal_only = bool(login_ctx and login_ctx.get('effective_scope') == 'portal')
        crm_core.log_audit(conn, chosen_tid, u['id'], 'auth.login_success', 'user', u['id'], {'workspace': workspace_slug or 'default'})
        conn.commit()
        return self.send_json(200, {
            'ok': True,
            'token': raw_sess,
            'platform_role_id': u['platform_role_id'],
            'tenant_id': chosen_tid,
            'portal_only': portal_only,
            'memberships': [dict(m) for m in mems],
        }, [self.make_cookie_header(raw_sess)])

    def api_forgot_password(self, conn):
        body = self.read_json_body() or {}
        email = (body.get('email') or '').strip().lower()
        u = conn.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone()
        if not u:
            return self.send_json(200, {'ok': True, 'message': 'If the email is registered, a reset token has been generated.'})
        tok = secrets.token_urlsafe(24)
        conn.execute('UPDATE users SET reset_token_hash = ?, reset_expires_at = ? WHERE id = ?',
                     (crm_core.sha256_hex(tok), int(time.time()) + 1800, u['id']))
        crm_core.log_audit(conn, None, u['id'], 'auth.password_reset_requested', 'user', u['id'])
        conn.commit()
        return self.send_json(200, {'ok': True, 'reset_token_preview': tok, 'message': 'Password reset token generated (single-use, expires in 30 min).'})

    def api_reset_password(self, conn):
        body = self.read_json_body() or {}
        tok = (body.get('token') or '').strip()
        new_pw = body.get('new_password') or ''
        if not tok or len(new_pw) < 8:
            return self.send_json(400, {'error': 'Valid token and password (min 8 chars) required'})
        now = int(time.time())
        u = conn.execute('SELECT * FROM users WHERE reset_token_hash = ? AND reset_expires_at > ?',
                         (crm_core.sha256_hex(tok), now)).fetchone()
        if not u:
            return self.send_json(400, {'error': 'Invalid or expired reset token'})
        conn.execute('UPDATE users SET password_hash = ?, reset_token_hash = NULL, reset_expires_at = NULL WHERE id = ?',
                     (crm_core.hash_password(new_pw), u['id']))
        conn.execute('UPDATE sessions SET revoked_at = ? WHERE user_id = ?', (now, u['id']))
        crm_core.log_audit(conn, None, u['id'], 'auth.password_reset_completed', 'user', u['id'])
        conn.commit()
        return self.send_json(200, {'ok': True, 'message': 'Password updated and previous sessions invalidated.'})

    def api_accept_invite(self, conn):
        body = self.read_json_body() or {}
        tok = (body.get('token') or '').strip()
        full_name = (body.get('full_name') or '').strip()
        password = body.get('password') or ''
        if not tok:
            return self.send_json(400, {'error': 'Invitation token required'})
        now = int(time.time())
        inv = conn.execute(
            'SELECT * FROM invitations WHERE token_hash = ? AND accepted_at IS NULL AND expires_at > ?',
            (crm_core.sha256_hex(tok), now),
        ).fetchone()
        if not inv:
            return self.send_json(400, {'error': 'Invalid, already used, or expired invitation token'})

        u = conn.execute('SELECT * FROM users WHERE email = ?', (inv['email'],)).fetchone()
        if not u:
            if len(full_name) < 2 or len(password) < 8:
                return self.send_json(400, {'error': 'New user must provide full_name and password (min 8 chars)'})
            uid = str(uuid.uuid4())
            conn.execute(
                'INSERT INTO users (id, email, password_hash, full_name, email_verified, created_at) VALUES (?, ?, ?, ?, 1, ?)',
                (uid, inv['email'], crm_core.hash_password(password), full_name, now),
            )
        else:
            uid = u['id']

        mem = conn.execute('SELECT * FROM tenant_memberships WHERE tenant_id = ? AND user_id = ?', (inv['tenant_id'], uid)).fetchone()
        if not mem:
            mid = str(uuid.uuid4())
            conn.execute('INSERT INTO tenant_memberships (id, tenant_id, user_id, status, is_owner, joined_at) VALUES (?, ?, ?, ?, 0, ?)',
                         (mid, inv['tenant_id'], uid, 'active', now))
        else:
            mid = mem['id']
            conn.execute("UPDATE tenant_memberships SET status = 'active' WHERE id = ?", (mid,))

        conn.execute(
            'INSERT OR REPLACE INTO membership_roles (membership_id, role_id, branch_id, department_id) VALUES (?, ?, ?, ?)',
            (mid, inv['role_id'], inv['branch_id'], inv['department_id']),
        )
        conn.execute('UPDATE invitations SET accepted_at = ? WHERE id = ?', (now, inv['id']))
        crm_core.log_audit(conn, inv['tenant_id'], uid, 'membership.invite_accepted', 'invitation', inv['id'], {'role_id': inv['role_id']})

        raw_sess = crm_core.create_session(conn, uid, inv['tenant_id'], 1, self.headers.get('User-Agent', 'Web')[:80])
        conn.commit()
        return self.send_json(200, {'ok': True, 'token': raw_sess, 'tenant_id': inv['tenant_id']}, [self.make_cookie_header(raw_sess)])

    def api_me(self, conn, sess, user, ctx):
        mems = conn.execute(
            """
            SELECT tm.id AS membership_id, tm.tenant_id, tm.status, tm.is_owner,
                   t.name AS tenant_name, t.slug AS tenant_slug, t.plan_id, t.status AS tenant_status
            FROM tenant_memberships tm
            JOIN tenants t ON t.id = tm.tenant_id
            WHERE tm.user_id = ? AND tm.status = 'active'
            """,
            (user['id'],),
        ).fetchall()
        sess_count = conn.execute('SELECT COUNT(*) FROM sessions WHERE user_id = ? AND revoked_at IS NULL AND expires_at > ?',
                                  (user['id'], int(time.time()))).fetchone()[0]
        return self.send_json(200, {
            'user': {
                'id': user['id'],
                'email': user['email'],
                'full_name': user['full_name'],
                'designation': user.get('designation'),
                'mfa_enabled': bool(user.get('mfa_enabled')),
                'platform_role_id': user.get('platform_role_id'),
                'active_sessions': sess_count,
            },
            'memberships': [dict(m) for m in mems],
            'active_context': ctx,
            'plans': crm_core.PLANS,
        })

    def api_switch_tenant(self, conn, sess, user):
        if not sess:
            return self.send_json(400, {'error': 'Session required'})
        body = self.read_json_body() or {}
        target_tid = (body.get('tenant_id') or '').strip()
        mem = conn.execute("SELECT id FROM tenant_memberships WHERE user_id = ? AND tenant_id = ? AND status = 'active'",
                           (user['id'], target_tid)).fetchone()
        if not mem:
            return self.send_json(403, {'error': 'You do not have an active membership in that workspace'})
        conn.execute('UPDATE sessions SET tenant_id = ? WHERE id = ?', (target_tid, sess['id']))
        crm_core.log_audit(conn, target_tid, user['id'], 'auth.tenant_switched', 'tenant', target_tid)
        conn.commit()
        new_ctx = crm_core.get_membership_context(conn, user['id'], target_tid)
        return self.send_json(200, {'ok': True, 'active_context': new_ctx})

    # ------------------------------------------------------------------------
    # Platform Control Plane (P01..P07)
    # ------------------------------------------------------------------------
    def api_platform(self, conn, method, path, user):
        p_role = user.get('platform_role_id')
        if not p_role:
            return self.send_json(403, {'error': 'Platform internal role required (P01-P07)'})

        if method == 'GET' and path == '/api/platform/overview':
            tenants = conn.execute(
                """
                SELECT t.id, t.name, t.slug, t.industry, t.plan_id, t.status, t.created_at,
                       (SELECT COUNT(*) FROM tenant_memberships tm WHERE tm.tenant_id = t.id AND tm.status = 'active') AS seats_used,
                       (SELECT COUNT(*) FROM leads l WHERE l.tenant_id = t.id AND l.is_archived = 0) AS lead_count
                FROM tenants t ORDER BY t.created_at DESC
                """
            ).fetchall()
            t_list = [dict(t) for t in tenants]
            mrr = sum(crm_core.PLANS.get(t['plan_id'], {}).get('price_inr', 0) for t in t_list if t['status'] == 'active')
            grants = conn.execute(
                """
                SELECT g.*, t.name AS tenant_name, t.slug AS tenant_slug
                FROM support_access_grants g
                JOIN tenants t ON t.id = g.tenant_id
                ORDER BY g.created_at DESC LIMIT 25
                """
            ).fetchall()
            audits = conn.execute('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 30').fetchall()
            return self.send_json(200, {
                'platform_role': p_role,
                'summary': {'total_tenants': len(t_list), 'active_mrr_inr': mrr},
                'tenants': t_list,
                'support_grants': [dict(g) for g in grants],
                'recent_audits': [dict(a) for a in audits] if p_role in ('P01', 'P02', 'P06') else [],
            })

        if method == 'POST' and path.startswith('/api/platform/tenants/') and path.endswith('/status'):
            if p_role not in ('P01', 'P02'):
                return self.send_json(403, {'error': 'Only P01 Platform Owner or P02 Ops Admin can suspend/restore tenants'})
            tid = path.split('/')[4]
            body = self.read_json_body() or {}
            new_status = body.get('status')
            if new_status not in ('active', 'trial', 'suspended', 'closed'):
                return self.send_json(400, {'error': 'Invalid status'})
            conn.execute('UPDATE tenants SET status = ? WHERE id = ?', (new_status, tid))
            crm_core.log_audit(conn, tid, user['id'], 'platform.tenant_status_changed', 'tenant', tid, {'status': new_status})
            conn.commit()
            return self.send_json(200, {'ok': True, 'tenant_id': tid, 'status': new_status})

        if method == 'POST' and path == '/api/platform/support-grants':
            if p_role not in ('P01', 'P02', 'P03'):
                return self.send_json(403, {'error': 'Support role required'})
            body = self.read_json_body() or {}
            tid = (body.get('tenant_id') or '').strip()
            reason = (body.get('reason_code') or '').strip()
            mins = min(max(int(body.get('duration_minutes') or 60), 10), 480)
            if not tid or len(reason) < 3:
                return self.send_json(400, {'error': 'tenant_id and explicit reason_code required'})
            gid = str(uuid.uuid4())
            now = int(time.time())
            conn.execute(
                'INSERT INTO support_access_grants (id, tenant_id, support_user_id, reason_code, status, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
                (gid, tid, user['id'], reason, 'pending', now + mins * 60, now),
            )
            crm_core.log_audit(conn, tid, user['id'], 'support.grant_requested', 'support_grant', gid, {'reason': reason})
            conn.commit()
            return self.send_json(201, {'ok': True, 'grant_id': gid, 'status': 'pending'})

        return self.send_json(404, {'error': 'Unknown platform endpoint'})

    # ------------------------------------------------------------------------
    # Tenant Administration, Invites, Roles, Billing & Support Approvals
    # ------------------------------------------------------------------------
    def api_tenant(self, conn, method, path, user, ctx):
        tid = ctx['membership']['tenant_id']
        plan = crm_core.PLANS.get(ctx['membership']['plan_id'], crm_core.PLANS['starter'])

        if method == 'GET' and path == '/api/tenant/overview':
            branches = conn.execute('SELECT * FROM departments WHERE tenant_id = ? ORDER BY kind, name', (tid,)).fetchall()
            members = conn.execute(
                """
                SELECT tm.id AS membership_id, tm.status, tm.is_owner, tm.joined_at,
                       u.id AS user_id, u.full_name, u.email, u.designation,
                       GROUP_CONCAT(r.name, ', ') AS role_names,
                       MAX(mr.role_id) AS primary_role_id,
                       MAX(mr.branch_id) AS branch_id
                FROM tenant_memberships tm
                JOIN users u ON u.id = tm.user_id
                LEFT JOIN membership_roles mr ON mr.membership_id = tm.id
                LEFT JOIN roles r ON r.id = mr.role_id
                WHERE tm.tenant_id = ?
                GROUP BY tm.id
                ORDER BY tm.is_owner DESC, tm.joined_at ASC
                """,
                (tid,),
            ).fetchall()
            invites = conn.execute('SELECT id, email, role_id, branch_id, expires_at, accepted_at FROM invitations WHERE tenant_id = ? ORDER BY expires_at DESC LIMIT 20', (tid,)).fetchall()
            roles = conn.execute('SELECT * FROM roles WHERE (tenant_id IS NULL AND id LIKE "T%") OR tenant_id = ? ORDER BY authority_rank DESC, id', (tid,)).fetchall()
            grants = conn.execute(
                'SELECT g.*, u.full_name AS support_name, u.email AS support_email FROM support_access_grants g JOIN users u ON u.id = g.support_user_id WHERE g.tenant_id = ? ORDER BY g.created_at DESC',
                (tid,),
            ).fetchall()
            keys = conn.execute('SELECT id, name, key_prefix, scopes_json, expires_at, revoked_at, created_at FROM api_keys WHERE tenant_id = ? ORDER BY created_at DESC', (tid,)).fetchall()
            mod_rows = conn.execute('SELECT module_code, enabled, configuration_json FROM tenant_modules WHERE tenant_id = ?', (tid,)).fetchall()
            return self.send_json(200, {
                'plan': plan,
                'branches': [dict(b) for b in branches],
                'members': [dict(m) for m in members],
                'invitations': [dict(i) for i in invites],
                'roles': [dict(r) for r in roles],
                'support_grants': [dict(g) for g in grants],
                'api_keys': [dict(k) for k in keys],
                'tenant_modules': [dict(mr) for mr in mod_rows],
            })

        if method == 'POST' and path == '/api/tenant/onboarding':
            ok, reason = crm_core.check_module_action(ctx, 'M21', 'configure')
            if not ok:
                return self.send_json(403, {'error': reason})
            body = self.read_json_body() or {}
            step = min(max(int(body.get('step') or 8), 1), 8)
            completed = 1 if body.get('completed') or step >= 8 else 0
            conn.execute('UPDATE tenants SET onboarding_step = ?, onboarding_completed = ?, status = "active" WHERE id = ?', (step, completed, tid))
            crm_core.log_audit(conn, tid, user['id'], 'tenant.onboarding_updated', 'tenant', tid, {'step': step, 'completed': bool(completed)})
            conn.commit()
            return self.send_json(200, {'ok': True, 'step': step, 'completed': bool(completed)})

        if method == 'POST' and path == '/api/tenant/branches':
            ok, reason = crm_core.check_module_action(ctx, 'M21', 'configure')
            if not ok:
                return self.send_json(403, {'error': reason})
            body = self.read_json_body() or {}
            kind = body.get('kind', 'branch')
            if kind == 'branch':
                b_cnt = conn.execute("SELECT COUNT(*) FROM departments WHERE tenant_id = ? AND kind = 'branch'", (tid,)).fetchone()[0]
                if b_cnt >= plan['max_branches']:
                    return self.send_json(403, {'error': f"Plan limit reached: {plan['name']} allows up to {plan['max_branches']} branches."})
            name = (body.get('name') or '').strip()
            code = re.sub(r'[^A-Z0-9_-]', '', (body.get('code') or name[:4]).upper()) or 'DEPT'
            if len(name) < 2:
                return self.send_json(400, {'error': 'Branch/department name required'})
            bid = str(uuid.uuid4())
            conn.execute('INSERT INTO departments (id, tenant_id, parent_id, kind, name, code) VALUES (?, ?, ?, ?, ?, ?)',
                         (bid, tid, body.get('parent_id'), kind, name, f'{code}{secrets.randbelow(90)+10}'))
            crm_core.log_audit(conn, tid, user['id'], 'tenant.department_created', kind, bid, {'name': name})
            conn.commit()
            return self.send_json(201, {'ok': True, 'id': bid})

        if method == 'POST' and path == '/api/tenant/invitations':
            ok, reason = crm_core.check_module_action(ctx, 'M21', 'configure')
            if not ok:
                return self.send_json(403, {'error': reason})
            body = self.read_json_body() or {}
            email = (body.get('email') or '').strip().lower()
            role_id = (body.get('role_id') or 'T13').strip()
            branch_id = body.get('branch_id') or None
            dept_id = body.get('department_id') or None
            if '@' not in email:
                return self.send_json(400, {'error': 'Valid email required'})

            target_role = conn.execute('SELECT * FROM roles WHERE id = ? AND (tenant_id IS NULL OR tenant_id = ?)', (role_id, tid)).fetchone()
            if not target_role or not role_id.startswith('T'):
                return self.send_json(400, {'error': 'Invalid tenant role'})
            if target_role['authority_rank'] > ctx['authority_rank']:
                return self.send_json(403, {'error': 'Privilege escalation blocked: cannot invite or assign a role exceeding your own authority.'})

            seats_used = conn.execute("SELECT COUNT(*) FROM tenant_memberships WHERE tenant_id = ? AND status = 'active'", (tid,)).fetchone()[0]
            if seats_used >= plan['max_seats']:
                return self.send_json(403, {'error': f"Seat limit reached ({plan['max_seats']}). Upgrade subscription plan to invite more staff."})

            raw_tok = secrets.token_urlsafe(24)
            inv_id = str(uuid.uuid4())
            now = int(time.time())
            conn.execute(
                'INSERT INTO invitations (id, tenant_id, email, token_hash, role_id, branch_id, department_id, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                (inv_id, tid, email, crm_core.sha256_hex(raw_tok), role_id, branch_id, dept_id, now + 86400 * 7),
            )
            crm_core.log_audit(conn, tid, user['id'], 'tenant.invite_sent', 'invitation', inv_id, {'email': email, 'role_id': role_id})
            conn.commit()
            return self.send_json(201, {'ok': True, 'invite_id': inv_id, 'invite_token_preview': raw_tok})

        if method == 'POST' and path.startswith('/api/tenant/memberships/') and path.endswith('/role'):
            ok, reason = crm_core.check_module_action(ctx, 'M21', 'configure')
            if not ok:
                return self.send_json(403, {'error': reason})
            mid = path.split('/')[4]
            body = self.read_json_body() or {}
            role_id = (body.get('role_id') or '').strip()
            branch_id = body.get('branch_id') or None
            mem = conn.execute('SELECT * FROM tenant_memberships WHERE id = ? AND tenant_id = ?', (mid, tid)).fetchone()
            if not mem:
                return self.send_json(404, {'error': 'Membership not found in this tenant'})
            target_role = conn.execute('SELECT * FROM roles WHERE id = ? AND (tenant_id IS NULL OR tenant_id = ?)', (role_id, tid)).fetchone()
            if not target_role or not role_id.startswith('T'):
                return self.send_json(400, {'error': 'Invalid role'})
            if target_role['authority_rank'] > ctx['authority_rank']:
                return self.send_json(403, {'error': 'Privilege escalation blocked: cannot assign a role higher than your own authority'})
            conn.execute('DELETE FROM membership_roles WHERE membership_id = ?', (mid,))
            conn.execute('INSERT INTO membership_roles (membership_id, role_id, branch_id) VALUES (?, ?, ?)', (mid, role_id, branch_id))
            crm_core.log_audit(conn, tid, user['id'], 'tenant.role_changed', 'membership', mid, {'role_id': role_id, 'branch_id': branch_id})
            conn.commit()
            return self.send_json(200, {'ok': True})

        if method == 'POST' and path.startswith('/api/tenant/memberships/') and path.endswith('/deactivate'):
            ok, reason = crm_core.check_module_action(ctx, 'M21', 'configure')
            if not ok:
                return self.send_json(403, {'error': reason})
            mid = path.split('/')[4]
            mem = conn.execute('SELECT * FROM tenant_memberships WHERE id = ? AND tenant_id = ?', (mid, tid)).fetchone()
            if not mem:
                return self.send_json(404, {'error': 'Membership not found'})
            if mem['is_owner']:
                return self.send_json(400, {'error': 'Cannot deactivate primary tenant owner without ownership transfer'})
            now = int(time.time())
            conn.execute("UPDATE tenant_memberships SET status = 'deactivated' WHERE id = ?", (mid,))
            conn.execute('UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND tenant_id = ?', (now, mem['user_id'], tid))
            # Transfer leads to acting admin
            conn.execute('UPDATE leads SET owner_membership_id = ? WHERE tenant_id = ? AND owner_membership_id = ?',
                         (ctx['membership']['id'], tid, mid))
            crm_core.log_audit(conn, tid, user['id'], 'tenant.membership_deactivated', 'membership', mid, {'sessions_revoked': True})
            conn.commit()
            return self.send_json(200, {'ok': True, 'sessions_revoked': True})

        if method == 'POST' and path == '/api/tenant/roles/custom':
            ok, reason = crm_core.check_module_action(ctx, 'M21', 'configure')
            if not ok:
                return self.send_json(403, {'error': reason})
            if not plan['allow_custom_roles']:
                return self.send_json(403, {'error': f"Custom roles require Business or Enterprise plan (current: {plan['name']})."})
            body = self.read_json_body() or {}
            rname = (body.get('name') or '').strip()
            scope = body.get('default_scope', 'team')
            grants = body.get('grants') or {}
            if len(rname) < 2:
                return self.send_json(400, {'error': 'Role name required'})
            rid = f'T29_{secrets.token_hex(4)}'
            rank = min(ctx['authority_rank'] - 5, int(body.get('authority_rank') or 45))
            conn.execute('INSERT INTO roles (id, tenant_id, name, description, default_scope, authority_rank, is_system_role) VALUES (?, ?, ?, ?, ?, ?, 0)',
                         (rid, tid, rname, 'Custom tenant role', scope, max(10, rank)))
            for mod_code, gval in grants.items():
                for act in crm_core.expand_grant_actions(gval, mod_code):
                    conn.execute('INSERT OR IGNORE INTO role_permissions (role_id, module_code, action, sensitive_granted) VALUES (?, ?, ?, 0)',
                                 (rid, mod_code, act))
            crm_core.log_audit(conn, tid, user['id'], 'tenant.custom_role_created', 'role', rid, {'name': rname})
            conn.commit()
            return self.send_json(201, {'ok': True, 'role_id': rid})

        if method == 'POST' and path == '/api/tenant/roles/sensitive-grant':
            if 'T01' not in ctx['role_ids']:
                return self.send_json(403, {'error': 'Only Tenant Super Admin (T01) may toggle sensitive field grants'})
            body = self.read_json_body() or {}
            target_role = (body.get('role_id') or '').strip()
            granted = 1 if body.get('granted') else 0
            if granted:
                conn.execute('INSERT OR REPLACE INTO role_permissions (role_id, module_code, action, sensitive_granted) VALUES (?, "M09", "view_sensitive", 1)', (target_role,))
            else:
                conn.execute('DELETE FROM role_permissions WHERE role_id = ? AND module_code = "M09" AND action = "view_sensitive"', (target_role,))
            crm_core.log_audit(conn, tid, user['id'], 'tenant.sensitive_grant_updated', 'role', target_role, {'module': 'M09', 'granted': bool(granted)})
            conn.commit()
            return self.send_json(200, {'ok': True})

        if method == 'POST' and path == '/api/tenant/upgrade-plan':
            if 'T01' not in ctx['role_ids'] and 'M22' not in ctx['permissions']:
                return self.send_json(403, {'error': 'Subscription billing permission required'})
            body = self.read_json_body() or {}
            new_plan = (body.get('plan_id') or '').strip().lower()
            if new_plan not in crm_core.PLANS:
                return self.send_json(400, {'error': 'Invalid plan_id'})
            conn.execute('UPDATE tenants SET plan_id = ?, status = "active" WHERE id = ?', (new_plan, tid))
            conn.execute('UPDATE subscriptions SET plan_id = ?, status = "active" WHERE tenant_id = ?', (new_plan, tid))
            crm_core.provision_tenant_modules(conn, tid, new_plan)
            crm_core.log_audit(conn, tid, user['id'], 'billing.plan_upgraded', 'tenant', tid, {'plan_id': new_plan})
            conn.commit()
            return self.send_json(200, {'ok': True, 'plan_id': new_plan})

        if method == 'POST' and path.startswith('/api/tenant/support-grants/') and path.endswith('/decide'):
            if 'T01' not in ctx['role_ids'] and 'T02' not in ctx['role_ids']:
                return self.send_json(403, {'error': 'Admin permission required to approve platform support access'})
            gid = path.split('/')[4]
            body = self.read_json_body() or {}
            decision = body.get('decision')
            if decision not in ('approved', 'revoked'):
                return self.send_json(400, {'error': 'decision must be approved or revoked'})
            conn.execute('UPDATE support_access_grants SET status = ?, approved_by_user_id = ? WHERE id = ? AND tenant_id = ?',
                         (decision, user['id'], gid, tid))
            crm_core.log_audit(conn, tid, user['id'], f'support.grant_{decision}', 'support_grant', gid)
            conn.commit()
            return self.send_json(200, {'ok': True, 'status': decision})

        if method == 'POST' and path == '/api/tenant/api-keys':
            ok, reason = crm_core.check_module_action(ctx, 'M20', 'configure')
            if not ok:
                return self.send_json(403, {'error': reason})
            body = self.read_json_body() or {}
            kname = (body.get('name') or 'Webhook Client').strip()
            scopes = body.get('scopes') or ['M02:view', 'M02:create']
            ttl_days = int(body.get('ttl_days') or 90)
            raw_key = f'qk_live_{secrets.token_urlsafe(24)}'
            kid = str(uuid.uuid4())
            now = int(time.time())
            conn.execute(
                'INSERT INTO api_keys (id, tenant_id, name, key_prefix, key_hash, scopes_json, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                (kid, tid, kname, raw_key[:14], crm_core.sha256_hex(raw_key), json.dumps(scopes), now + ttl_days * 86400, now),
            )
            crm_core.log_audit(conn, tid, user['id'], 'api_key.created', 'api_key', kid, {'name': kname, 'scopes': scopes})
            conn.commit()
            return self.send_json(201, {'ok': True, 'id': kid, 'api_key_once': raw_key})

        if method == 'POST' and path.startswith('/api/tenant/api-keys/') and path.endswith('/revoke'):
            ok, reason = crm_core.check_module_action(ctx, 'M20', 'configure')
            if not ok:
                return self.send_json(403, {'error': reason})
            kid = path.split('/')[4]
            conn.execute('UPDATE api_keys SET revoked_at = ? WHERE id = ? AND tenant_id = ?', (int(time.time()), kid, tid))
            crm_core.log_audit(conn, tid, user['id'], 'api_key.revoked', 'api_key', kid)
            conn.commit()
            return self.send_json(200, {'ok': True})

        if method == 'GET' and path == '/api/tenant/audit-logs':
            ok, reason = crm_core.check_module_action(ctx, 'M23', 'view')
            if not ok:
                return self.send_json(403, {'error': reason})
            logs = conn.execute(
                """
                SELECT a.*, u.full_name AS actor_name, u.email AS actor_email
                FROM audit_logs a
                LEFT JOIN users u ON u.id = a.actor_user_id
                WHERE a.tenant_id = ?
                ORDER BY a.created_at DESC LIMIT 80
                """,
                (tid,),
            ).fetchall()
            return self.send_json(200, {'logs': [dict(l) for l in logs]})

        return self.send_json(404, {'error': 'Unknown tenant admin endpoint'})

    # ------------------------------------------------------------------------
    # Modules API (M01..M24) with Tenant, Branch, Own Scope & Field Masking
    # ------------------------------------------------------------------------
    def scope_clause_and_params(self, ctx, user, table_alias=''):
        pref = f'{table_alias}.' if table_alias else ''
        scope = ctx['effective_scope']
        if scope == 'all_tenant':
            return '1=1', ()
        if scope == 'branch':
            if not ctx['branch_ids']:
                return '1=0', ()
            ph = ','.join(['?'] * len(ctx['branch_ids']))
            return f'{pref}branch_id IN ({ph})', tuple(ctx['branch_ids'])
        if scope in ('department', 'team'):
            if ctx['department_ids']:
                ph = ','.join(['?'] * len(ctx['department_ids']))
                return f'{pref}department_id IN ({ph})', tuple(ctx['department_ids'])
            if ctx['branch_ids']:
                ph = ','.join(['?'] * len(ctx['branch_ids']))
                return f'{pref}branch_id IN ({ph})', tuple(ctx['branch_ids'])
            return f'{pref}owner_membership_id = ?', (ctx['membership']['id'],)
        if scope == 'portal':
            return f'({pref}owner_membership_id = ? OR {pref}portal_email = ?)', (ctx['membership']['id'], user['email'])
        # Default 'own' / 'assigned'
        return f'{pref}owner_membership_id = ?', (ctx['membership']['id'],)

    def api_modules(self, conn, method, path, qs, user, ctx):
        tid = ctx['membership']['tenant_id']

        # --- M01 Executive / Role-Tailored Dashboard ---
        if method == 'GET' and path == '/api/modules/M01/dashboard':
            ok, reason = crm_core.check_module_action(ctx, 'M01', 'view')
            if not ok:
                return self.send_json(403, {'error': reason})
            clause, sparams = self.scope_clause_and_params(ctx, user)
            lead_total = conn.execute(f'SELECT COUNT(*) FROM leads WHERE tenant_id = ? AND is_archived = 0 AND {clause}', (tid,) + sparams).fetchone()[0]
            stages = conn.execute(f'SELECT stage, COUNT(*) AS cnt FROM leads WHERE tenant_id = ? AND is_archived = 0 AND {clause} GROUP BY stage', (tid,) + sparams).fetchall()
            biz_counts = conn.execute('SELECT module_code, COUNT(*) AS cnt FROM business_records WHERE tenant_id = ? GROUP BY module_code', (tid,)).fetchall()
            new_leads_cnt = conn.execute(f"SELECT COUNT(*) FROM leads WHERE tenant_id = ? AND is_archived = 0 AND stage = 'New' AND {clause}", (tid,) + sparams).fetchone()[0]
            pending_exp_cnt = conn.execute("SELECT COUNT(*) FROM business_records WHERE tenant_id = ? AND module_code = 'M10' AND status = 'Pending Approval'", (tid,)).fetchone()[0]
            open_tkt_cnt = conn.execute("SELECT COUNT(*) FROM business_records WHERE tenant_id = ? AND module_code = 'M15' AND status IN ('Open', 'In Progress')", (tid,)).fetchone()[0]
            due_inv_cnt = conn.execute("SELECT COUNT(*) FROM business_records WHERE tenant_id = ? AND module_code = 'M14' AND status IN ('Sent', 'Overdue')", (tid,)).fetchone()[0]
            return self.send_json(200, {
                'scope': ctx['effective_scope'],
                'lead_total': lead_total,
                'stages': [dict(s) for s in stages],
                'module_counts': {r['module_code']: r['cnt'] for r in biz_counts},
                'alerts': {
                    'new_leads': new_leads_cnt,
                    'pending_approvals': pending_exp_cnt,
                    'open_tickets': open_tkt_cnt,
                    'due_invoices': due_inv_cnt,
                },
            })

        # --- M02 CRM / Leads (Import, Dedupe, Export, Scope Filtering, Assignment) ---
        if path == '/api/modules/M02/leads':
            if method == 'GET':
                ok, reason = crm_core.check_module_action(ctx, 'M02', 'view')
                if not ok:
                    return self.send_json(403, {'error': reason})
                clause, sparams = self.scope_clause_and_params(ctx, user, 'l')
                rows = conn.execute(
                    f"""
                    SELECT l.*, d.name AS branch_name, u.full_name AS owner_name
                    FROM leads l
                    LEFT JOIN departments d ON d.id = l.branch_id
                    LEFT JOIN tenant_memberships tm ON tm.id = l.owner_membership_id
                    LEFT JOIN users u ON u.id = tm.user_id
                    WHERE l.tenant_id = ? AND l.is_archived = 0 AND {clause}
                    ORDER BY l.created_at DESC
                    """,
                    (tid,) + sparams,
                ).fetchall()
                return self.send_json(200, {'leads': [dict(r) for r in rows], 'scope': ctx['effective_scope']})

            if method == 'POST':
                ok, reason = crm_core.check_module_action(ctx, 'M02', 'create')
                if not ok:
                    return self.send_json(403, {'error': reason})
                body = self.read_json_body() or {}
                fname = (body.get('full_name') or '').strip()
                phone = (body.get('phone') or '').strip()
                if len(fname) < 2 or len(phone) < 7:
                    return self.send_json(400, {'error': 'Full name and phone required'})
                # Deduplicate within tenant_id only
                dup = conn.execute('SELECT id, lead_ref FROM leads WHERE tenant_id = ? AND phone = ?', (tid, phone)).fetchone()
                if dup:
                    return self.send_json(409, {'error': f"Duplicate lead exists in workspace ({dup['lead_ref']})"})

                lid = str(uuid.uuid4())
                ref = f"LD-{secrets.randbelow(9000) + 1000}"
                branch_id = body.get('branch_id') or (ctx['branch_ids'][0] if ctx['branch_ids'] else None)
                owner_id = body.get('owner_membership_id') or ctx['membership']['id']
                conn.execute(
                    """
                    INSERT INTO leads (id, tenant_id, branch_id, department_id, owner_membership_id, lead_ref, full_name, phone, email, source, utm_campaign, stage, estimated_value, notes, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (lid, tid, branch_id, body.get('department_id'), owner_id, ref, fname, phone,
                     (body.get('email') or '').strip(), (body.get('source') or 'Manual').strip(),
                     (body.get('utm_campaign') or '').strip(), (body.get('stage') or 'New').strip(),
                     float(body.get('estimated_value') or 0), (body.get('notes') or '').strip(), int(time.time())),
                )
                crm_core.log_audit(conn, tid, user['id'], 'lead.created', 'lead', lid, {'ref': ref})
                conn.commit()
                return self.send_json(201, {'ok': True, 'id': lid, 'lead_ref': ref})

        if method == 'GET' and path == '/api/modules/M02/leads/export':
            ok, reason = crm_core.check_module_action(ctx, 'M02', 'export')
            if not ok:
                return self.send_json(403, {'error': reason})
            clause, sparams = self.scope_clause_and_params(ctx, user)
            rows = conn.execute(f'SELECT lead_ref, full_name, phone, email, source, stage, estimated_value FROM leads WHERE tenant_id = ? AND {clause}', (tid,) + sparams).fetchall()
            crm_core.log_audit(conn, tid, user['id'], 'lead.exported', 'lead', 'bulk', {'count': len(rows)})
            conn.commit()
            return self.send_csv(f"{ctx['membership']['tenant_slug']}-leads.csv", [dict(r) for r in rows], ['lead_ref', 'full_name', 'phone', 'email', 'source', 'stage', 'estimated_value'])

        if method == 'POST' and path == '/api/modules/M02/leads/import':
            ok, reason = crm_core.check_module_action(ctx, 'M02', 'create')
            if not ok:
                return self.send_json(403, {'error': reason})
            body = self.read_json_body() or {}
            items = body.get('rows') or []
            created, dupes = 0, 0
            now = int(time.time())
            branch_id = ctx['branch_ids'][0] if ctx['branch_ids'] else None
            for it in items[:200]:
                fn = (it.get('full_name') or '').strip()
                ph = (it.get('phone') or '').strip()
                if not fn or not ph:
                    continue
                if conn.execute('SELECT id FROM leads WHERE tenant_id = ? AND phone = ?', (tid, ph)).fetchone():
                    dupes += 1
                    continue
                conn.execute(
                    'INSERT INTO leads (id, tenant_id, branch_id, owner_membership_id, lead_ref, full_name, phone, source, stage, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                    (str(uuid.uuid4()), tid, branch_id, ctx['membership']['id'], f"IMP-{secrets.randbelow(9000)+1000}", fn, ph, it.get('source', 'CSV Import'), 'New', now),
                )
                created += 1
            crm_core.log_audit(conn, tid, user['id'], 'lead.imported', 'lead', 'csv', {'created': created, 'duplicates_skipped': dupes})
            conn.commit()
            return self.send_json(200, {'ok': True, 'created': created, 'duplicates_skipped': dupes})

        if path.startswith('/api/modules/M02/leads/'):
            lid = path.split('/')[5]
            clause, sparams = self.scope_clause_and_params(ctx, user)
            lead = conn.execute(f'SELECT * FROM leads WHERE id = ? AND tenant_id = ? AND {clause}', (lid, tid) + sparams).fetchone()
            if not lead:
                return self.send_json(404, {'error': 'Lead not found or access outside your tenant/branch/assigned scope'})
            if method == 'GET':
                return self.send_json(200, {'lead': dict(lead)})
            if method == 'PATCH':
                ok, reason = crm_core.check_module_action(ctx, 'M02', 'edit')
                if not ok:
                    return self.send_json(403, {'error': reason})
                body = self.read_json_body() or {}
                if body.get('owner_membership_id') and body['owner_membership_id'] != lead['owner_membership_id']:
                    ok_a, r_a = crm_core.check_module_action(ctx, 'M02', 'assign')
                    if not ok_a:
                        return self.send_json(403, {'error': r_a})
                new_phone = (body.get('phone') or lead['phone']).strip()
                if new_phone != lead['phone']:
                    dup = conn.execute('SELECT id FROM leads WHERE tenant_id = ? AND phone = ? AND id != ?', (tid, new_phone, lid)).fetchone()
                    if dup:
                        return self.send_json(409, {'error': 'Another lead in this workspace already uses that phone number'})
                conn.execute(
                    """
                    UPDATE leads
                    SET full_name = ?, phone = ?, email = ?, source = ?, utm_campaign = ?,
                        stage = ?, estimated_value = ?, branch_id = ?, owner_membership_id = ?, notes = ?
                    WHERE id = ? AND tenant_id = ?
                    """,
                    (
                        (body.get('full_name') or lead['full_name']).strip(),
                        new_phone,
                        (body.get('email') if body.get('email') is not None else lead['email'] or '').strip(),
                        (body.get('source') or lead['source']).strip(),
                        (body.get('utm_campaign') if body.get('utm_campaign') is not None else lead['utm_campaign'] or '').strip(),
                        body.get('stage', lead['stage']),
                        float(body['estimated_value']) if body.get('estimated_value') is not None else lead['estimated_value'],
                        body['branch_id'] if 'branch_id' in body else lead['branch_id'],
                        body.get('owner_membership_id', lead['owner_membership_id']),
                        body.get('notes', lead['notes']),
                        lid, tid,
                    ),
                )
                crm_core.log_audit(conn, tid, user['id'], 'lead.updated', 'lead', lid, {'stage': body.get('stage', lead['stage'])})
                conn.commit()
                return self.send_json(200, {'ok': True})
            if method == 'DELETE':
                ok, reason = crm_core.check_module_action(ctx, 'M02', 'archive')
                if not ok:
                    return self.send_json(403, {'error': reason})
                conn.execute('UPDATE leads SET is_archived = 1 WHERE id = ? AND tenant_id = ?', (lid, tid))
                crm_core.log_audit(conn, tid, user['id'], 'lead.archived', 'lead', lid, {'lead_ref': lead['lead_ref']})
                conn.commit()
                return self.send_json(200, {'ok': True})

        # --- Generic Handler for All Other Business Modules M03..M24 ---
        m_match = re.match(r'^/api/modules/(M\d{2})/records(?:/([a-f0-9-]+)(?:/approve)?)?$', path)
        if m_match:
            mod_code = m_match.group(1)
            rec_id = m_match.group(2)
            is_approve = path.endswith('/approve')

            if is_approve and method == 'POST':
                ok, reason = crm_core.check_module_action(ctx, mod_code, 'approve')
                if not ok:
                    return self.send_json(403, {'error': reason})
                rec = conn.execute('SELECT * FROM business_records WHERE id = ? AND tenant_id = ? AND module_code = ?', (rec_id, tid, mod_code)).fetchone()
                if not rec:
                    return self.send_json(404, {'error': 'Record not found in workspace'})
                # Maker-Checker control (Sections 9 & 16): No self-approval allowed!
                if rec['created_by_membership_id'] and rec['created_by_membership_id'] == ctx['membership']['id']:
                    return self.send_json(403, {'error': 'Maker-checker separation of duties: you cannot approve your own submitted expense/entry'})
                conn.execute("UPDATE business_records SET status = 'Approved' WHERE id = ? AND tenant_id = ?", (rec_id, tid))
                crm_core.log_audit(conn, tid, user['id'], f'{mod_code}.approved', mod_code, rec_id)
                conn.commit()
                return self.send_json(200, {'ok': True, 'status': 'Approved'})

            if method == 'GET' and not rec_id:
                ok, reason = crm_core.check_module_action(ctx, mod_code, 'view')
                if not ok:
                    return self.send_json(403, {'error': reason})
                if ctx['effective_scope'] == 'portal':
                    rows = conn.execute(
                        'SELECT * FROM business_records WHERE tenant_id = ? AND module_code = ? AND (owner_membership_id = ? OR portal_email = ?) ORDER BY created_at DESC',
                        (tid, mod_code, ctx['membership']['id'], user['email']),
                    ).fetchall()
                else:
                    clause, sparams = self.scope_clause_and_params(ctx, user)
                    rows = conn.execute(
                        f'SELECT * FROM business_records WHERE tenant_id = ? AND module_code = ? AND ({clause} OR owner_membership_id IS NULL) ORDER BY created_at DESC',
                        (tid, mod_code) + sparams,
                    ).fetchall()

                # Field-level masking for M09 Payroll sensitive fields!
                can_sensitive = mod_code in ctx['sensitive_modules']
                out = []
                for r in rows:
                    item = dict(r)
                    sens = json.loads(item.pop('sensitive_json', '{}') or '{}')
                    if sens:
                        item['sensitive_fields'] = sens if can_sensitive else {k: '***RESTRICTED (Requires Explicit Sensitive Grant)***' for k in sens}
                    item['data'] = json.loads(item.pop('data_json', '{}') or '{}')
                    out.append(item)
                return self.send_json(200, {'records': out, 'sensitive_unlocked': can_sensitive})

            if method == 'POST' and not rec_id:
                ok, reason = crm_core.check_module_action(ctx, mod_code, 'create')
                if not ok:
                    return self.send_json(403, {'error': reason})
                body = self.read_json_body() or {}
                title = (body.get('title') or '').strip()
                if len(title) < 2:
                    return self.send_json(400, {'error': 'Title required'})
                rid = str(uuid.uuid4())
                branch_id = body.get('branch_id') or (ctx['branch_ids'][0] if ctx['branch_ids'] else None)
                conn.execute(
                    """
                    INSERT INTO business_records (id, tenant_id, module_code, branch_id, department_id, owner_membership_id, created_by_membership_id, portal_email, title, status, amount, sensitive_json, data_json, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (rid, tid, mod_code, branch_id, body.get('department_id'), ctx['membership']['id'], ctx['membership']['id'],
                     body.get('portal_email'), title, body.get('status', 'Active'), float(body.get('amount') or 0),
                     json.dumps(body.get('sensitive_fields') or {}), json.dumps(body.get('data') or {}), int(time.time())),
                )
                crm_core.log_audit(conn, tid, user['id'], f'{mod_code}.created', mod_code, rid, {'title': title})
                conn.commit()
                return self.send_json(201, {'ok': True, 'id': rid})

            if method in ('PATCH', 'DELETE') and rec_id:
                req_act = 'edit' if method == 'PATCH' else 'archive'
                ok, reason = crm_core.check_module_action(ctx, mod_code, req_act)
                if not ok:
                    return self.send_json(403, {'error': reason})
                if ctx['effective_scope'] == 'portal':
                    rec = conn.execute(
                        'SELECT * FROM business_records WHERE id = ? AND tenant_id = ? AND module_code = ? AND (owner_membership_id = ? OR portal_email = ?)',
                        (rec_id, tid, mod_code, ctx['membership']['id'], user['email']),
                    ).fetchone()
                else:
                    clause, sparams = self.scope_clause_and_params(ctx, user)
                    rec = conn.execute(
                        f'SELECT * FROM business_records WHERE id = ? AND tenant_id = ? AND module_code = ? AND ({clause} OR owner_membership_id IS NULL)',
                        (rec_id, tid, mod_code) + sparams,
                    ).fetchone()
                if not rec:
                    return self.send_json(404, {'error': 'Record not found in your scope'})
                if method == 'DELETE':
                    conn.execute('DELETE FROM business_records WHERE id = ? AND tenant_id = ?', (rec_id, tid))
                    crm_core.log_audit(conn, tid, user['id'], f'{mod_code}.deleted', mod_code, rec_id, {'title': rec['title']})
                    conn.commit()
                    return self.send_json(200, {'ok': True})
                body = self.read_json_body() or {}
                new_status = body.get('status', rec['status'])
                new_title = (body.get('title') or rec['title']).strip()
                new_amount = float(body['amount']) if body.get('amount') is not None else rec['amount']
                new_portal = body.get('portal_email', rec['portal_email'])
                old_data = json.loads(rec['data_json'] or '{}')
                if isinstance(body.get('data'), dict):
                    old_data.update(body['data'])
                conn.execute(
                    'UPDATE business_records SET status = ?, title = ?, amount = ?, portal_email = ?, data_json = ? WHERE id = ? AND tenant_id = ?',
                    (new_status, new_title, new_amount, new_portal, json.dumps(old_data), rec_id, tid),
                )
                crm_core.log_audit(conn, tid, user['id'], f'{mod_code}.updated', mod_code, rec_id, {'status': new_status})
                conn.commit()
                return self.send_json(200, {'ok': True, 'status': new_status})

        return self.send_json(404, {'error': 'Module endpoint not found'})

    def api_public_enquiry(self, conn):
        """Captures public website growth audits & strategy call bookings straight into CRM M02."""
        body = self.read_json_body() or {}
        name = (body.get('full_name') or '').strip()
        phone = (body.get('phone') or '').strip()
        if len(name) < 2 or len(phone) < 7:
            return self.send_json(400, {'error': 'Valid full name and phone number are required'})

        target_slug = (body.get('workspace') or 'apex-care').strip().lower()
        t = conn.execute('SELECT id, slug FROM tenants WHERE slug = ? LIMIT 1', (target_slug,)).fetchone()
        if not t:
            t = conn.execute('SELECT id, slug FROM tenants ORDER BY created_at ASC LIMIT 1').fetchone()
        if not t:
            return self.send_json(404, {'error': 'No active target workspace configured'})

        tid = t['id']
        owner_row = conn.execute("SELECT id, user_id FROM tenant_memberships WHERE tenant_id = ? AND status = 'active' ORDER BY is_owner DESC LIMIT 1", (tid,)).fetchone()
        branch_row = conn.execute("SELECT id FROM departments WHERE tenant_id = ? AND kind = 'branch' LIMIT 1", (tid,)).fetchone()
        now = int(time.time())
        budget_txt = str(body.get('budget') or '')
        est_val = 150000 if '1,50,000' in budget_txt else 90000 if '75,000' in budget_txt else 55000 if '40,000' in budget_txt else 35000
        note_str = f"Clinic Type: {body.get('clinic_type', '-')} | City: {body.get('city', '-')} | Service: {body.get('service', '-')} | Budget: {budget_txt or '-'}"
        if body.get('preferred_slot'):
            note_str += f" | Requested Slot: {body['preferred_slot']}"

        existing = conn.execute('SELECT id, lead_ref, notes FROM leads WHERE tenant_id = ? AND phone = ?', (tid, phone)).fetchone()
        if existing:
            merged = f"{existing['notes'] or ''}\n[Repeat Website Submission] {note_str}".strip()
            conn.execute('UPDATE leads SET notes = ?, is_archived = 0 WHERE id = ?', (merged, existing['id']))
            crm_core.log_audit(conn, tid, owner_row['user_id'] if owner_row else None, 'lead.public_repeat_enquiry', 'lead', existing['id'], {'ref': existing['lead_ref']})
            conn.commit()
            return self.send_json(200, {'ok': True, 'lead_ref': existing['lead_ref'], 'updated': True})

        lid = str(uuid.uuid4())
        ref = f"WEB-{secrets.randbelow(9000) + 1000}"
        conn.execute(
            """
            INSERT INTO leads (id, tenant_id, branch_id, owner_membership_id, lead_ref, full_name, phone, email, source, utm_campaign, stage, estimated_value, notes, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', ?, ?, ?)
            """,
            (
                lid, tid, branch_row['id'] if branch_row else None,
                owner_row['id'] if owner_row else None, ref, name, phone,
                (body.get('email') or '').strip(), (body.get('source') or 'Website Growth Audit').strip(),
                (body.get('service') or 'website-enquiry').strip(), est_val, note_str, now,
            ),
        )
        crm_core.log_audit(conn, tid, owner_row['user_id'] if owner_row else None, 'lead.public_captured', 'lead', lid, {'ref': ref, 'source': body.get('source', 'Website')})
        conn.commit()
        return self.send_json(201, {'ok': True, 'id': lid, 'lead_ref': ref, 'workspace': t['slug']})


def run_server(port=8765):
    crm_core.init_db()
    handler = functools.partial(CRMHTTPHandler, directory=ROOT_DIR)
    server = ThreadingHTTPServer(('127.0.0.1', port), handler)
    print(f'Quickupp Unified Website + Multi-Tenant CRM Server listening on http://127.0.0.1:{port}/', flush=True)
    server.serve_forever()


if __name__ == '__main__':
    p = int(os.environ.get('PORT', '8765'))
    run_server(p)

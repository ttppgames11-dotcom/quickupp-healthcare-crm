// Auto-synced catalog data for static CDN hosting fallback (Netlify)
export const STATIC_CATALOG = {
  "plans": [
    {
      "id": "starter",
      "name": "Starter",
      "price_inr": 4999,
      "max_seats": 5,
      "max_branches": 1,
      "max_records": 2500,
      "allow_custom_roles": false,
      "allow_sso": false,
      "allow_api": false,
      "modules": [
        "M01",
        "M02",
        "M03",
        "M04",
        "M19",
        "M21",
        "M22",
        "M23"
      ],
      "summary": "Core CRM, contacts, basic pipeline, up to 5 seats, 1 branch, standard dashboards."
    },
    {
      "id": "growth",
      "name": "Growth",
      "price_inr": 11999,
      "max_seats": 20,
      "max_branches": 3,
      "max_records": 15000,
      "allow_custom_roles": false,
      "allow_sso": false,
      "allow_api": true,
      "modules": [
        "M01",
        "M02",
        "M03",
        "M04",
        "M05",
        "M06",
        "M07",
        "M18",
        "M19",
        "M20",
        "M21",
        "M22",
        "M23"
      ],
      "summary": "Starter + automation, telecalling integrations, campaigns, social media, analytics reports, API webhooks."
    },
    {
      "id": "business",
      "name": "Business",
      "price_inr": 24999,
      "max_seats": 75,
      "max_branches": 15,
      "max_records": 100000,
      "allow_custom_roles": true,
      "allow_sso": false,
      "allow_api": true,
      "modules": [
        "M01",
        "M02",
        "M03",
        "M04",
        "M05",
        "M06",
        "M07",
        "M08",
        "M09",
        "M10",
        "M11",
        "M12",
        "M13",
        "M14",
        "M15",
        "M16",
        "M17",
        "M18",
        "M19",
        "M20",
        "M21",
        "M22",
        "M23"
      ],
      "summary": "Growth + HRMS, payroll (restricted fields), projects, finance, inventory, custom roles & workflows."
    },
    {
      "id": "enterprise",
      "name": "Enterprise",
      "price_inr": 49999,
      "max_seats": 500,
      "max_branches": 100,
      "max_records": 1000000,
      "allow_custom_roles": true,
      "allow_sso": true,
      "allow_api": true,
      "modules": [
        "M01",
        "M02",
        "M03",
        "M04",
        "M05",
        "M06",
        "M07",
        "M08",
        "M09",
        "M10",
        "M11",
        "M12",
        "M13",
        "M14",
        "M15",
        "M16",
        "M17",
        "M18",
        "M19",
        "M20",
        "M21",
        "M22",
        "M23",
        "M24"
      ],
      "summary": "All 24 modules + SAML/OIDC SSO, Client/Vendor Portals (M24), advanced audit & custom retention."
    }
  ],
  "modules": [
    {
      "code": "M01",
      "name": "Executive Dashboard",
      "group": "Overview",
      "features": "KPIs, trend charts, department summaries, alerts, drill-down, saved views"
    },
    {
      "code": "M02",
      "name": "CRM / Leads",
      "group": "CRM",
      "features": "Lead capture, source tracking, deduplication, assignment, stages, notes, export"
    },
    {
      "code": "M03",
      "name": "Contacts & Accounts",
      "group": "CRM",
      "features": "People/company profiles, relationships, history, consent & segmentation"
    },
    {
      "code": "M04",
      "name": "Sales Pipeline",
      "group": "Sales & Calling",
      "features": "Opportunities, stages, quotations, discount approvals, win/loss forecasting"
    },
    {
      "code": "M05",
      "name": "Telecalling",
      "group": "Sales & Calling",
      "features": "Call queues, scripts, dispositions, callbacks, call logs, QA & SLA alerts"
    },
    {
      "code": "M06",
      "name": "Marketing & Campaigns",
      "group": "Marketing",
      "features": "Campaign calendar, channels, UTM attribution, budgets, approvals, ROI"
    },
    {
      "code": "M07",
      "name": "Social Media",
      "group": "Marketing",
      "features": "Content calendar, asset library, approvals, publishing queue & engagement"
    },
    {
      "code": "M08",
      "name": "HRMS",
      "group": "People / HR",
      "features": "Employee directory, recruitment, onboarding, attendance, leave & exits"
    },
    {
      "code": "M09",
      "name": "Payroll & Compensation",
      "group": "People / HR",
      "features": "Salary structures, payroll runs, payslips, bank/tax identifiers (restricted)"
    },
    {
      "code": "M10",
      "name": "Finance & Accounting",
      "group": "Finance",
      "features": "Expenses, invoices, receipts, payments, budgets & maker-checker approvals"
    },
    {
      "code": "M11",
      "name": "Projects & Tasks",
      "group": "Projects & IT",
      "features": "Projects, tasks, milestones, dependencies, time logs & deliverables"
    },
    {
      "code": "M12",
      "name": "Development / IT Hub",
      "group": "Projects & IT",
      "features": "Bugs, releases, test cases, deployments & technical documentation"
    },
    {
      "code": "M13",
      "name": "Inventory & Assets",
      "group": "Inventory & Assets",
      "features": "Items, stock, warehouses, goods receipt, issue/return & stock audits"
    },
    {
      "code": "M14",
      "name": "Vendor / Procurement",
      "group": "Operations",
      "features": "Vendor onboarding, RFQs, quotations, purchase orders & invoice matching"
    },
    {
      "code": "M15",
      "name": "Customer Support",
      "group": "Support",
      "features": "Tickets, SLA tracking, priority routing, macros, CSAT & escalations"
    },
    {
      "code": "M16",
      "name": "Documents & Files",
      "group": "Operations",
      "features": "Folders, versioning, access rules, expiry reminders & download audit"
    },
    {
      "code": "M17",
      "name": "Workflow & Approvals",
      "group": "Operations",
      "features": "No-code rules, triggers, conditions, approval chains & escalations"
    },
    {
      "code": "M18",
      "name": "Reports & Analytics",
      "group": "Reports",
      "features": "Custom report builder, dashboards, drill-down & audited CSV exports"
    },
    {
      "code": "M19",
      "name": "Notifications & Communication",
      "group": "CRM",
      "features": "In-app, email, SMS/WhatsApp templates, preferences & delivery logs"
    },
    {
      "code": "M20",
      "name": "Integrations & API",
      "group": "Administration",
      "features": "Webhooks, scoped API keys, SSO configuration & integration logs"
    },
    {
      "code": "M21",
      "name": "Tenant Administration",
      "group": "Administration",
      "features": "Company profile, branches, departments, users, invites & custom roles"
    },
    {
      "code": "M22",
      "name": "Subscription & Billing",
      "group": "Subscription",
      "features": "Plan, seat & record usage meters, invoices & plan upgrades"
    },
    {
      "code": "M23",
      "name": "Audit & Security",
      "group": "Administration",
      "features": "Login history, activity trail, role elevation & privileged export logs"
    },
    {
      "code": "M24",
      "name": "Client / Vendor Portals",
      "group": "Support",
      "features": "External sign-in, scoped tickets, project milestones, RFQs & invoices"
    }
  ],
  "platform_roles": [
    {
      "id": "P01",
      "name": "Platform Owner / SaaS Super Admin",
      "rank": 100,
      "desc": "Create/suspend/restore tenants, plans, billing rules, feature flags, platform analytics"
    },
    {
      "id": "P02",
      "name": "Platform Operations Admin",
      "rank": 90,
      "desc": "Provision tenants, onboarding status, usage metadata & tenant health"
    },
    {
      "id": "P03",
      "name": "Platform Support Agent",
      "rank": 70,
      "desc": "Support tickets, tenant metadata, request temporary customer-approved delegated access"
    },
    {
      "id": "P04",
      "name": "Platform Billing Admin",
      "rank": 80,
      "desc": "Plans, invoices, payment status, refunds/credits within policy"
    },
    {
      "id": "P05",
      "name": "Platform Product / Config Manager",
      "rank": 80,
      "desc": "Module catalogue, default role templates, feature flags & global templates"
    },
    {
      "id": "P06",
      "name": "Platform Security / Audit Officer",
      "rank": 85,
      "desc": "Platform audit logs, privileged access monitoring & security incident checks"
    },
    {
      "id": "P07",
      "name": "Platform Read-only Analyst",
      "rank": 40,
      "desc": "Aggregated cross-tenant usage, adoption & subscription metrics (no tenant PII)"
    }
  ],
  "tenant_roles": [
    {
      "id": "T01",
      "name": "Tenant Super Admin / Company Owner",
      "scope": "all_tenant",
      "rank": 100
    },
    {
      "id": "T02",
      "name": "Tenant Admin",
      "scope": "all_tenant",
      "rank": 90
    },
    {
      "id": "T03",
      "name": "CEO / Managing Director",
      "scope": "all_tenant",
      "rank": 85
    },
    {
      "id": "T04",
      "name": "COO / Operations Head",
      "scope": "all_tenant",
      "rank": 80
    },
    {
      "id": "T05",
      "name": "Operations Manager",
      "scope": "branch",
      "rank": 65
    },
    {
      "id": "T06",
      "name": "Department Head / Team Head",
      "scope": "department",
      "rank": 60
    },
    {
      "id": "T07",
      "name": "HR Admin / HR Manager",
      "scope": "all_tenant",
      "rank": 70
    },
    {
      "id": "T08",
      "name": "HR Executive / Recruiter",
      "scope": "assigned",
      "rank": 45
    },
    {
      "id": "T09",
      "name": "Finance Head / Finance Manager",
      "scope": "all_tenant",
      "rank": 75
    },
    {
      "id": "T10",
      "name": "Accountant / Finance Executive",
      "scope": "assigned",
      "rank": 50
    },
    {
      "id": "T11",
      "name": "Sales Head / Business Development Head",
      "scope": "all_tenant",
      "rank": 72
    },
    {
      "id": "T12",
      "name": "Sales Manager / Team Lead",
      "scope": "team",
      "rank": 58
    },
    {
      "id": "T13",
      "name": "Sales Executive / Telecaller",
      "scope": "own",
      "rank": 35
    },
    {
      "id": "T14",
      "name": "Telecalling Head / Contact Centre Supervisor",
      "scope": "department",
      "rank": 60
    },
    {
      "id": "T15",
      "name": "Marketing Head / Digital Marketing Manager",
      "scope": "all_tenant",
      "rank": 68
    },
    {
      "id": "T16",
      "name": "Social Media Manager / Content Executive",
      "scope": "assigned",
      "rank": 45
    },
    {
      "id": "T17",
      "name": "Project Manager",
      "scope": "assigned",
      "rank": 55
    },
    {
      "id": "T18",
      "name": "Developer / Technical Team Member",
      "scope": "own",
      "rank": 35
    },
    {
      "id": "T19",
      "name": "QA / Tester",
      "scope": "assigned",
      "rank": 35
    },
    {
      "id": "T20",
      "name": "IT / System Administrator (Tenant)",
      "scope": "all_tenant",
      "rank": 78
    },
    {
      "id": "T21",
      "name": "Customer Support Manager",
      "scope": "department",
      "rank": 60
    },
    {
      "id": "T22",
      "name": "Customer Support Agent",
      "scope": "own",
      "rank": 35
    },
    {
      "id": "T23",
      "name": "Inventory / Assets Manager",
      "scope": "all_tenant",
      "rank": 60
    },
    {
      "id": "T24",
      "name": "Branch / Gallery Head",
      "scope": "branch",
      "rank": 65
    },
    {
      "id": "T25",
      "name": "Branch / Gallery Asset Manager",
      "scope": "branch",
      "rank": 48
    },
    {
      "id": "T26",
      "name": "Vendor / Supplier User",
      "scope": "portal",
      "rank": 15
    },
    {
      "id": "T27",
      "name": "Client / Customer Portal User",
      "scope": "portal",
      "rank": 15
    },
    {
      "id": "T28",
      "name": "Auditor / Compliance Viewer",
      "scope": "all_tenant",
      "rank": 50
    }
  ]
};

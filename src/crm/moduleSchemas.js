export const SIDEBAR_GROUPS = [
  { label: 'Overview', codes: ['M01'] },
  { label: 'CRM', codes: ['M02', 'M03', 'M19'] },
  { label: 'Sales & Calling', codes: ['M04', 'M05'] },
  { label: 'Marketing', codes: ['M06', 'M07'] },
  { label: 'People / HR', codes: ['M08', 'M09'] },
  { label: 'Operations', codes: ['M14', 'M16', 'M17'] },
  { label: 'Projects & IT', codes: ['M11', 'M12'] },
  { label: 'Finance', codes: ['M10'] },
  { label: 'Inventory & Assets', codes: ['M13'] },
  { label: 'Support & Portals', codes: ['M15', 'M24'] },
  { label: 'Reports', codes: ['M18'] },
  { label: 'Administration', codes: ['M21', 'M20', 'M23'] },
  { label: 'Subscription', codes: ['M22'] },
];

export const WIZARD_COPY = {
  1: { title: 'Step 1: Company Profile', desc: 'Your company slug, healthcare vertical, timezone, and Tenant Super Admin (T01) ownership are verified.' },
  2: { title: 'Step 2: Branches & Departments', desc: 'Your HQ branch is created cleanly. Create additional clinics/branches anytime inside M21 Administration.' },
  3: { title: 'Step 3: Plan Modules Provisioned', desc: 'Your active subscription modules (M01–M24) are licensed and strictly enforced across every API route.' },
  4: { title: 'Step 4: RBAC Roles Configured', desc: 'All 28 built-in company roles (T01–T28) plus custom role capabilities (T29+) are ready to assign.' },
  5: { title: 'Step 5: Invite Staff Members', desc: 'Issue single-use expiring invite links with branch/department assignment from M21 Administration.' },
  6: { title: 'Step 6: Bulk CSV Lead Import', desc: 'Import historical patient enquiries in M02 CRM with automatic phone-based tenant deduplication.' },
  7: { title: 'Step 7: Enquiry Pipelines & Maker-Checker', desc: 'Enquiry stages and M10 Expense non-self-approval maker-checker rules are active.' },
  8: { title: 'Step 8: Ready to Go Live', desc: 'All isolation, audit logging, and security boundaries are verified. Mark onboarding complete to unlock full operations.' },
};

export const MODULE_SCHEMAS = {
  M03: {
    eyebrow: 'Relationship Directory', idPrefix: 'CNT', titleLabel: 'Contact / Hospital Account Name', amountLabel: 'Annual Contract Value (INR)',
    statuses: ['Active', 'VIP Account', 'Partner', 'Inactive'],
    f1Key: 'organization', f1Label: 'Hospital / Organization', f1Placeholder: 'e.g., Sahyadri Care Pune',
    f2Key: 'city', f2Label: 'City / Phone', f2Placeholder: 'e.g., Pune / +91 98XXXXXXXX',
    extraAttrKey: 'organization', extraFilterLabel: 'Organization', detailCols: ['Organization', 'City / Phone'],
  },
  M04: {
    eyebrow: 'Revenue Pipeline & Deals', idPrefix: 'DL', kanban: true, titleLabel: 'Deal / Package Proposal Name', amountLabel: 'Deal Value (INR)',
    statuses: ['Discovery', 'Proposal Sent', 'Negotiation', 'Closed Won', 'Closed Lost'],
    f1Key: 'account', f1Label: 'Client / Account', f1Placeholder: 'e.g., TechPark Health Tie-up',
    f2Key: 'close_date', f2Label: 'Target Close Date', f2Placeholder: 'e.g., 2026-12-30',
    extraAttrKey: 'account', extraFilterLabel: 'Client Account', detailCols: ['Account', 'Target Close'],
  },
  M05: {
    eyebrow: 'Telecalling & Activity Queue', idPrefix: 'CALL', hideAmount: true, titleLabel: 'Call / Follow-up Subject',
    statuses: ['Connected', 'Scheduled', 'Callback Requested', 'No Answer', 'Completed'],
    f1Key: 'type', f1Label: 'Interaction Channel', f1Placeholder: 'Outbound Call / WhatsApp',
    f2Key: 'duration', f2Label: 'Duration / Outcome', f2Placeholder: 'e.g., 6m 15s — Confirmed',
    extraAttrKey: 'type', extraFilterLabel: 'Channel Type', detailCols: ['Channel', 'Duration / Outcome'],
  },
  M06: {
    eyebrow: 'Performance Acquisition Campaigns', idPrefix: 'CMP', titleLabel: 'Campaign Name', amountLabel: 'Monthly Budget (INR)',
    statuses: ['Active', 'Paused', 'Draft', 'Completed'],
    f1Key: 'channel', f1Label: 'Ad Channel', f1Placeholder: 'Google Ads / Meta Ads / SEO',
    f2Key: 'speciality', f2Label: 'Medical Speciality', f2Placeholder: 'e.g., Cardiology / Dental',
    extraAttrKey: 'channel', extraFilterLabel: 'Ad Channel', detailCols: ['Channel', 'Speciality'],
  },
  M07: {
    eyebrow: 'Doctor Reels & Social Calendar', idPrefix: 'SOC', hideAmount: true, titleLabel: 'Post / Reel Headline',
    statuses: ['Scheduled', 'In Review', 'Published', 'Draft'],
    f1Key: 'platform', f1Label: 'Platform', f1Placeholder: 'Instagram / YouTube / LinkedIn',
    f2Key: 'format', f2Label: 'Content Format', f2Placeholder: 'e.g., 60s Doctor Reel',
    extraAttrKey: 'platform', extraFilterLabel: 'Platform', detailCols: ['Platform', 'Format'],
  },
  M08: {
    eyebrow: 'People Operations & Attendance', idPrefix: 'EMP', titleLabel: 'Staff / Doctor Name & Role', amountLabel: 'Monthly Gross (INR)',
    statuses: ['Active Staff', 'Day Shift', 'On Leave', 'Probation'],
    f1Key: 'department', f1Label: 'Department', f1Placeholder: 'e.g., Cardiology & OPD',
    f2Key: 'shift', f2Label: 'Shift / Attendance', f2Placeholder: 'e.g., Day Shift (9AM-6PM)',
    extraAttrKey: 'department', extraFilterLabel: 'Department', detailCols: ['Department', 'Shift / Attendance'],
  },
  M09: {
    eyebrow: 'Restricted Compensation Vault', idPrefix: 'PAY', titleLabel: 'Employee Payroll Entry', amountLabel: 'Net Disbursement (INR)',
    statuses: ['Processed', 'Pending Audit', 'Hold', 'Disbursed'],
    f1Key: 'pay_month', f1Label: 'Pay Period', f1Placeholder: 'e.g., December 2026',
    f2Key: 'department', f2Label: 'Department', f2Placeholder: 'e.g., Medical Leadership',
    extraAttrKey: 'pay_month', extraFilterLabel: 'Pay Period', detailCols: ['Pay Period & Dept', 'Masked Bank / PAN'],
  },
  M10: {
    eyebrow: 'Maker-Checker Expense Control', idPrefix: 'EXP', titleLabel: 'Expense / Ad Spend Description', amountLabel: 'Expense Amount (INR)',
    statuses: ['Pending Approval', 'Approved', 'Rejected', 'Reimbursed'],
    f1Key: 'category', f1Label: 'Expense Category', f1Placeholder: 'Marketing Spend / Software',
    f2Key: 'vendor', f2Label: 'Vendor / Payee', f2Placeholder: 'e.g., Google India / AWS',
    extraAttrKey: 'category', extraFilterLabel: 'Category', detailCols: ['Category', 'Vendor'],
  },
  M11: {
    eyebrow: 'Project Delivery & Milestones', idPrefix: 'PRJ', titleLabel: 'Project / Milestone Name', amountLabel: 'Project Budget (INR)',
    statuses: ['Planning', 'In Progress', 'Review', 'Completed'],
    f1Key: 'owner', f1Label: 'Delivery Squad', f1Placeholder: 'e.g., Web & Funnel Team',
    f2Key: 'deadline', f2Label: 'Target Deadline', f2Placeholder: 'YYYY-MM-DD',
    extraAttrKey: 'owner', extraFilterLabel: 'Delivery Squad', detailCols: ['Squad', 'Deadline'],
  },
  M12: {
    eyebrow: 'Sprint Tasks & QA Board', idPrefix: 'TSK', hideAmount: true, titleLabel: 'Task / Defect Summary',
    statuses: ['Backlog', 'In Progress', 'QA Testing', 'Done'],
    f1Key: 'priority', f1Label: 'Priority', f1Placeholder: 'Critical / High / Normal',
    f2Key: 'sprint', f2Label: 'Sprint / Tag', f2Placeholder: 'e.g., Sprint-14',
    extraAttrKey: 'priority', extraFilterLabel: 'Priority', detailCols: ['Priority', 'Sprint'],
  },
  M13: {
    eyebrow: 'Medical Equipment & Assets', idPrefix: 'AST', titleLabel: 'Equipment / Asset Name', amountLabel: 'Asset Value (INR)',
    statuses: ['Operational', 'In Stock', 'Maintenance Due', 'Retired'],
    f1Key: 'asset_tag', f1Label: 'Asset Serial Tag', f1Placeholder: 'e.g., AST-PNQ-024',
    f2Key: 'warranty', f2Label: 'Warranty / Branch', f2Placeholder: 'e.g., 2028-06',
    extraAttrKey: 'asset_tag', extraFilterLabel: 'Asset Tag', detailCols: ['Asset Tag', 'Warranty'],
  },
  M14: {
    eyebrow: 'Billing, POs & Quotations', idPrefix: 'INV', titleLabel: 'Invoice / Quotation Title', amountLabel: 'Total Billed (INR)',
    statuses: ['Draft', 'Sent', 'Paid', 'Overdue'],
    f1Key: 'doc_type', f1Label: 'Document Type', f1Placeholder: 'Tax Invoice / Quotation / PO',
    f2Key: 'party', f2Label: 'Billing Entity', f2Placeholder: 'e.g., Apex Care Pune',
    extraAttrKey: 'doc_type', extraFilterLabel: 'Document Type', detailCols: ['Doc Type', 'Party'],
  },
  M15: {
    eyebrow: 'SLA Ticket & Service Desk', idPrefix: 'TKT', hideAmount: true, titleLabel: 'Ticket Subject',
    statuses: ['Open', 'In Progress', 'Waiting Client', 'Resolved'],
    f1Key: 'priority', f1Label: 'SLA Priority', f1Placeholder: 'Urgent / High / Normal',
    f2Key: 'channel', f2Label: 'Source Channel', f2Placeholder: 'Client Portal / Email / Phone',
    extraAttrKey: 'priority', extraFilterLabel: 'SLA Priority', detailCols: ['Priority', 'Channel'],
  },
  M16: {
    eyebrow: 'NABH & Healthcare Document Vault', idPrefix: 'DOC', hideAmount: true, titleLabel: 'Document Name',
    statuses: ['Verified', 'Pending Review', 'Expiring Soon', 'Archived'],
    f1Key: 'category', f1Label: 'Document Category', f1Placeholder: 'Compliance SOP / KYC / NDA',
    f2Key: 'version', f2Label: 'Version & Review Date', f2Placeholder: 'e.g., v2.1 (2027-06)',
    extraAttrKey: 'category', extraFilterLabel: 'Doc Category', detailCols: ['Category', 'Version'],
  },
  M17: {
    eyebrow: 'Automated Lead & SLA Rules', idPrefix: 'RUL', hideAmount: true, titleLabel: 'Automation Rule Name',
    statuses: ['Enabled', 'Paused', 'Testing'],
    f1Key: 'trigger', f1Label: 'Trigger Event', f1Placeholder: 'e.g., M02 Lead Created',
    f2Key: 'action', f2Label: 'Automated Action', f2Placeholder: 'e.g., Round-Robin Queue',
    extraAttrKey: 'trigger', extraFilterLabel: 'Trigger Event', detailCols: ['Trigger', 'Action'],
  },
  M18: {
    eyebrow: 'Scheduled BI & Attribution Reports', idPrefix: 'RPT', hideAmount: true, titleLabel: 'Report Title',
    statuses: ['Ready', 'Scheduled', 'Archived'],
    f1Key: 'cadence', f1Label: 'Schedule Cadence', f1Placeholder: 'Daily / Weekly Monday / On Demand',
    f2Key: 'scope', f2Label: 'Data Scope', f2Placeholder: 'All Branches / Attribution',
    extraAttrKey: 'cadence', extraFilterLabel: 'Cadence', detailCols: ['Cadence', 'Data Scope'],
  },
  M19: {
    eyebrow: 'WhatsApp, SMS & Email Templates', idPrefix: 'TPL', hideAmount: true, titleLabel: 'Template Name',
    statuses: ['Approved', 'Pending Meta Review', 'Draft'],
    f1Key: 'channel', f1Label: 'Messaging Channel', f1Placeholder: 'WhatsApp Business / Email / SMS',
    f2Key: 'template_id', f2Label: 'Template / DLT ID', f2Placeholder: 'e.g., WA_OPD_CONFIRM_01',
    extraAttrKey: 'channel', extraFilterLabel: 'Channel', detailCols: ['Channel', 'Template ID'],
  },
  M24: {
    eyebrow: 'External Client & Vendor Portal', idPrefix: 'PRT', titleLabel: 'Shared Milestone / Deliverable', amountLabel: 'Contract Value (INR)',
    statuses: ['In Progress', 'Awaiting Sign-off', 'Completed'],
    f1Key: 'portal_email', f1Label: 'Client Portal Email', f1Placeholder: 'portalclient@apexcare.example',
    f2Key: 'milestone', f2Label: 'Phase / Notes', f2Placeholder: 'e.g., Phase 1 Diagnostics',
    extraAttrKey: 'milestone', extraFilterLabel: 'Milestone Phase', detailCols: ['Milestone Phase', 'Shared Email'],
  },
};

export function formatDateTime(epochSec) {
  const d = new Date((Number(epochSec) || 0) * 1000);
  if (Number.isNaN(d.getTime())) return { date: '-', time: '-', iso: '', full: '-' };
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const date = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const time = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  return { date, time, iso: `${yyyy}-${mm}-${dd}`, full: `${date} ${time}` };
}

export function shortCode(id, prefix) {
  return `${prefix}-${String(id || '').slice(0, 6).toUpperCase()}`;
}

export function applyFilterSort(items, state, extractor) {
  const q = (state.q || '').trim().toLowerCase();
  const st = state.status || 'ALL';
  const extra = state.extra || 'ALL';
  const df = state.dateFrom || '';
  const dt = state.dateTo || '';

  const filtered = items.filter((item) => {
    const m = extractor(item);
    if (st !== 'ALL' && String(m.status || '').toLowerCase() !== st.toLowerCase()) return false;
    if (extra !== 'ALL' && String(m.extra || '').toLowerCase() !== extra.toLowerCase()) return false;
    const dtInfo = formatDateTime(m.createdAt);
    if (df && dtInfo.iso && dtInfo.iso < df) return false;
    if (dt && dtInfo.iso && dtInfo.iso > dt) return false;
    if (q) {
      const hay = `${m.idText} ${m.name} ${m.details} ${m.status} ${m.extra} ${dtInfo.full} ${dtInfo.iso}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sortBy = state.sort || 'newest';
  filtered.sort((a, b) => {
    const ma = extractor(a);
    const mb = extractor(b);
    if (sortBy === 'oldest') return (ma.createdAt || 0) - (mb.createdAt || 0);
    if (sortBy === 'amount_desc') return (Number(mb.amount) || 0) - (Number(ma.amount) || 0);
    if (sortBy === 'amount_asc') return (Number(ma.amount) || 0) - (Number(mb.amount) || 0);
    if (sortBy === 'name_asc') return String(ma.name || '').localeCompare(String(mb.name || ''));
    if (sortBy === 'name_desc') return String(mb.name || '').localeCompare(String(ma.name || ''));
    if (sortBy === 'id_asc') return String(ma.idText || '').localeCompare(String(mb.idText || ''));
    return (mb.createdAt || 0) - (ma.createdAt || 0);
  });
  return filtered;
}

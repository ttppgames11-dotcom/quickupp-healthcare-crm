import React from 'react';

export const DEFAULT_FILTER_STATE = {
  q: '',
  status: 'ALL',
  extra: 'ALL',
  dateFrom: '',
  dateTo: '',
  sort: 'newest',
};

export default function CrmFilterToolbar({
  searchPlaceholder = 'Search ID, name, details, date or time...',
  statuses = [],
  extraLabel = 'Category',
  extras = [],
  sortOptions,
  state,
  setState,
  totalCount,
  visibleCount,
  summaryText = '',
}) {
  const sorts = sortOptions || [
    ['newest', 'Newest First (Date & Time)'],
    ['oldest', 'Oldest First'],
    ['name_asc', 'Name / Title (A → Z)'],
    ['name_desc', 'Name / Title (Z → A)'],
    ['amount_desc', 'Value / Amount (High → Low)'],
    ['amount_asc', 'Value / Amount (Low → High)'],
    ['id_asc', 'Record ID (Ascending)'],
  ];

  const upd = (key, val) => setState((prev) => ({ ...prev, [key]: val }));

  return (
    <>
      <div className="crm-toolbar">
        <div className="crm-toolbar__field">
          <label>Search ID, Name, Details, Date/Time</label>
          <input
            type="search"
            className="form-input"
            placeholder={searchPlaceholder}
            value={state.q}
            onChange={(e) => upd('q', e.target.value)}
          />
        </div>
        <div className="crm-toolbar__field">
          <label>Status / Stage</label>
          <select className="form-select" value={state.status} onChange={(e) => upd('status', e.target.value)}>
            <option value="ALL">All Statuses</option>
            {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="crm-toolbar__field">
          <label>{extraLabel}</label>
          <select className="form-select" value={state.extra} onChange={(e) => upd('extra', e.target.value)}>
            <option value="ALL">All</option>
            {extras.map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
        </div>
        <div className="crm-toolbar__field">
          <label>From Date</label>
          <input type="date" className="form-input" value={state.dateFrom} onChange={(e) => upd('dateFrom', e.target.value)} />
        </div>
        <div className="crm-toolbar__field">
          <label>To Date</label>
          <input type="date" className="form-input" value={state.dateTo} onChange={(e) => upd('dateTo', e.target.value)} />
        </div>
        <div className="crm-toolbar__field">
          <label>Sort By</label>
          <select className="form-select" value={state.sort} onChange={(e) => upd('sort', e.target.value)}>
            {sorts.map(([v, lbl]) => <option key={v} value={v}>{lbl}</option>)}
          </select>
        </div>
      </div>

      <div className="crm-toolbar__meta">
        <span>
          Showing <strong>{visibleCount}</strong> of <strong>{totalCount}</strong> records {summaryText}
        </span>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={() => setState({ ...DEFAULT_FILTER_STATE })}
        >
          Reset Search &amp; Filters
        </button>
      </div>
    </>
  );
}

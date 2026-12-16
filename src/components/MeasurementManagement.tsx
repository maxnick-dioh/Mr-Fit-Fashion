"use client";

import { useMemo, useState } from "react";

export type MeasurementProfileRecord = {
  id: string; name: string; unit: string; updatedAt: string;
  customer: { id: string; fullName: string; email: string };
  values: { fullHeight: number | null; neck: number | null; shoulders: number | null; chest: number | null; bust: number | null; waist: number | null; hips: number | null; sleeve: number | null; inseam: number | null; outseam: number | null };
};

const fields: { key: keyof MeasurementProfileRecord["values"]; label: string }[] = [
  { key: "fullHeight", label: "Full height" }, { key: "neck", label: "Neck" },
  { key: "shoulders", label: "Shoulders" }, { key: "chest", label: "Chest" },
  { key: "bust", label: "Bust" }, { key: "waist", label: "Waist" },
  { key: "hips", label: "Hips" }, { key: "sleeve", label: "Sleeve" },
  { key: "inseam", label: "Inseam" }, { key: "outseam", label: "Outseam" },
];
const formatDate = (value: string) => new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });

export default function MeasurementManagement({ profiles }: { profiles: MeasurementProfileRecord[] }) {
  const [query, setQuery] = useState("");
  const [unit, setUnit] = useState("ALL");
  const [completeness, setCompleteness] = useState("ALL");
  const [dateRange, setDateRange] = useState("ALL");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selected, setSelected] = useState<MeasurementProfileRecord | null>(null);
  const [moreId, setMoreId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const complete = (profile: MeasurementProfileRecord) => fields.every((field) => profile.values[field.key] !== null);
  const [now] = useState(() => Date.now());
  const recent = profiles.filter((profile) => now - new Date(profile.updatedAt).getTime() <= 30 * 86400000).length;
  const incomplete = profiles.filter((profile) => !complete(profile)).length;
  const customerCount = new Set(profiles.map((profile) => profile.customer.id)).size;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const cutoff = dateRange === "ALL" ? 0 : now - Number(dateRange) * 86400000;
    return profiles.filter((profile) => {
      const searchText = `${profile.customer.fullName} ${profile.customer.email} ${profile.name}`.toLowerCase();
      return (!needle || searchText.includes(needle)) && (unit === "ALL" || profile.unit.toUpperCase() === unit) &&
        (completeness === "ALL" || (completeness === "COMPLETE" ? complete(profile) : !complete(profile))) &&
        new Date(profile.updatedAt).getTime() >= cutoff;
    }).sort((a, b) => (new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()) * (sort === "newest" ? -1 : 1));
  }, [profiles, query, unit, completeness, dateRange, sort, now]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageNumbers = Array.from({ length: Math.min(5, pageCount) }, (_, index) => Math.min(Math.max(1, page - 2), Math.max(1, pageCount - 4)) + index);
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
  const allVisibleSelected = visible.length > 0 && visible.every((profile) => selectedIds.includes(profile.id));
  const clear = () => { setQuery(""); setUnit("ALL"); setCompleteness("ALL"); setDateRange("ALL"); setSort("newest"); setPage(1); };
  function exportCsv() {
    const headings = ["Customer", "Email", "Profile", ...fields.map((field) => field.label), "Unit", "Last updated", "Status"];
    const rows = filtered.map((profile) => [profile.customer.fullName, profile.customer.email, profile.name, ...fields.map((field) => profile.values[field.key] ?? ""), profile.unit, profile.updatedAt, complete(profile) ? "Complete" : "Incomplete"]);
    const csv = [headings, ...rows].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "measurement-profiles.csv"; anchor.click(); URL.revokeObjectURL(url);
  }

  const cards = [
    { label: "Total Measurement Profiles", value: profiles.length, icon: "▤", tone: "dark" },
    { label: "Customers with Measurements", value: customerCount, icon: "♙", tone: "gold" },
    { label: "Recently Updated · 30 days", value: recent, icon: "◷", tone: "dark" },
    { label: "Incomplete Profiles", value: incomplete, icon: "◉", tone: "gold" },
  ];

  return <section className="admin-section-page measurements-page">
    <div className="measurements-banner"><div><p className="admin-eyebrow">LOUISO CULTURE · ATELIER</p><h1>Measurements Management</h1><p>Manage customer measurement profiles, body measurements, and tailoring specifications.</p></div><span className="welcome-brand">Louiso Culture<small>Style. Quality. You.</small></span></div>
    <div className="measurement-stats">{cards.map((card) => <article key={card.label} className={`measurement-stat ${card.tone}`}><span className="measurement-stat-icon">{card.icon}</span><div><small>{card.label}</small><strong>{card.value}</strong><em>From measurement profiles</em></div><svg viewBox="0 0 80 25" aria-hidden="true"><path d="M1 22 14 18 23 20 35 12 45 15 55 8 66 10 79 2" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg></article>)}</div>
    <div className="measurement-toolbar"><label className="measurement-search"><span aria-hidden="true">⌕</span><input aria-label="Search measurements" placeholder="Search by customer name, email, or profile..." value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }}/></label>
      <select aria-label="Filter measurement unit" value={unit} onChange={(event) => { setUnit(event.target.value); setPage(1); }}><option value="ALL">All Units</option><option value="CM">CM</option><option value="IN">IN</option></select>
      <select aria-label="Filter profile completeness" value={completeness} onChange={(event) => { setCompleteness(event.target.value); setPage(1); }}><option value="ALL">All Profiles</option><option value="COMPLETE">Complete</option><option value="INCOMPLETE">Incomplete</option></select>
      <select aria-label="Filter updated date" value={dateRange} onChange={(event) => { setDateRange(event.target.value); setPage(1); }}><option value="ALL">Any Update Date</option><option value="7">Last 7 Days</option><option value="30">Last 30 Days</option><option value="90">Last 90 Days</option></select>
      <select aria-label="Sort profiles" value={sort} onChange={(event) => setSort(event.target.value)}><option value="newest">Newest First</option><option value="oldest">Oldest First</option></select>
      <button className="customer-button clear" onClick={clear}>↻ Clear Filters</button><button className="customer-button export" onClick={exportCsv}>↓ Export Measurements</button></div>
    {selectedIds.length > 0 && <div className="measurement-selection">{selectedIds.length} selected <button onClick={() => setSelectedIds([])}>Clear selection</button></div>}
    <div className="measurements-table-wrap"><table className="measurements-table"><thead><tr><th><input type="checkbox" aria-label="Select all visible profiles" checked={allVisibleSelected} onChange={(event) => setSelectedIds((ids) => event.target.checked ? [...new Set([...ids, ...visible.map((profile) => profile.id)])] : ids.filter((id) => !visible.some((profile) => profile.id === id)))}/></th><th>Customer</th><th>Profile Name</th><th>Height</th><th>Chest</th><th>Waist</th><th>Hips</th><th>Unit</th><th>Last Updated</th><th>Status</th><th>Actions</th></tr></thead><tbody>
      {visible.map((profile) => <tr key={profile.id}><td data-label="Select"><input type="checkbox" aria-label={`Select ${profile.name}`} checked={selectedIds.includes(profile.id)} onChange={(event) => setSelectedIds((ids) => event.target.checked ? [...ids, profile.id] : ids.filter((id) => id !== profile.id))}/></td><td data-label="Customer"><strong>{profile.customer.fullName}</strong><small>{profile.customer.email}</small></td><td data-label="Profile">{profile.name}</td><td data-label="Height">{profile.values.fullHeight ?? "—"}</td><td data-label="Chest">{profile.values.chest ?? "—"}</td><td data-label="Waist">{profile.values.waist ?? "—"}</td><td data-label="Hips">{profile.values.hips ?? "—"}</td><td data-label="Unit">{profile.unit}</td><td data-label="Last updated">{formatDate(profile.updatedAt)}</td><td data-label="Status"><span className={`measurement-badge ${complete(profile) ? "complete" : "incomplete"}`}>{complete(profile) ? "Complete" : "Incomplete"}</span></td><td data-label="Actions"><div className="measurement-actions"><button title="View profile" aria-label={`View ${profile.name}`} onClick={() => { setSelected(profile); setNotice(""); }}>◉</button><button title="Editing is not available" aria-label="Edit unavailable" onClick={() => setNotice("Measurement editing is not supported by the current admin interface.")}>✎</button><div className="measurement-more-wrap"><button title="More" aria-label="More profile actions" aria-expanded={moreId === profile.id} onClick={() => setMoreId(moreId === profile.id ? null : profile.id)}>⋯</button>{moreId === profile.id && <div className="measurement-more-menu"><button onClick={() => { void navigator.clipboard?.writeText(profile.customer.email); setNotice(`Copied ${profile.customer.email}`); setMoreId(null); }}>Copy customer email</button><button onClick={() => { setSelected(profile); setMoreId(null); }}>View measurements</button></div>}</div></div></td></tr>)}
      {!visible.length && <tr><td colSpan={11} className="measurement-empty">{profiles.length ? "No profiles match these filters." : "No measurement profiles are available."}</td></tr>}
    </tbody></table></div>
    {notice && !selected && <p className="measurement-notice" role="status">{notice}</p>}
    <div className="measurement-pagination"><span>Showing {filtered.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filtered.length)} of {filtered.length} measurement profiles</span><div><label>Rows <select aria-label="Profiles per page" value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}><option value={10}>10</option><option value={25}>25</option><option value={50}>50</option></select></label><button aria-label="Previous page" disabled={page <= 1} onClick={() => setPage(page - 1)}>‹</button>{pageNumbers.map((number) => <button key={number} className={number === page ? "active" : ""} onClick={() => setPage(number)}>{number}</button>)}<button aria-label="Next page" disabled={page >= pageCount} onClick={() => setPage(page + 1)}>›</button></div></div>
    {selected && <div className="measurement-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}><section className="measurement-modal" role="dialog" aria-modal="true" aria-labelledby="measurement-detail-title"><header><div><small>MEASUREMENT PROFILE</small><h2 id="measurement-detail-title">{selected.name}</h2><p>{selected.customer.fullName} · {selected.customer.email}</p></div><button onClick={() => setSelected(null)} aria-label="Close">×</button></header><div className="measurement-detail-meta"><span>Unit <strong>{selected.unit}</strong></span><span>Updated <strong>{formatDate(selected.updatedAt)}</strong></span><span className={`measurement-badge ${complete(selected) ? "complete" : "incomplete"}`}>{complete(selected) ? "Complete" : "Incomplete"}</span></div><div className="measurement-detail-grid">{fields.map((field) => <div key={field.key}><span>{field.label}</span><strong>{selected.values[field.key] === null ? "—" : `${selected.values[field.key]} ${selected.unit}`}</strong></div>)}</div><footer><button className="customer-button clear" onClick={() => setSelected(null)}>Close</button><button className="customer-button export" onClick={() => setNotice("Measurement editing is not supported by the current admin interface.")}>Edit unavailable</button></footer>{notice && <p className="measurement-notice" role="status">{notice}</p>}</section></div>}
  </section>;
}

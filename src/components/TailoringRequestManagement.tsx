"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo, useState } from "react";

type RequestRecord = {
  id: string; orderId: string; requestDate: string; customer: { fullName: string; email: string; phone: string | null };
  productName: string; serviceType: string; selectedSize: string | null; selectedColor: string | null; tailoringNotes: string | null;
  tailoringStatus: string; productionStatus: string; orderStatus: string;
  profile: null | { id: string; name: string; unit: string; updatedAt: string; measurements: Record<string, number>; photos: { id: string; imageUrl: string; description: string | null }[] };
  referencePhotos: { id: string; imageUrl: string; description: string | null }[];
};

const tailoringStatuses = ["AWAITING_MEASUREMENTS", "UNDER_REVIEW", "APPROVED", "IN_PRODUCTION", "COMPLETED", "REJECTED"];
const productionStatuses = ["NOT_STARTED", "MEASUREMENTS_PENDING", "MEASUREMENTS_REVIEW", "DESIGN_APPROVAL", "CUTTING", "SEWING", "FITTING", "QUALITY_CHECK", "COMPLETED"];
const pretty = (value: string) => value.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function TailoringRequestManagement({ requests }: { requests: RequestRecord[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");
  const [type, setType] = useState("ALL");
  const [range, setRange] = useState("30");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [now] = useState(() => Date.now());
  const [selected, setSelected] = useState<RequestRecord | null>(null);
  const [notice, setNotice] = useState("");
  const pageSize = 8;
  const types = [...new Set(requests.map((request) => request.serviceType))].sort();
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const cutoff = range === "all" ? 0 : now - Number(range) * 86400000;
    return requests.filter((request) => {
      const searchable = `${request.id} ${request.orderId} ${request.customer.fullName} ${request.customer.email}`.toLowerCase();
      return (!needle || searchable.includes(needle)) && (status === "ALL" || request.tailoringStatus === status) &&
        (type === "ALL" || request.serviceType === type) && new Date(request.requestDate).getTime() >= cutoff;
    }).sort((a, b) => (new Date(a.requestDate).getTime() - new Date(b.requestDate).getTime()) * (sort === "newest" ? -1 : 1));
  }, [requests, query, status, type, range, sort, now]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
  const completed = requests.filter((item) => item.tailoringStatus === "COMPLETED").length;
  const cancelled = requests.filter((item) => item.tailoringStatus === "REJECTED").length;
  const active = requests.filter((item) => !["COMPLETED", "REJECTED"].includes(item.tailoringStatus)).length;
  const clear = () => { setQuery(""); setStatus("ALL"); setType("ALL"); setRange("30"); setSort("newest"); setPage(1); };
  const exportCsv = () => {
    const columns = ["Request ID", "Order ID", "Customer", "Email", "Product", "Service", "Tailoring status", "Production status", "Request date"];
    const rows = filtered.map((request) => [request.id, request.orderId, request.customer.fullName, request.customer.email, request.productName, request.serviceType, request.tailoringStatus, request.productionStatus, request.requestDate]);
    const csv = [columns, ...rows].map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "tailoring-requests.csv"; anchor.click(); URL.revokeObjectURL(url);
  };
  async function updateStatus(field: "tailoringStatus" | "productionStatus", value: string) {
    if (!selected || !window.confirm(`Confirm status change to ${pretty(value)}?`)) return;
    setNotice("");
    const response = await fetch(`/api/admin/tailoring-requests/${encodeURIComponent(selected.id)}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ [field]: value }) });
    const result = await response.json();
    if (!response.ok) { setNotice(result.message ?? "Status update failed."); return; }
    const next = { ...selected, ...result.statuses } as RequestRecord;
    setSelected(next);
    setNotice("Status updated.");
    window.location.reload();
  }

  return <section className="admin-section-page tailoring-page">
    <div className="tailoring-banner"><div><p className="admin-eyebrow">LOUISO CULTURE · ATELIER</p><h1>Tailoring Request Management</h1><p>Track and manage custom tailoring requests.</p></div><span className="welcome-brand">Louiso Culture<small>Style. Quality. You.</small></span></div>
    <div className="tailoring-stats"><article className="tailoring-stat dark"><span>✂</span><div><small>Total Requests</small><strong>{requests.length}</strong></div></article><article className="tailoring-stat gold"><span>◷</span><div><small>Pending / In Progress</small><strong>{active}</strong></div></article><article className="tailoring-stat dark"><span>✓</span><div><small>Completed</small><strong>{completed}</strong></div></article><article className="tailoring-stat gold"><span>×</span><div><small>Rejected</small><strong>{cancelled}</strong></div></article></div>
    <div className="tailoring-toolbar"><label className="tailoring-search"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Search by request ID, order, customer name or email..." aria-label="Search tailoring requests" /></label>
      <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} aria-label="Filter by status"><option value="ALL">All Statuses</option>{tailoringStatuses.map((value) => <option key={value} value={value}>{pretty(value)}</option>)}</select>
      <select value={type} onChange={(event) => { setType(event.target.value); setPage(1); }} aria-label="Filter by service type"><option value="ALL">All Types</option>{types.map((value) => <option key={value}>{value}</option>)}</select>
      <select value={range} onChange={(event) => { setRange(event.target.value); setPage(1); }} aria-label="Filter by date range"><option value="30">Last 30 Days</option><option value="90">Last 90 Days</option><option value="365">Last Year</option><option value="all">All Time</option></select>
      <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort requests"><option value="newest">Newest First</option><option value="oldest">Oldest First</option></select>
      <button className="customer-button clear" onClick={clear}>Clear Filters</button><button className="customer-button export" onClick={exportCsv}>↓ Export Requests</button></div>
    <div className="tailoring-table-wrap"><table className="tailoring-table"><thead><tr><th>Request ID</th><th>Customer</th><th>Service / Garment</th><th>Status</th><th>Production</th><th>Request Date</th><th>Actions</th></tr></thead><tbody>
      {visible.map((request) => <tr key={request.id}><td><strong>TR-{request.id.slice(-8).toUpperCase()}</strong><small>Order {request.orderId.slice(-8).toUpperCase()}</small></td><td><strong>{request.customer.fullName}</strong><small>{request.customer.email}</small></td><td><strong>{request.serviceType}</strong><small>{request.productName}</small></td><td><span className={`tailoring-badge ${request.tailoringStatus.toLowerCase()}`}>{pretty(request.tailoringStatus)}</span></td><td><span className="tailoring-badge production">{pretty(request.productionStatus)}</span></td><td>{new Date(request.requestDate).toLocaleDateString()}</td><td><button className="tailoring-view" onClick={() => { setSelected(request); setNotice(""); }}>View details</button></td></tr>)}
      {!visible.length && <tr><td colSpan={7} className="tailoring-empty">{requests.length ? "No requests match these filters." : "No custom tailoring requests are in the database."}</td></tr>}
    </tbody></table></div>
    <div className="tailoring-pagination"><span>Showing {filtered.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filtered.length)} of {filtered.length} requests</span><div><button disabled={page <= 1} onClick={() => setPage(page - 1)}>‹</button><span>Page {page} of {pageCount}</span><button disabled={page >= pageCount} onClick={() => setPage(page + 1)}>›</button></div></div>

    {selected && <div className="tailoring-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}><section className="tailoring-modal" role="dialog" aria-modal="true" aria-labelledby="request-title"><header><div><small>TAILORING REQUEST</small><h2 id="request-title">{selected.productName}</h2><p>{selected.customer.fullName} · Order <Link href={`/admin/orders`}>{selected.orderId.slice(-8).toUpperCase()}</Link></p></div><button onClick={() => setSelected(null)} aria-label="Close details">×</button></header>
      {notice && <p className="tailoring-notice" role="status">{notice}</p>}<div className="tailoring-detail-grid"><section><h3>Customer</h3><p>{selected.customer.fullName}<br/><a href={`mailto:${selected.customer.email}`}>{selected.customer.email}</a>{selected.customer.phone && <><br/>{selected.customer.phone}</>}</p></section><section><h3>Garment</h3><p>{selected.productName}<br/>{selected.serviceType}{selected.selectedSize && <><br/>Size: {selected.selectedSize}</>}{selected.selectedColor && <> · {selected.selectedColor}</>}</p>{selected.tailoringNotes && <p>Notes: {selected.tailoringNotes}</p>}</section><section><h3>Request & order</h3><p>Requested {new Date(selected.requestDate).toLocaleString()}<br/>Order status: {pretty(selected.orderStatus)}<br/>Tailoring: {pretty(selected.tailoringStatus)}<br/>Production: {pretty(selected.productionStatus)}</p></section>
      {selected.profile && <section className="tailoring-measurements"><h3>Measurements · {selected.profile.name} ({selected.profile.unit})</h3><p>Profile updated {new Date(selected.profile.updatedAt).toLocaleDateString()}</p><dl>{Object.entries(selected.profile.measurements).map(([key, value]) => <div key={key}><dt>{pretty(key)}</dt><dd>{value} {selected.profile!.unit}</dd></div>)}</dl></section>}
      </div><div className="tailoring-status-controls"><label>Tailoring status<select value={selected.tailoringStatus} onChange={(event) => void updateStatus("tailoringStatus", event.target.value)}>{tailoringStatuses.map((value) => <option key={value} value={value}>{pretty(value)}</option>)}</select></label><label>Production status<select value={selected.productionStatus} onChange={(event) => void updateStatus("productionStatus", event.target.value)}>{productionStatuses.map((value) => <option key={value} value={value}>{pretty(value)}</option>)}</select></label></div>
      {(selected.referencePhotos.length > 0 || selected.profile?.photos.length) && <div className="tailoring-photos"><h3>Reference photos</h3><div>{[...selected.referencePhotos, ...(selected.profile?.photos ?? [])].map((photo) => <a key={photo.id} href={photo.imageUrl} target="_blank" rel="noreferrer"><Image src={photo.imageUrl} alt={photo.description ?? "Tailoring reference"} width={110} height={90} unoptimized/><span>{photo.description ?? "Open photo"}</span></a>)}</div></div>}
    </section></div>}
  </section>;
}

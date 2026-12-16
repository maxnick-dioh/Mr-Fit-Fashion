"use client";

import { useMemo, useState } from "react";

type Appointment = {
  id: string; name: string; email: string; phone: string; service: string;
  date: string; time: string; location: string; status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
  notes: string;
};

// Temporary presentation data. The current booking endpoint does not persist appointments.
const demoAppointments: Appointment[] = [
  { id: "APT-2026-1124", name: "Adebayo Okafor", email: "adebayo@example.com", phone: "+237 6 70 12 34 56", service: "Consultation", date: "2026-12-22", time: "09:00", location: "Douala Atelier", status: "CONFIRMED", notes: "Business suit fitting" },
  { id: "APT-2026-1123", name: "Chioma Nwosu", email: "chioma@example.com", phone: "+237 6 91 23 45 67", service: "Measurement", date: "2026-12-23", time: "14:30", location: "Douala Atelier", status: "PENDING", notes: "Wedding attire" },
  { id: "APT-2026-1122", name: "Emeka Uche", email: "emeka@example.com", phone: "+237 6 82 34 56 78", service: "Consultation", date: "2026-12-24", time: "11:00", location: "Video consultation", status: "CONFIRMED", notes: "Senator style" },
  { id: "APT-2026-1121", name: "Fatima Bello", email: "fatima@example.com", phone: "+237 6 73 45 67 89", service: "Fitting", date: "2026-12-27", time: "15:00", location: "Douala Atelier", status: "PENDING", notes: "Casual wear" },
  { id: "APT-2026-1120", name: "Tunde Adeyemi", email: "tunde@example.com", phone: "+237 6 84 56 78 90", service: "Measurement", date: "2026-12-29", time: "10:30", location: "Yaoundé Studio", status: "COMPLETED", notes: "Kids outfit" },
  { id: "APT-2026-1119", name: "Blessing Okeke", email: "blessing@example.com", phone: "+237 6 75 67 89 01", service: "Fitting", date: "2026-12-30", time: "16:00", location: "Douala Atelier", status: "CANCELLED", notes: "Evening gown" },
  { id: "APT-2026-1118", name: "Amara Eze", email: "amara@example.com", phone: "+237 6 96 78 90 12", service: "Wardrobe Consulting", date: "2027-01-03", time: "09:30", location: "Video consultation", status: "PENDING", notes: "Capsule wardrobe" },
  { id: "APT-2026-1117", name: "Kofi Mensah", email: "kofi@example.com", phone: "+237 6 87 89 01 23", service: "Consultation", date: "2027-01-05", time: "13:00", location: "Yaoundé Studio", status: "CONFIRMED", notes: "Traditional ceremony" },
];

const label = (value: string) => value.charAt(0) + value.slice(1).toLowerCase();
const dateLabel = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

function Trend({ gold = false }: { gold?: boolean }) {
  return <svg className={`appointment-trend${gold ? " gold" : ""}`} viewBox="0 0 100 32" aria-hidden="true"><path d="M2 27 17 24 28 26 42 17 53 20 65 11 77 14 89 5 98 3" fill="none" stroke="currentColor" strokeWidth="1.6"/><circle cx="98" cy="3" r="2" fill="currentColor"/></svg>;
}

export default function AppointmentManagement() {
  const [appointments, setAppointments] = useState(demoAppointments);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");
  const [service, setService] = useState("ALL");
  const [dateRange, setDateRange] = useState("ALL");
  const [sort, setSort] = useState("newest");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [current, setCurrent] = useState<Appointment | null>(null);
  const [editing, setEditing] = useState(false);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState("");
  const perPage = 6;
  const services = [...new Set(appointments.map((appointment) => appointment.service))];
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const duration = dateRange === "7" ? 7 : dateRange === "30" ? 30 : dateRange === "90" ? 90 : 0;
    const end = duration ? new Date(today.getTime() + duration * 86400000) : null;
    return appointments.filter((appointment) => {
      const appointmentDate = new Date(`${appointment.date}T00:00:00`);
      const matchDate = !end || (appointmentDate >= today && appointmentDate <= end);
      return (!needle || `${appointment.id} ${appointment.name} ${appointment.email}`.toLowerCase().includes(needle)) &&
        (status === "ALL" || appointment.status === status) && (service === "ALL" || appointment.service === service) && matchDate;
    }).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time) * (sort === "newest" ? -1 : 1));
  }, [appointments, query, status, service, dateRange, sort]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / perPage));
  const visible = filtered.slice((page - 1) * perPage, page * perPage);
  const confirmed = appointments.filter((item) => item.status === "CONFIRMED").length;
  const pending = appointments.filter((item) => item.status === "PENDING").length;
  const cancelled = appointments.filter((item) => item.status === "CANCELLED").length;
  const allVisibleSelected = visible.length > 0 && visible.every((item) => selectedIds.includes(item.id));

  function clearFilters() { setQuery(""); setStatus("ALL"); setService("ALL"); setDateRange("ALL"); setSort("newest"); setPage(1); }
  function exportCsv() {
    const rows = [["Appointment ID", "Customer", "Email", "Phone", "Service", "Date", "Time", "Location", "Status", "Notes"], ...filtered.map((item) => [item.id,item.name,item.email,item.phone,item.service,item.date,item.time,item.location,item.status,item.notes])];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "demo-appointments.csv"; anchor.click(); URL.revokeObjectURL(url);
  }
  function saveTemporary(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!current) return;
    const data = new FormData(event.currentTarget);
    const updated = { ...current, date: String(data.get("date")), time: String(data.get("time")), location: String(data.get("location")), status: String(data.get("status")) as Appointment["status"], notes: String(data.get("notes")) };
    setAppointments((items) => items.map((item) => item.id === updated.id ? updated : item));
    setCurrent(updated); setEditing(false); setNotice("Demo only: this edit is temporary and has not been saved to the database.");
  }
  const counts = [{ title: "Total Appointments", count: appointments.length, icon: "▦", tone: "dark" }, { title: "Confirmed", count: confirmed, icon: "◷", tone: "gold" }, { title: "Pending", count: pending, icon: "◉", tone: "dark" }, { title: "Cancelled", count: cancelled, icon: "×", tone: "gold" }];

  return <section className="admin-section-page appointments-page">
    <div className="appointments-banner"><div><p className="admin-eyebrow">LOUISO CULTURE · ATELIER</p><h1>Appointments Management</h1><p>Schedule, track and manage customer appointments.</p></div><span className="welcome-brand">Louiso Culture<small>Style. Quality. You.</small></span></div>
    <p className="appointments-demo-note">Demonstration data only · Changes are temporary and are not saved to the database.</p>
    <div className="appointments-stats">{counts.map((card, index) => <article className={`appointment-stat ${card.tone}`} key={card.title}><span className="appointment-stat-icon">{card.icon}</span><div><small>{card.title}</small><strong>{card.count}</strong><em>↑ {index === 0 ? "8.2" : index === 1 ? "5.4" : index === 2 ? "3.1" : "1.2"}% demo trend</em></div><Trend gold={card.tone === "gold"}/></article>)}</div>
    <div className="appointment-toolbar"><label className="appointment-search"><span aria-hidden="true">⌕</span><input aria-label="Search appointments" placeholder="Search by appointment ID or customer name..." value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }}/></label>
      <select aria-label="Filter by status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option value="ALL">All Statuses</option>{["PENDING","CONFIRMED","COMPLETED","CANCELLED"].map((item) => <option key={item} value={item}>{label(item)}</option>)}</select>
      <select aria-label="Filter by service" value={service} onChange={(event) => { setService(event.target.value); setPage(1); }}><option value="ALL">All Services</option>{services.map((item) => <option key={item}>{item}</option>)}</select>
      <select aria-label="Filter by date" value={dateRange} onChange={(event) => { setDateRange(event.target.value); setPage(1); }}><option value="ALL">All Dates</option><option value="7">Next 7 Days</option><option value="30">Next 30 Days</option><option value="90">Next 90 Days</option></select>
      <select className="appointment-sort" aria-label="Sort by date" value={sort} onChange={(event) => setSort(event.target.value)}><option value="newest">Newest First</option><option value="oldest">Oldest First</option></select>
      <button className="customer-button clear" onClick={clearFilters}>↻ Clear Filters</button><button className="customer-button export" onClick={exportCsv}>↓ Export Appointments</button></div>
    {selectedIds.length > 0 && <div className="appointment-selection">{selectedIds.length} selected <button onClick={() => setSelectedIds([])}>Clear selection</button></div>}
    <div className="appointments-table-wrap"><table className="appointments-table"><thead><tr><th><input type="checkbox" aria-label="Select all visible appointments" checked={allVisibleSelected} onChange={(event) => setSelectedIds((ids) => event.target.checked ? [...new Set([...ids, ...visible.map((item) => item.id)])] : ids.filter((id) => !visible.some((item) => item.id === id)))}/></th><th>Appointment ID</th><th>Customer</th><th>Service Type</th><th>Date &amp; Time</th><th>Location</th><th>Status</th><th>Notes</th><th>Actions</th></tr></thead><tbody>
      {visible.map((item) => <tr key={item.id}><td data-label="Select"><input type="checkbox" aria-label={`Select ${item.id}`} checked={selectedIds.includes(item.id)} onChange={(event) => setSelectedIds((ids) => event.target.checked ? [...ids,item.id] : ids.filter((id) => id !== item.id))}/></td><td data-label="Appointment ID"><strong>{item.id}</strong></td><td data-label="Customer"><strong>{item.name}</strong><small>{item.email}</small></td><td data-label="Service"><span className={`appointment-service ${item.service.toLowerCase().replaceAll(" ","-")}`}>{item.service}</span></td><td data-label="Date & time"><strong>{dateLabel(item.date)}</strong><small>{new Date(`2000-01-01T${item.time}`).toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" })}</small></td><td data-label="Location">{item.location}</td><td data-label="Status"><span className={`appointment-status ${item.status.toLowerCase()}`}>{label(item.status)}</span></td><td data-label="Notes">{item.notes}</td><td data-label="Actions"><div className="appointment-actions"><button aria-label={`View ${item.id}`} onClick={() => { setCurrent(item); setEditing(false); setNotice(""); }}>◉</button><button aria-label={`Edit ${item.id}`} onClick={() => { setCurrent(item); setEditing(true); setNotice(""); }}>✎</button><div className="appointment-more-wrap"><button aria-label={`More actions for ${item.id}`} aria-expanded={menuId === item.id} onClick={() => setMenuId(menuId === item.id ? null : item.id)}>⋯</button>{menuId === item.id && <div className="appointment-more-menu"><button onClick={() => { setCurrent(item); setEditing(false); setMenuId(null); }}>View details</button><button onClick={() => { setCurrent(item); setEditing(true); setMenuId(null); }}>Edit appointment</button><button onClick={() => { navigator.clipboard?.writeText(item.id); setNotice(`Copied ${item.id}`); setMenuId(null); }}>Copy appointment ID</button></div>}</div></div></td></tr>)}
      {!visible.length && <tr><td colSpan={9} className="appointment-empty">No demonstration appointments match your filters.</td></tr>}
    </tbody></table></div>
    <div className="appointment-pagination"><span>Showing {filtered.length ? (page - 1) * perPage + 1 : 0}–{Math.min(page * perPage, filtered.length)} of {filtered.length} demonstration appointments</span><div><button aria-label="Previous page" disabled={page <= 1} onClick={() => setPage(page - 1)}>‹</button>{Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => <button key={number} className={page === number ? "active" : ""} onClick={() => setPage(number)}>{number}</button>)}<button aria-label="Next page" disabled={page >= pageCount} onClick={() => setPage(page + 1)}>›</button></div></div>
    {current && <div className="appointment-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCurrent(null); }}><section className="appointment-modal" role="dialog" aria-modal="true" aria-labelledby="appointment-modal-title"><header><div><small>DEMONSTRATION APPOINTMENT</small><h2 id="appointment-modal-title">{editing ? "Edit Appointment" : current.id}</h2><p>{current.name} · {current.service}</p></div><button className="appointment-modal-close" onClick={() => setCurrent(null)} aria-label="Close">×</button></header>
      {notice && <p className="appointment-notice" role="status">{notice}</p>}
      {editing ? <form className="appointment-edit-form" onSubmit={saveTemporary}><label>Date<input type="date" name="date" value={current.date} onChange={(event) => setCurrent({ ...current,date:event.target.value })} required/></label><label>Time<input type="time" name="time" value={current.time} onChange={(event) => setCurrent({ ...current,time:event.target.value })} required/></label><label>Location<input name="location" value={current.location} onChange={(event) => setCurrent({ ...current,location:event.target.value })}/></label><label>Status<select name="status" value={current.status} onChange={(event) => setCurrent({ ...current,status:event.target.value as Appointment["status"] })}>{["PENDING","CONFIRMED","COMPLETED","CANCELLED"].map((item) => <option key={item} value={item}>{label(item)}</option>)}</select></label><label className="full">Notes<textarea name="notes" rows={3} value={current.notes} onChange={(event) => setCurrent({ ...current,notes:event.target.value })}/></label><div className="appointment-form-actions"><button type="button" className="customer-button clear" onClick={() => setEditing(false)}>Cancel</button><button className="customer-button export" type="submit">Save temporary edit</button></div></form> : <div className="appointment-details"><dl><div><dt>Customer</dt><dd>{current.name}</dd></div><div><dt>Email</dt><dd><a href={`mailto:${current.email}`}>{current.email}</a></dd></div><div><dt>Phone</dt><dd><a href={`tel:${current.phone}`}>{current.phone}</a></dd></div><div><dt>Appointment type</dt><dd>{current.service}</dd></div><div><dt>Date &amp; time</dt><dd>{dateLabel(current.date)} · {current.time}</dd></div><div><dt>Location</dt><dd>{current.location}</dd></div><div><dt>Status</dt><dd><span className={`appointment-status ${current.status.toLowerCase()}`}>{label(current.status)}</span></dd></div><div className="full"><dt>Customer notes</dt><dd>{current.notes || "No notes"}</dd></div></dl><div className="appointment-form-actions"><button className="customer-button clear" onClick={() => setCurrent(null)}>Close</button><button className="customer-button export" onClick={() => setEditing(true)}>Edit appointment</button></div></div>}
    </section></div>}
  </section>;
}

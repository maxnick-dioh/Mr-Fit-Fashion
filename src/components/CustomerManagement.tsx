"use client";

import { useMemo, useState } from "react";
import type { FormEvent } from "react";

type Payment = { id: string; amount: number; currency: string; status: string; method: string; refunds: { id: string; amount: number; status: string; reason: string | null }[] };
type CustomerOrder = { id: string; status: string; totalAmount: number; createdAt: string; items: { id: string; productName: string; quantity: number }[]; payments: Payment[] };
type CustomerAddress = { id: string; fullName: string; phone: string; country: string; region: string; city: string; street: string; postalCode: string | null; isDefault: boolean };
export type AdminCustomer = { id: string; fullName: string; email: string; phone: string | null; role: "CUSTOMER" | "ADMIN"; createdAt: string; orders: CustomerOrder[]; addresses: CustomerAddress[]; totalSpentXaf: number };

const VIP_THRESHOLD_XAF = 500_000;
const VIP_RULE = "VIP: at least XAF 500,000 in settled payments, less successful refunds. Active: at least one order in the last 90 days. New: registered in the last 30 days.";
const money = (amount: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "XAF", maximumFractionDigits: 0 }).format(amount);
const orderRef = (id: string) => `#${id.slice(-8).toUpperCase()}`;
const orderLabels: Record<string, string> = { PENDING: "Pending", CONFIRMED: "Confirmed", PROCESSING: "Processing", READY: "Ready", SHIPPED: "Shipped", DELIVERED: "Delivered", CANCELLED: "Cancelled" };

function Icon({ name }: { name: "people" | "active" | "crown" | "new" | "search" | "download" | "eye" | "edit" | "close" | "mail" | "phone" | "bag" | "pin" | "chevron" }) {
  const paths = {
    people: <><path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" /><circle cx="9.5" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    active: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>, crown: <><path d="m2 8 5 4 5-7 5 7 5-4-2 12H4L2 8Z" /><path d="M5 16h14" /></>, new: <><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.5" /><path d="m16 16 5 5" /></>, download: <><path d="M12 3v12m-5-5 5 5 5-5M4 20h16" /></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>, edit: <><path d="m4 16-.8 4.8L8 20l11-11-4-4L4 16Z" /><path d="m13.5 6.5 4 4" /></>,
    close: <path d="m6 6 12 12M18 6 6 18" />, mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>, phone: <path d="M5 3h4l2 5-3 2a15 15 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z" />,
    bag: <><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>, pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>, chevron: <path d="m7 10 5 5 5-5" />,
  };
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function netSpend(customer: AdminCustomer) {
  return customer.totalSpentXaf;
}
function initials(name: string) { return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("") || "LC"; }
function latestOrder(customer: AdminCustomer) { return customer.orders[0] ?? null; }
function recentActivity(customer: AdminCustomer) { const latest = latestOrder(customer); return Boolean(latest && Date.now() - new Date(latest.createdAt).getTime() <= 90 * 86400000); }

export default function CustomerManagement({ customers: initialCustomers }: { customers: AdminCustomer[] }) {
  const [customers, setCustomers] = useState(initialCustomers);
  const [query, setQuery] = useState("");
  const [registration, setRegistration] = useState("all");
  const [activity, setActivity] = useState("all");
  const [history, setHistory] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AdminCustomer | null>(null);
  const [editing, setEditing] = useState<AdminCustomer | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const pageSize = 6;
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const now = Date.now();
    const days = registration === "all" ? null : Number(registration);
    return customers.filter((customer) => {
      const matchesSearch = !needle || `${customer.fullName} ${customer.email} ${customer.phone ?? ""}`.toLowerCase().includes(needle);
      const matchesDate = days === null || now - new Date(customer.createdAt).getTime() <= days * 86400000;
      const active = recentActivity(customer);
      const matchesActivity = activity === "all" || (activity === "active" ? active : !active);
      const matchesHistory = history === "all" || (history === "orders" ? customer.orders.length > 0 : customer.orders.length === 0);
      return matchesSearch && matchesDate && matchesActivity && matchesHistory;
    }).sort((a, b) => sort === "oldest" ? new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime() : sort === "spend" ? netSpend(b) - netSpend(a) : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [customers, query, registration, activity, history, sort]);
  const current = filtered.slice((page - 1) * pageSize, page * pageSize);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const now = Date.now();
  const activeCount = customers.filter(recentActivity).length;
  const newCount = customers.filter((customer) => now - new Date(customer.createdAt).getTime() <= 30 * 86400000).length;
  const vipCount = customers.filter((customer) => netSpend(customer) >= VIP_THRESHOLD_XAF).length;

  function clearFilters() { setQuery(""); setRegistration("all"); setActivity("all"); setHistory("all"); setSort("newest"); setPage(1); setNotice("Filters cleared."); }
  function exportCustomers() {
    const headers = ["Customer", "Email", "Phone", "Role", "Registered", "Orders", "Net spend (XAF)", "Last order", "Recent purchase activity", "VIP"];
    const rows = filtered.map((customer) => [customer.fullName, customer.email, customer.phone ?? "", customer.role, new Date(customer.createdAt).toISOString(), customer.orders.length, netSpend(customer), latestOrder(customer) ? new Date(latestOrder(customer)!.createdAt).toISOString() : "", recentActivity(customer) ? "Active" : "Inactive", netSpend(customer) >= VIP_THRESHOLD_XAF ? "Yes" : "No"]);
    const quote = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
    const url = URL.createObjectURL(new Blob([`\uFEFF${[headers, ...rows].map((row) => row.map(quote).join(",")).join("\r\n")}`], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "louiso-culture-customers.csv"; link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function beginEdit(customer: AdminCustomer) { setEditing(customer); setNameInput(customer.fullName); setPhoneInput(customer.phone ?? ""); setNotice(""); }
  async function saveCustomer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!editing) return;
    if (nameInput.trim() !== editing.fullName || phoneInput.trim() !== (editing.phone ?? "")) {
      if (!window.confirm(`Save the updated name and phone number for ${editing.fullName}?`)) return;
    }
    setSaving(true); setNotice("");
    try {
      const response = await fetch(`/api/admin/customers/${editing.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fullName: nameInput, phone: phoneInput || null }) });
      const result = await response.json(); if (!response.ok) throw new Error(result.message ?? "Unable to update customer.");
      const updated = { ...editing, fullName: result.customer.fullName as string, phone: result.customer.phone as string | null };
      setCustomers((currentCustomers) => currentCustomers.map((customer) => customer.id === updated.id ? updated : customer));
      setSelected((currentCustomer) => currentCustomer?.id === updated.id ? updated : currentCustomer);
      setEditing(null); setNotice("Customer details updated.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Unable to update customer."); }
    finally { setSaving(false); }
  }
  const statusLabel = (customer: AdminCustomer) => recentActivity(customer) ? "Active" : "Inactive";

  return <section className="admin-section-page customers-page">
    <header className="product-banner customers-banner"><div><p className="admin-eyebrow">LOUISO CULTURE · RELATIONSHIPS</p><h1>Customers Management</h1><p>Manage customer accounts, relationships and purchase activity.</p></div><span className="product-wordmark">Louiso Culture<small>Style. Quality. You.</small></span></header>
    <div className="customer-summary" aria-label="Customer summary">
      <article className="customer-stat dark"><span><Icon name="people" /></span><div><small>Total customers</small><strong>{customers.length.toLocaleString()}</strong><em>Customer accounts</em></div></article>
      <article className="customer-stat gold"><span><Icon name="active" /></span><div><small>Active customers</small><strong>{activeCount.toLocaleString()}</strong><em>Ordered in the past 90 days</em></div></article>
      <article className="customer-stat dark"><span><Icon name="crown" /></span><div><small>VIP customers</small><strong>{vipCount.toLocaleString()}</strong><em>Net settled spend ≥ XAF 500K</em></div></article>
      <article className="customer-stat gold"><span><Icon name="new" /></span><div><small>New customers</small><strong>{newCount.toLocaleString()}</strong><em>Registered in the past 30 days</em></div></article>
    </div>
    <section className="admin-panel customers-panel">
      <div className="customer-toolbar"><label className="customer-search"><Icon name="search" /><span className="admin-sr-only">Search by name, email, or phone number</span><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Search name, email or phone" /></label>
        <label className="customer-filter"><span className="admin-sr-only">Registration date</span><select value={registration} onChange={(event) => { setRegistration(event.target.value); setPage(1); }}><option value="all">All registration dates</option><option value="30">Joined in last 30 days</option><option value="90">Joined in last 90 days</option><option value="365">Joined in last year</option></select></label>
        <label className="customer-filter"><span className="admin-sr-only">Customer activity</span><select value={activity} onChange={(event) => { setActivity(event.target.value); setPage(1); }}><option value="all">All activity</option><option value="active">Recent purchase</option><option value="inactive">No order in 90 days</option></select></label>
        <label className="customer-filter"><span className="admin-sr-only">Order history</span><select value={history} onChange={(event) => { setHistory(event.target.value); setPage(1); }}><option value="all">All order history</option><option value="orders">Has orders</option><option value="none">No orders</option></select></label>
        <label className="customer-filter"><span className="admin-sr-only">Sort customers</span><select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="spend">Highest spending</option></select></label>
        <button type="button" className="customer-button clear" onClick={clearFilters}>Clear filters</button><button type="button" className="customer-button export" onClick={exportCustomers}><Icon name="download" />Export customers</button>
      </div>
      <p className="customer-definition">{VIP_RULE} Customer status shows recent purchase activity; the account model has no active/inactive flag.</p>
      {notice && <p className="customer-notice" role="status">{notice}</p>}
      <div className="customers-table-wrap"><table className="customers-table"><thead><tr><th>Customer</th><th>Email</th><th>Phone</th><th>Role</th><th>Orders</th><th>Total spent</th><th>Activity</th><th>Joined</th><th>Last order</th><th>Actions</th></tr></thead><tbody>
        {current.map((customer) => { const last = latestOrder(customer); const isVip = netSpend(customer) >= VIP_THRESHOLD_XAF; return <tr key={customer.id}>
          <td data-label="Customer"><div className="customer-identity"><span className="customer-avatar">{initials(customer.fullName)}</span><div><strong>{customer.fullName}</strong><small>{isVip ? "VIP customer" : "Customer account"}</small></div></div></td>
          <td data-label="Email"><a className="customer-contact" href={`mailto:${customer.email}`}><span className="customer-email-text">{customer.email}</span></a></td>
          <td data-label="Phone">{customer.phone ? <a className="customer-contact" href={`tel:${customer.phone}`}>{customer.phone}</a> : <span className="customer-muted">Not provided</span>}</td>
          <td data-label="Role"><div className="customer-role-group"><span className="customer-role">{customer.role === "ADMIN" ? "Admin" : "Customer"}</span>{isVip && <span className="customer-vip-tag">VIP</span>}</div></td>
          <td data-label="Orders" className="customer-orders-count">{customer.orders.length}</td><td data-label="Total spent" className="customer-spend">{money(netSpend(customer))}</td>
          <td data-label="Activity"><span className={`customer-activity ${recentActivity(customer) ? "active" : "inactive"}`}><i />{statusLabel(customer)}</span></td>
          <td data-label="Joined" className="customer-date">{new Date(customer.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</td>
          <td data-label="Last order" className="customer-date">{last ? new Date(last.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : <span className="customer-muted">None</span>}</td>
          <td data-label="Actions"><div className="customer-actions"><button type="button" aria-label={`View ${customer.fullName}`} title="View customer profile" onClick={() => setSelected(customer)}><Icon name="eye" /></button><button type="button" aria-label={`Edit ${customer.fullName}`} title="Edit name and phone" onClick={() => beginEdit(customer)}><Icon name="edit" /></button><a href={`mailto:${customer.email}`} aria-label={`Email ${customer.fullName}`} title="Contact by email"><Icon name="mail" /></a></div></td>
        </tr>; })}
        {!current.length && <tr><td colSpan={10}><div className="customers-empty"><span><Icon name="people" /></span><strong>{customers.length ? "No customers match these filters" : "No customer accounts yet"}</strong><p>{customers.length ? "Try a different search or clear some filters." : "Customer accounts will appear here when they register."}</p></div></td></tr>}
      </tbody></table></div>
      <footer className="customers-pagination"><span>Showing {filtered.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filtered.length)} of {filtered.length.toLocaleString()} customers</span><div><button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>‹</button><span>{page} / {pages}</span><button type="button" aria-label="Next page" disabled={page >= pages} onClick={() => setPage((value) => value + 1)}>›</button></div></footer>
    </section>
    {selected && <div className="customer-panel-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}><aside className="customer-detail-panel" role="dialog" aria-modal="true" aria-labelledby="customer-detail-heading"><header><div><p className="admin-eyebrow">CUSTOMER PROFILE</p><h2 id="customer-detail-heading">{selected.fullName}</h2></div><button type="button" aria-label="Close customer profile" onClick={() => setSelected(null)}><Icon name="close" /></button></header><div className="customer-detail-scroll"><div className="customer-profile-hero"><span className="customer-avatar large">{initials(selected.fullName)}</span><div><strong>{selected.fullName}</strong><span>{selected.role === "ADMIN" ? "Administrator" : "Customer"} · {statusLabel(selected)} purchase activity</span><span>Joined {new Date(selected.createdAt).toLocaleDateString()}</span></div></div><section className="customer-detail-section"><div className="customer-section-title"><h3>Personal information</h3><button type="button" onClick={() => beginEdit(selected)}><Icon name="edit" />Edit</button></div><div className="customer-info-line"><Icon name="mail" /><a href={`mailto:${selected.email}`}>{selected.email}</a></div><div className="customer-info-line"><Icon name="phone" />{selected.phone ? <a href={`tel:${selected.phone}`}>{selected.phone}</a> : <span>Phone not provided</span>}</div><div className="customer-metrics-inline"><span><strong>{selected.orders.length}</strong>Total orders</span><span><strong>{money(netSpend(selected))}</strong>Net spend</span><span><strong>{selected.orders[0] ? new Date(selected.orders[0].createdAt).toLocaleDateString() : "—"}</strong>Most recent order</span></div></section><section className="customer-detail-section"><h3>Order history <span>{selected.orders.length}</span></h3>{selected.orders.length ? <div className="customer-order-list">{selected.orders.map((order) => <article key={order.id}><div className="customer-order-heading"><div><strong>{orderRef(order.id)}</strong><small>{new Date(order.createdAt).toLocaleString()}</small></div><span className={`customer-order-status order-${order.status.toLowerCase()}`}>{orderLabels[order.status] ?? order.status}</span></div><ul>{order.items.map((item) => <li key={item.id}>{item.productName}<span>× {item.quantity}</span></li>)}</ul><div className="customer-order-footer"><span>{order.payments.map((payment) => payment.status.replaceAll("_", " ").toLowerCase()).join(", ") || "No payment record"}</span><strong>{money(order.totalAmount)}</strong></div></article>)}</div> : <p className="customer-no-data">No orders recorded.</p>}</section><section className="customer-detail-section"><h3>Saved addresses <span>{selected.addresses.length}</span></h3>{selected.addresses.length ? <div className="customer-address-list">{selected.addresses.map((address) => <article key={address.id}><div><Icon name="pin" /><strong>{address.fullName}</strong>{address.isDefault && <em>Default</em>}</div><p>{address.street}, {address.city}{address.postalCode ? ` ${address.postalCode}` : ""}</p><p>{address.region}, {address.country}</p><small>{address.phone}</small></article>)}</div> : <p className="customer-no-data">No saved addresses.</p>}</section><section className="customer-detail-section"><h3>Customer activity</h3><p className="customer-rule-note">{VIP_RULE}</p></section></div><footer><a className="customer-button clear" href={`mailto:${selected.email}`}><Icon name="mail" />Contact customer</a><button type="button" className="customer-button export" onClick={() => setSelected(null)}>Done</button></footer></aside></div>}
    {editing && <div className="customer-edit-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) setEditing(null); }}><section className="customer-edit-dialog" role="dialog" aria-modal="true" aria-labelledby="customer-edit-heading"><header><div><p className="admin-eyebrow">CUSTOMER ACCOUNT</p><h2 id="customer-edit-heading">Edit customer</h2></div><button type="button" aria-label="Close edit form" disabled={saving} onClick={() => setEditing(null)}><Icon name="close" /></button></header><form onSubmit={saveCustomer}><label>Full name<input required minLength={2} maxLength={100} value={nameInput} onChange={(event) => setNameInput(event.target.value)} /></label><label>Email address<input type="email" value={editing.email} readOnly /><small>Email changes require a verification flow that this app does not currently provide.</small></label><label>Phone number<input maxLength={30} type="tel" value={phoneInput} onChange={(event) => setPhoneInput(event.target.value)} /></label><p className="customer-rule-note">Passwords and account status cannot be changed here. The current user model has no active/inactive account field.</p><footer><button type="button" className="customer-button clear" disabled={saving} onClick={() => setEditing(null)}>Cancel</button><button type="submit" className="customer-button export" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button></footer></form></section></div>}
  </section>;
}

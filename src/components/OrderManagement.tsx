"use client";

import { useMemo, useState } from "react";

type OrderStatus = "PENDING" | "CONFIRMED" | "PROCESSING" | "READY" | "SHIPPED" | "DELIVERED" | "CANCELLED";
type PaymentMethod = "MTN_MOBILE_MONEY" | "ORANGE_MONEY" | "BANK_CARD";
type ShippingStatus = "PENDING" | "PROCESSING" | "SHIPPED" | "IN_TRANSIT" | "DELIVERED" | "FAILED" | "RETURNED";
export type AdminOrder = {
  id: string; totalAmount: number; status: OrderStatus; createdAt: string; updatedAt: string;
  user: { fullName: string; email: string; phone: string | null };
  items: { id: string; productName: string; quantity: number; unitPrice: number; selectedSize: string | null; selectedColor: string | null; image: string | null }[];
  payments: { id: string; amount: number; currency: string; status: string; method: PaymentMethod; createdAt: string; refunds: { id: string; amount: number; status: string; reason: string | null; createdAt: string }[] }[];
  shipment: { trackingNumber: string | null; carrier: string | null; status: ShippingStatus; shippedAt: string | null; deliveredAt: string | null } | null;
  shippingAddress: { fullName: string; phone: string; country: string; region: string; city: string; street: string; postalCode: string | null } | null;
};

const methods: Record<PaymentMethod, string> = { MTN_MOBILE_MONEY: "MTN Mobile Money", ORANGE_MONEY: "Orange Money", BANK_CARD: "Bank card" };
const orderLabels: Record<OrderStatus, string> = { PENDING: "Pending", CONFIRMED: "Confirmed", PROCESSING: "Processing", READY: "Ready", SHIPPED: "Shipped", DELIVERED: "Delivered", CANCELLED: "Cancelled" };
const shippingLabels: Record<ShippingStatus, string> = { PENDING: "Not shipped", PROCESSING: "Preparing", SHIPPED: "Shipped", IN_TRANSIT: "In transit", DELIVERED: "Delivered", FAILED: "Delivery issue", RETURNED: "Returned" };
const refundCount = (order: AdminOrder) => order.payments.reduce((sum, payment) => sum + payment.refunds.filter((refund) => refund.status !== "CANCELLED").length, 0);
const paidMethod = (order: AdminOrder) => order.payments.find((payment) => payment.status === "SUCCEEDED")?.method ?? order.payments[0]?.method ?? null;
const paymentLabel = (order: AdminOrder) => { const method = paidMethod(order); return method ? methods[method] : "Unrecorded"; };
const orderCode = (id: string) => `#${id.slice(-8).toUpperCase()}`;
const money = (amount: number, currency = "XAF") => new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: currency === "XAF" ? 0 : 2 }).format(amount);

function Icon({ name }: { name: "bag" | "check" | "clock" | "refund" | "search" | "download" | "eye" | "copy" | "close" | "truck" }) {
  const paths = {
    bag: <><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>, check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>, refund: <><path d="M9 14 4 9l5-5" /><path d="M4 9h9a7 7 0 1 1 0 14h-2" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.5" /><path d="m16 16 5 5" /></>, download: <><path d="M12 3v12m-5-5 5 5 5-5M4 20h16" /></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
    copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>,
    close: <path d="m6 6 12 12M18 6 6 18" />, truck: <><path d="M3 6h11v12H3zM14 10h4l3 3v5h-7z" /><circle cx="7.5" cy="19" r="1.5" /><circle cx="18" cy="19" r="1.5" /></>,
  };
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function StatusPill({ status }: { status: OrderStatus }) { return <span className={`order-status status-${status.toLowerCase()}`}><i />{orderLabels[status]}</span>; }
function ShippingPill({ order }: { order: AdminOrder }) {
  const status = order.shipment?.status;
  return <span className={`shipping-status${status ? ` shipping-${status.toLowerCase()}` : " shipping-none"}`}><i />{status ? shippingLabels[status] : "Not shipped"}</span>;
}

export default function OrderManagement({ orders: initialOrders }: { orders: AdminOrder[] }) {
  const [orders] = useState(initialOrders);
  const [range, setRange] = useState("30");
  const [tab, setTab] = useState("ALL");
  const [method, setMethod] = useState("ALL");
  const [shipping, setShipping] = useState("ALL");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AdminOrder | null>(null);
  const [notice, setNotice] = useState("");
  const pageSize = 5;
  const since = useMemo(() => range === "all" ? null : Date.now() - Number(range) * 24 * 60 * 60 * 1000, [range]);
  const ranged = useMemo(() => orders.filter((order) => since === null || new Date(order.createdAt).getTime() >= since), [orders, since]);
  const counts = useMemo(() => ({
    all: ranged.length,
    pending: ranged.filter((order) => order.status === "PENDING" || order.status === "CONFIRMED").length,
    processing: ranged.filter((order) => ["PROCESSING", "READY"].includes(order.status)).length,
    shipped: ranged.filter((order) => order.status === "SHIPPED").length,
    delivered: ranged.filter((order) => order.status === "DELIVERED").length,
    cancelled: ranged.filter((order) => order.status === "CANCELLED").length,
  }), [ranged]);
  const filtered = useMemo(() => ranged.filter((order) => {
    const matchesTab = tab === "ALL" || (tab === "PENDING" ? ["PENDING", "CONFIRMED"].includes(order.status) : tab === "PROCESSING" ? ["PROCESSING", "READY"].includes(order.status) : order.status === tab);
    const matchesMethod = method === "ALL" || order.payments.some((payment) => payment.method === method);
    const matchesShipping = shipping === "ALL" || (shipping === "NONE" ? !order.shipment : order.shipment?.status === shipping);
    const needle = query.trim().toLowerCase();
    const matchesQuery = !needle || `${order.id} ${orderCode(order.id)} ${order.user.fullName} ${order.user.email}`.toLowerCase().includes(needle);
    return matchesTab && matchesMethod && matchesShipping && matchesQuery;
  }), [ranged, tab, method, shipping, query]);
  const current = filtered.slice((page - 1) * pageSize, page * pageSize);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const completed = ranged.filter((order) => order.status === "DELIVERED").length;
  const pending = ranged.filter((order) => order.status === "PENDING" || order.status === "CONFIRMED").length;
  const refunds = ranged.reduce((sum, order) => sum + refundCount(order), 0);

  function exportOrders() {
    const headers = ["Order ID", "Customer", "Email", "Total", "Currency", "Payment method", "Payment status", "Order status", "Shipping status", "Created at", "Refunds"];
    const rows = filtered.map((order) => { const payment = order.payments.find((item) => item.status === "SUCCEEDED") ?? order.payments[0]; return [orderCode(order.id), order.user.fullName, order.user.email, order.totalAmount, payment?.currency ?? "XAF", payment ? methods[payment.method] : "Unrecorded", payment?.status ?? "UNRECORDED", orderLabels[order.status], order.shipment ? shippingLabels[order.shipment.status] : "Not shipped", new Date(order.createdAt).toISOString(), refundCount(order)]; });
    const quote = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
    const csv = [headers, ...rows].map((line) => line.map(quote).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "louiso-culture-orders.csv"; link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function clearFilters() { setTab("ALL"); setMethod("ALL"); setShipping("ALL"); setQuery(""); setPage(1); setNotice("Filters cleared."); }
  async function copyId(order: AdminOrder) {
    try { await navigator.clipboard.writeText(orderCode(order.id)); setNotice(`${orderCode(order.id)} copied.`); }
    catch { setNotice("Clipboard access is unavailable in this browser."); }
  }

  return <section className="admin-section-page orders-page">
    <header className="product-banner orders-banner"><div><p className="admin-eyebrow">LOUISO CULTURE · FULFILMENT</p><h1>Orders Management</h1><p>Track and manage customer orders.</p></div><span className="product-wordmark">Louiso Culture<small>Style. Quality. You.</small></span></header>
    <div className="order-summary" aria-label="Order summary">
      <article className="order-stat dark"><span className="order-stat-icon"><Icon name="bag" /></span><div><small>Total orders</small><strong>{ranged.length.toLocaleString()}</strong><span>In the selected period</span></div></article>
      <article className="order-stat gold"><span className="order-stat-icon"><Icon name="check" /></span><div><small>Completed orders</small><strong>{completed.toLocaleString()}</strong><span>Delivered successfully</span></div></article>
      <article className="order-stat dark"><span className="order-stat-icon"><Icon name="clock" /></span><div><small>Pending orders</small><strong>{pending.toLocaleString()}</strong><span>Awaiting fulfilment</span></div></article>
      <article className="order-stat gold"><span className="order-stat-icon"><Icon name="refund" /></span><div><small>Refunds</small><strong>{refunds.toLocaleString()}</strong><span>Recorded refund requests</span></div></article>
    </div>
    <section className="admin-panel orders-panel">
      <div className="orders-toolbar-top"><div className="order-tabs" aria-label="Filter by order status">{[["ALL", "All orders", counts.all], ["PENDING", "Pending", counts.pending], ["PROCESSING", "Processing", counts.processing], ["SHIPPED", "Shipped", counts.shipped], ["DELIVERED", "Delivered", counts.delivered], ["CANCELLED", "Cancelled", counts.cancelled]].map(([value, label, count]) => <button type="button" key={value} className={tab === value ? "selected" : ""} onClick={() => { setTab(String(value)); setPage(1); }}>{label}<span>{count}</span></button>)}</div>
      <label className="order-range"><span>Date range</span><select value={range} onChange={(event) => { setRange(event.target.value); setPage(1); }}><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option><option value="365">Last 12 months</option><option value="all">All time</option></select></label></div>
      <div className="orders-toolbar"><label className="orders-search"><Icon name="search" /><span className="admin-sr-only">Search order ID or customer</span><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Search order ID or customer" /></label>
        <label className="orders-filter"><span className="admin-sr-only">Payment method</span><select value={method} onChange={(event) => { setMethod(event.target.value); setPage(1); }}><option value="ALL">All payment methods</option>{Object.entries(methods).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label className="orders-filter"><span className="admin-sr-only">Shipping status</span><select value={shipping} onChange={(event) => { setShipping(event.target.value); setPage(1); }}><option value="ALL">All shipping statuses</option><option value="NONE">Not shipped</option>{Object.entries(shippingLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <button type="button" className="order-button clear" onClick={clearFilters}>Clear filters</button><button type="button" className="order-button export" onClick={exportOrders}><Icon name="download" />Export orders</button>
      </div>
      {notice && <p className="orders-notice" role="status">{notice}</p>}
      <div className="orders-table-wrap"><table className="orders-table"><thead><tr><th>Order</th><th>Customer</th><th>Amount</th><th>Payment method</th><th>Status</th><th>Shipping</th><th>Date</th><th>Actions</th></tr></thead><tbody>
        {current.map((order) => { const payment = order.payments.find((item) => item.status === "SUCCEEDED") ?? order.payments[0]; const currency = payment?.currency ?? "XAF"; return <tr key={order.id}>
          <td data-label="Order"><div className="order-id-cell">{order.items[0]?.image ? <img src={order.items[0].image!} alt="" /> : <span className="order-image-empty"><Icon name="bag" /></span>}<div><strong>{orderCode(order.id)}</strong><small>{order.items.length} {order.items.length === 1 ? "item" : "items"}</small></div></div></td>
          <td data-label="Customer"><div className="order-customer"><strong>{order.user.fullName}</strong><small>{order.user.email}</small></div></td>
          <td data-label="Amount" className="order-amount">{money(order.totalAmount, currency)}</td>
          <td data-label="Payment"><span className={`payment-method method-${paidMethod(order)?.toLowerCase() ?? "none"}`}><i>{paidMethod(order) === "MTN_MOBILE_MONEY" ? "M" : paidMethod(order) === "ORANGE_MONEY" ? "O" : paidMethod(order) === "BANK_CARD" ? "▰" : "—"}</i>{paymentLabel(order)}</span>{payment && <small className={`payment-state pay-${payment.status.toLowerCase()}`}>{payment.status.replaceAll("_", " ").toLowerCase()}</small>}</td>
          <td data-label="Status"><StatusPill status={order.status} /></td><td data-label="Shipping"><ShippingPill order={order} /></td>
          <td data-label="Date" className="order-date">{new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}<small>{new Date(order.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}</small></td>
          <td data-label="Actions"><div className="order-actions"><button type="button" aria-label={`View ${orderCode(order.id)}`} title="View order details" onClick={() => setSelected(order)}><Icon name="eye" /></button><button type="button" aria-label={`Copy ${orderCode(order.id)}`} title="Copy order number" onClick={() => void copyId(order)}><Icon name="copy" /></button><button type="button" aria-label={`Open details for ${orderCode(order.id)}`} title="Order details" onClick={() => setSelected(order)}><Icon name="truck" /></button></div></td>
        </tr>; })}
        {!current.length && <tr><td colSpan={8}><div className="orders-empty"><span><Icon name="bag" /></span><strong>{orders.length ? "No orders match these filters" : "No orders have been recorded yet"}</strong><p>{orders.length ? "Try another date range or filter." : "New customer orders will appear here."}</p></div></td></tr>}
      </tbody></table></div>
      <footer className="orders-pagination"><span>Showing {filtered.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filtered.length)} of {filtered.length.toLocaleString()} orders</span><div><button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>‹</button><span>{page} / {pageCount}</span><button type="button" aria-label="Next page" disabled={page >= pageCount} onClick={() => setPage((value) => value + 1)}>›</button></div></footer>
    </section>
    {selected && <div className="order-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}><section className="order-modal" role="dialog" aria-modal="true" aria-labelledby="order-detail-title"><header><div><p className="admin-eyebrow">ORDER DETAILS</p><h2 id="order-detail-title">{orderCode(selected.id)}</h2></div><button type="button" aria-label="Close order details" onClick={() => setSelected(null)}><Icon name="close" /></button></header><div className="order-detail-body"><div className="order-detail-top"><StatusPill status={selected.status} /><span>Placed {new Date(selected.createdAt).toLocaleString()}</span></div><section className="order-detail-section"><h3>Items</h3>{selected.items.map((item) => <div className="order-detail-item" key={item.id}>{item.image ? <img src={item.image} alt="" /> : <span><Icon name="bag" /></span>}<div><strong>{item.productName}</strong><small>{[item.selectedSize, item.selectedColor].filter(Boolean).join(" · ") || "Standard option"} · Qty {item.quantity}</small></div><b>{money(item.unitPrice * item.quantity, selected.payments[0]?.currency ?? "XAF")}</b></div>)}<div className="order-total"><span>Order total</span><strong>{money(selected.totalAmount, selected.payments[0]?.currency ?? "XAF")}</strong></div></section><div className="order-detail-grid"><section className="order-detail-section"><h3>Customer</h3><strong>{selected.user.fullName}</strong><span>{selected.user.email}</span>{selected.user.phone && <span>{selected.user.phone}</span>}</section><section className="order-detail-section"><h3>Payment</h3>{selected.payments.length ? selected.payments.map((payment) => <div className="detail-payment" key={payment.id}><strong>{methods[payment.method]}</strong><span>{payment.status.replaceAll("_", " ").toLowerCase()}</span><b>{money(payment.amount, payment.currency)}</b>{payment.refunds.map((refund) => <small key={refund.id}>Refund · {refund.status.toLowerCase()} · {money(refund.amount, payment.currency)}</small>)}</div>) : <span>No payment record</span>}</section></div><div className="order-detail-grid"><section className="order-detail-section"><h3>Shipping</h3>{selected.shipment ? <><strong>{shippingLabels[selected.shipment.status]}</strong><span>{selected.shipment.carrier ?? "Carrier not recorded"}</span><span>{selected.shipment.trackingNumber ?? "Tracking number not recorded"}</span></> : <span>No shipment record</span>}</section><section className="order-detail-section"><h3>Delivery address</h3>{selected.shippingAddress ? <><strong>{selected.shippingAddress.fullName}</strong><span>{selected.shippingAddress.street}, {selected.shippingAddress.city}</span><span>{selected.shippingAddress.region}, {selected.shippingAddress.country} {selected.shippingAddress.postalCode ?? ""}</span><span>{selected.shippingAddress.phone}</span></> : <span>No delivery address on this order</span>}</section></div></div><footer><button type="button" className="order-button clear" onClick={() => void copyId(selected)}><Icon name="copy" />Copy order number</button><button type="button" className="order-button export" onClick={() => setSelected(null)}>Done</button></footer></section></div>}
  </section>;
}

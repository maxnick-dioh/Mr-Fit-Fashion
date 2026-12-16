"use client";

import { useState } from "react";

const cards = [
  { label: "Total Addresses", icon: "⌖" },
  { label: "Default Addresses", icon: "⌂" },
  { label: "Customers with Addresses", icon: "♙" },
  { label: "International Addresses", icon: "◎" },
];

export default function AddressManagement() {
  const [showForm, setShowForm] = useState(false);

  return <section className="admin-section-page addresses-page">
    <div className="addresses-banner"><div><p className="admin-eyebrow">LOUISO CULTURE · CUSTOMER SERVICES</p><h1>Addresses Management</h1><p>Manage customer delivery addresses.</p></div><span className="welcome-brand">Louiso Culture<small>Style. Quality. You.</small></span></div>
    <p className="addresses-unavailable" role="status"><strong>Admin address data is unavailable.</strong> The existing address endpoints are restricted to customer accounts. No address records or statistics are shown here. The address model also has no address-type or active/inactive fields.</p>
    <div className="addresses-stats">{cards.map((card, index) => <article className={`address-stat ${index % 2 ? "gold" : "dark"}`} key={card.label}><span>{card.icon}</span><div><small>{card.label}</small><strong>—</strong><em>Unavailable · admin data access required</em></div><svg viewBox="0 0 80 25" aria-hidden="true"><path d="M1 22 14 18 23 20 35 12 45 15 55 8 66 10 79 2" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg></article>)}</div>
    <div className="address-toolbar"><label className="address-search"><span aria-hidden="true">⌕</span><input aria-label="Search customer or address" placeholder="Search by customer name or address..." disabled/></label>
      <select aria-label="Filter by customer" disabled><option>All Customers</option></select><select aria-label="Filter by country" disabled><option>All Countries</option></select><select aria-label="Filter by region" disabled><option>All Regions</option></select>
      <button className="customer-button clear" type="button" disabled>↻ Clear Filters</button><button className="customer-button export" type="button" onClick={() => setShowForm(true)}>＋ Add Address</button></div>
    <div className="addresses-table-wrap"><table className="addresses-table"><thead><tr><th><input type="checkbox" aria-label="Select all addresses" disabled/></th><th>Customer</th><th>Address Type</th><th>Address</th><th>City</th><th>Region</th><th>Country</th><th>Phone</th><th>Status</th><th>Actions</th></tr></thead><tbody><tr><td colSpan={10}><div className="addresses-empty"><span>⌖</span><strong>Address records aren’t available to admins</strong><p>The current customer address endpoints do not allow administrator access. Connect an admin address service to load records, filters, statistics, and row actions.</p></div></td></tr></tbody></table></div>
    <div className="address-pagination"><span>Address count unavailable</span><div><button disabled aria-label="Previous page">‹</button><button className="active" disabled>—</button><button disabled aria-label="Next page">›</button></div></div>

    {showForm && <div className="address-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowForm(false); }}><section className="address-modal" role="dialog" aria-modal="true" aria-labelledby="address-form-title"><header><div><small>LOUISO CULTURE · ADDRESS BOOK</small><h2 id="address-form-title">Add Address</h2><p>Address creation needs an administrator-enabled backend.</p></div><button type="button" aria-label="Close" onClick={() => setShowForm(false)}>×</button></header>
      <p className="address-form-warning" role="status">The existing address creation endpoint accepts customer sessions only. This form is unavailable for saving from the admin dashboard.</p>
      <form className="address-form" onSubmit={(event) => event.preventDefault()}><label className="wide">Customer<select disabled required defaultValue=""><option value="">Customer list unavailable</option></select></label><label>Full name<input disabled required placeholder="Full name"/></label><label>Phone number<input disabled required type="tel" placeholder="Phone number"/></label><label>Country<input disabled required placeholder="Country"/></label><label>Region<input disabled required placeholder="Region"/></label><label>City<input disabled required placeholder="City"/></label><label>Street address<input disabled required placeholder="Street address"/></label><label>Postal code<input disabled placeholder="Postal code"/></label><label>Address type<select disabled defaultValue="shipping"><option value="shipping">Shipping</option><option value="billing">Billing</option></select></label><label className="address-default"><input disabled type="checkbox"/> Set as default address</label><div className="address-form-actions"><button type="button" className="customer-button clear" onClick={() => setShowForm(false)}>Close</button><button type="submit" className="customer-button export" disabled>Save unavailable</button></div></form>
    </section></div>}
  </section>;
}

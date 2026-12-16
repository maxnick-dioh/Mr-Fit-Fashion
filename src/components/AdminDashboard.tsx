"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import LogoutButton from "@/components/LogoutButton";
import ProductManagement, { type AdminProduct } from "@/components/ProductManagement";
import OrderManagement, { type AdminOrder } from "@/components/OrderManagement";
import CustomerManagement, { type AdminCustomer } from "@/components/CustomerManagement";
import TailoringRequestManagement from "@/components/TailoringRequestManagement";
import AppointmentManagement from "@/components/AppointmentManagement";
import AddressManagement from "@/components/AddressManagement";
import MeasurementManagement, { type MeasurementProfileRecord } from "@/components/MeasurementManagement";
import AnalyticsManagement from "@/components/AnalyticsManagement";
import SettingsManagement from "@/components/SettingsManagement";
import SecurityManagement from "@/components/SecurityManagement";
import PromotionsManagement from "@/components/PromotionsManagement";

type AdminDashboardProps = { adminName: string; adminEmail: string; section?: string; products?: AdminProduct[]; orders?: AdminOrder[]; customers?: AdminCustomer[]; tailoringRequests?: React.ComponentProps<typeof TailoringRequestManagement>["requests"]; measurementProfiles?: MeasurementProfileRecord[] };

const sections = [
  { id: "dashboard", label: "Dashboard", icon: "grid", href: "/admin" },
  { id: "products", label: "Products", icon: "box", href: "/admin/products" },
  { id: "orders", label: "Orders", icon: "bag", href: "/admin/orders" },
  { id: "customers", label: "Customers", icon: "users", href: "/admin/customers" },
  { id: "tailoring-requests", label: "Tailoring Requests", icon: "scissors", href: "/admin/tailoring-requests" },
  { id: "appointments", label: "Appointments", icon: "calendar", href: "/admin/appointments" },
  { id: "addresses", label: "Addresses", icon: "pin", href: "/admin/addresses" },
  { id: "measurements", label: "Measurements", icon: "ruler", href: "/admin/measurements" },
  { id: "promotions", label: "Promotions", icon: "tag", href: "/admin/promotions" },
  { id: "analytics", label: "Analytics", icon: "chart", href: "/admin/analytics" },
  { id: "settings", label: "Settings", icon: "settings", href: "/admin/settings" },
  { id: "security", label: "Security", icon: "shield", href: "/admin/security" },
] as const;

const sectionDescriptions: Record<string, string> = {
  products: "Manage your product catalogue, categories, pricing and stock levels.",
  orders: "Review customer orders, payment progress and fulfillment status.",
  customers: "Browse customer accounts and their purchase history.",
  "tailoring-requests": "Follow custom tailoring requests and production progress.",
  appointments: "Review fitting consultations and appointment requests.",
  addresses: "View customer delivery addresses.",
  measurements: "Review saved customer measurement profiles.",
  promotions: "Manage discount codes and promotional campaigns.",
  analytics: "Review sales, orders and business performance over time.",
  settings: "Manage store information and administrative preferences.",
  security: "Review your administrator account and session controls.",
};

const statCards = [
  { label: "Total Orders", icon: "bag", tone: "dark" },
  { label: "Total Customers", icon: "users", tone: "gold" },
  { label: "Products in Stock", icon: "shirt", tone: "dark" },
  { label: "Appointments", icon: "calendar", tone: "gold" },
] as const;

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  const paths: Record<string, ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    box: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="m4.5 7.8 7.5 4.3 7.5-4.3M12 12v9" /></>,
    bag: <><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" /><circle cx="9.5" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    scissors: <><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="m8.2 8.2 12.3 12.3M14.5 9.5 20.5 3.5M8.2 15.8l3.3-3.3" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    ruler: <><path d="m4 16 12-12 4 4L8 20H4v-4Z" /><path d="m13 7 4 4M10 10l2 2M7 13l2 2" /></>,
    tag: <><path d="M20 13 13 20 3 10V4h6l11 9Z" /><circle cx="7.5" cy="7.5" r="1" /></>,
    chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4L7.3 15a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 2Z" transform="translate(-1 -1)" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    shirt: <><path d="m8 4 4 2 4-2 5 3-2 4-3-1v10H8V10l-3 1-2-4 5-3Z" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    chevron: <path d="m7 10 5 5 5-5" />,
  };
  return <svg {...common}>{paths[name] ?? paths.grid}</svg>;
}

function EmptyNotice({ children }: { children: ReactNode }) {
  return <div className="admin-empty"><span className="admin-empty-icon"><Icon name="chart" size={22} /></span><strong>Waiting for admin data</strong><p>{children}</p></div>;
}

function DashboardOverview({ adminName }: { adminName: string }) {
  const [period, setPeriod] = useState("30 days");
  return (
    <>
      <section className="admin-welcome">
        <div><p className="admin-eyebrow">LOUISO CULTURE · BUSINESS OVERVIEW</p><h1>Welcome back, {adminName.split(" ")[0]}.</h1><p>Here’s what’s happening with your store today.</p></div>
        <span className="welcome-brand">Louiso Culture<small>Style. Quality. You.</small></span>
      </section>

      <section className="admin-stats" aria-label="Store summary">
        {statCards.map((card) => <article className={`admin-stat-card ${card.tone}`} key={card.label}><span className="stat-icon"><Icon name={card.icon} size={23} /></span><div><span className="stat-label">{card.label}</span><strong>—</strong><small>Awaiting admin data connection</small></div></article>)}
      </section>

      <div className="admin-overview-grid">
        <section className="admin-panel sales-panel">
          <div className="admin-panel-heading"><div><h2>Sales Overview</h2><p>Revenue performance over time</p></div><label className="admin-period"><span className="admin-sr-only">Sales period</span><select value={period} onChange={(event) => setPeriod(event.target.value)}><option>7 days</option><option>30 days</option><option>90 days</option><option>12 months</option></select><Icon name="chevron" size={14} /></label></div>
          <div className="sales-placeholder"><div className="sales-amount">— <span>Revenue data unavailable</span></div><EmptyNotice>Connect a sales analytics API to display revenue and trends for the selected {period.toLowerCase()} period.</EmptyNotice></div>
        </section>
        <section className="admin-panel status-panel"><div className="admin-panel-heading"><div><h2>Order Status</h2><p>Current order distribution</p></div></div><div className="status-placeholder"><div className="empty-ring"><span>—<small>Orders</small></span></div><ul>{["Pending", "Processing", "Shipped", "Delivered", "Cancelled"].map((status, index) => <li key={status}><i className={`status-dot status-${index}`} />{status}<strong>—</strong></li>)}</ul></div><p className="admin-data-note">Order status totals will appear when an admin orders API is available.</p></section>
      </div>

      <div className="admin-lower-grid">
        <section className="admin-panel recent-panel"><div className="admin-panel-heading"><div><h2>Recent Orders</h2><p>Latest customer activity</p></div><Link href="/admin/orders" className="admin-text-link">View all <Icon name="arrow" size={14} /></Link></div><div className="admin-table-wrap"><table><thead><tr><th>Order ID</th><th>Customer</th><th>Amount</th><th>Status</th><th>Date</th><th /></tr></thead><tbody><tr><td colSpan={6}><EmptyNotice>Recent orders will appear here once an admin orders API is connected.</EmptyNotice></td></tr></tbody></table></div></section>
        <section className="admin-panel quick-panel"><div className="admin-panel-heading"><div><h2>Quick Actions</h2><p>Common store tasks</p></div></div><div className="quick-actions">{[
          ["Add Product", "/admin/products", "box"], ["View Orders", "/admin/orders", "bag"], ["Manage Customers", "/admin/customers", "users"], ["Schedule Appointment", "/admin/appointments", "calendar"], ["Update Inventory", "/admin/products", "shirt"], ["View Analytics", "/admin/analytics", "chart"],
        ].map(([label, href, icon]) => <Link href={href} key={label}><Icon name={icon} size={17} />{label}<span>›</span></Link>)}</div></section>
      </div>
    </>
  );
}

export default function AdminDashboard({ adminName, adminEmail, section = "dashboard", products = [], orders = [], customers = [], tailoringRequests = [], measurementProfiles = [] }: AdminDashboardProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const activeSection = sections.find((item) => item.id === section) ?? sections[0];
  const isDashboard = section === "dashboard";

  useEffect(() => {
    function focusAdminSearch(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", focusAdminSearch);
    return () => window.removeEventListener("keydown", focusAdminSearch);
  }, []);

  return (
    <main className={`admin-app${collapsed ? " sidebar-collapsed" : ""}${mobileOpen ? " mobile-nav-open" : ""}`}>
      {mobileOpen && <button type="button" className="admin-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside className="admin-sidebar">
        <Link href="/admin" className="admin-brand" aria-label="Louiso Culture admin home"><span className="admin-brand-monogram">LC</span><span className="admin-brand-name">Louiso Culture<small>Dress with Confidence</small></span></Link>
        <nav className="admin-side-nav" aria-label="Admin sections">{sections.map((item) => <Link href={item.href} key={item.id} className={item.id === section ? "active" : ""} aria-current={item.id === section ? "page" : undefined} title={collapsed ? item.label : undefined} onClick={() => setMobileOpen(false)}><Icon name={item.icon} /><span>{item.label}</span></Link>)}</nav>
        <div className="admin-sidebar-promo"><span className="promo-star">✦</span><strong>Premium Style.<br />Exceptional Service.</strong><Link href="/">View store <Icon name="arrow" size={14} /></Link></div>
        <button type="button" className="admin-sidebar-collapse" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}><span>{collapsed ? "›" : "‹"}</span><span className="collapse-label">Collapse sidebar</span></button>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <button type="button" className="admin-menu-toggle" aria-label="Toggle sidebar" aria-expanded={mobileOpen || collapsed} onClick={() => { if (window.matchMedia("(max-width: 900px)").matches) setMobileOpen((open) => !open); else setCollapsed((value) => !value); }}><Icon name="menu" size={22} /></button>
          <label className="admin-search"><Icon name="search" size={18} /><input ref={searchRef} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products, orders, customers..." /><kbd>⌘ K</kbd></label>
          <div className="admin-top-actions"><div className="admin-notifications"><button type="button" aria-label="Open notifications" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen((open) => !open)}><Icon name="bell" size={20} /></button>{notificationsOpen && <div className="admin-notification-popover"><strong>Notifications</strong><span>No admin notifications are available because a notifications API is not connected.</span></div>}</div><div className="admin-profile-wrap"><button type="button" className="admin-profile" onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen}><span className="admin-avatar">{adminName.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</span><span className="admin-profile-name">{adminName}<small>Administrator</small></span><Icon name="chevron" size={14} /></button>{profileOpen && <div className="admin-profile-menu"><strong>{adminName}</strong><span>{adminEmail}</span><Link href="/account">Account profile</Link><LogoutButton /></div>}</div></div>
        </header>

        <div className="admin-content">
          {search && !["products", "orders", "customers"].includes(section) && <div className="admin-inline-message" role="status">Search is ready to connect when product, order and customer admin APIs are available.</div>}
          {isDashboard ? <DashboardOverview adminName={adminName} /> : section === "products" ? <ProductManagement products={products} /> : section === "orders" ? <OrderManagement orders={orders} /> : section === "customers" ? <CustomerManagement customers={customers} /> : section === "tailoring-requests" ? <TailoringRequestManagement requests={tailoringRequests ?? []} /> : section === "appointments" ? <AppointmentManagement /> : section === "addresses" ? <AddressManagement /> : section === "measurements" ? <MeasurementManagement profiles={measurementProfiles} /> : section === "analytics" ? <AnalyticsManagement /> : section === "settings" ? <SettingsManagement /> : section === "security" ? <SecurityManagement /> : section === "promotions" ? <PromotionsManagement /> : <section className="admin-section-page"><p className="admin-eyebrow">STORE MANAGEMENT</p><div className="section-page-heading"><div><h1>{activeSection.label}</h1><p>{sectionDescriptions[section] ?? "Manage your store administration."}</p></div><span className="section-page-icon"><Icon name={activeSection.icon} size={24} /></span></div><div className="admin-panel section-empty-panel"><div className="admin-panel-heading"><div><h2>{activeSection.label}</h2><p>Store records and management tools</p></div></div><EmptyNotice>The existing project does not provide an admin {section.replace(/-/g, " ")} API yet. This page is ready for real store data when an authorized endpoint is available.</EmptyNotice></div></section>}
        </div>
        <footer className="admin-footer"><span>Louiso Culture Admin</span><span>Dress with Confidence</span><span>{pathname}</span></footer>
      </section>
    </main>
  );
}

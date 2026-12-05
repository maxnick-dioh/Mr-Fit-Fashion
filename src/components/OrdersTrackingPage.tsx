"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import LogoutButton from "@/components/LogoutButton";

type OrdersTrackingPageProps = { customerName: string; customerEmail: string };

const stages = [
  { label: "Order Confirmed", date: "Dec 4", icon: "✓" },
  { label: "Processing", date: "Dec 4", icon: "✓" },
  { label: "Tailoring & Packaging", date: "Dec 5", icon: "✓" },
  { label: "Shipped", date: "Dec 5", icon: "▰" },
  { label: "In Transit", date: "", icon: "◆" },
  { label: "Customs Clearance", date: "", icon: "◆" },
  { label: "Out for Delivery", date: "", icon: "◆" },
  { label: "Delivered", date: "", icon: "◆" },
];

const history = [
  { time: "Dec 5, 2026 – 10:30 AM", event: "Package departed from Douala, Cameroon", complete: true },
  { time: "Dec 5, 2026 – 08:15 AM", event: "Package ready for shipment", complete: true },
  { time: "Dec 4, 2026 – 06:20 PM", event: "Order confirmed and prepared", complete: true },
  { time: "Dec 4, 2026 – 03:45 PM", event: "Payment received", complete: false },
];

function SocialIcons() {
  return <div className="orders-social" aria-label="Official social links not configured"><span>f</span><span>◎</span><span>♪</span><span>▶</span></div>;
}

export default function OrdersTrackingPage({ customerName, customerEmail }: OrdersTrackingPageProps) {
  const [cartCount, setCartCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [satellite, setSatellite] = useState(false);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("maxnick_couture_cart_v1");
      const parsed: unknown = saved ? JSON.parse(saved) : [];
      if (Array.isArray(parsed)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- read the existing cart count after hydration.
        setCartCount(parsed.reduce((count, item) => count + (typeof item?.quantity === "number" ? item.quantity : 0), 0));
      }
    } catch {
      setCartCount(0);
    }
  }, []);

  return (
    <main className="orders-page">
      <div className="orders-topbar"><div className="orders-top-contact"><a href="tel:+237678123456">☎ &nbsp;+237 6 78 12 34 56</a><a href="mailto:info@maxnickcouture.com">✉ &nbsp;info@maxnickcouture.com</a></div><div className="orders-follow"><span>Follow Us:</span><SocialIcons /></div></div>
      <header className="orders-header">
        <Link href="/" className="orders-brand" aria-label="Maxnick Couture home"><span className="orders-monogram">MC</span><span><strong>MAXNICK</strong><small>COUTURE</small></span></Link>
        <button type="button" className="orders-menu-toggle" aria-expanded={menuOpen} aria-label={menuOpen ? "Close navigation" : "Open navigation"} onClick={() => setMenuOpen((open) => !open)}><span /><span /><span /></button>
        <nav className={`orders-nav${menuOpen ? " open" : ""}`} aria-label="Main navigation"><Link href="/" onClick={() => setMenuOpen(false)}>Home</Link><Link href="/collection" onClick={() => setMenuOpen(false)}>Collections</Link><Link href="/#about" onClick={() => setMenuOpen(false)}>About</Link><Link href="/#services" onClick={() => setMenuOpen(false)}>Services</Link><Link href="/location" onClick={() => setMenuOpen(false)}>Location</Link><Link href="/account/orders" className="active" aria-current="page" onClick={() => setMenuOpen(false)}>Shipment Tracking</Link><Link href="/#contact" onClick={() => setMenuOpen(false)}>Contact</Link></nav>
        <div className="orders-actions"><Link href="/collection#products" aria-label="Search collections"><svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg></Link><Link href="/account" aria-label="Customer account"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3-7 8-7s8 3 8 7" /></svg></Link><Link href="/collection?cart=open" className="orders-cart" aria-label={`Open shopping cart, ${cartCount} items`}><svg viewBox="0 0 24 24"><path d="M3 4h2l2.5 12h11L21 8H6" /><circle cx="9" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></svg><span>{cartCount}</span></Link></div>
      </header>

      <section className="orders-hero"><div className="orders-hero-shade" /><div className="orders-hero-copy"><p>My Orders &amp;</p><h1>Shipment Tracking</h1><span>Track your orders in real-time and stay updated until delivery.</span><i /></div></section>

      <div className="orders-layout">
        <aside className="account-sidebar">
          <div className="account-mini-profile"><div className="account-avatar"><Image src="/images/image2.jpg" alt="Sample customer profile image" fill sizes="90px" /></div><strong>{customerName}</strong><span>{customerEmail}</span><small>Profile photo placeholder</small></div>
          <button type="button" className="account-menu-toggle" aria-expanded={accountMenuOpen} onClick={() => setAccountMenuOpen((open) => !open)}>☷ &nbsp; My Account Menu <span>{accountMenuOpen ? "−" : "+"}</span></button>
          <nav className={`account-nav${accountMenuOpen ? " account-nav-open" : ""}`} aria-label="Customer account"><Link href="/account"><span>♟</span>My Profile</Link><Link href="/account/orders" className="active" aria-current="page"><span>▣</span>My Orders</Link><button type="button" disabled title="Addresses are not available in the current account UI"><span>♙</span>My Addresses</button><button type="button" disabled title="Reviews are not available in the current account UI"><span>★</span>My Reviews</button><button type="button" disabled title="Wishlist is not available in the current account UI"><span>♥</span>Wishlist</button><div className="account-signout"><span>↪</span><LogoutButton /></div></nav>
          <div className="need-help-sidebar"><Image src="/images/image5.jpg" alt="Maxnick Couture campaign image used as a support card placeholder" fill sizes="220px" /><div className="help-shade" /><div className="need-help-copy"><span className="hanger-icon">♧</span><h2>Need Help?</h2><p>Our support team is here for you.</p><a href="mailto:info@maxnickcouture.com">Contact Support <span>→</span></a></div><small>Campaign image placeholder</small></div>
        </aside>

        <section className="orders-content" aria-label="My orders and shipment details">
          <p className="sample-data-notice"><strong>Sample tracking preview</strong> — this order and its shipment events are illustrative and are not connected to your account or a carrier.</p>
          <article className="order-summary-card"><Image className="order-product-photo" src="/images/image2.jpg" alt="Sample black formalwear campaign image" width={110} height={100} /><div className="order-overview"><div className="order-id-line"><strong>Order #MC20261204</strong><span className="shipped-badge">▰ &nbsp; Shipped · Sample</span></div><p>Placed on: Dec 4, 2026 &nbsp;•&nbsp; 3:45 PM</p><div className="order-total">Total: <strong>75,000 CFA</strong></div></div><div className="estimated-delivery"><span className="calendar-icon">▦</span><div><small>Estimated Delivery</small><strong>Dec 12 – 16, 2026</strong><span>(2–6 days) · sample estimate</span></div></div><div className="order-summary-actions"><button type="button" className="outline-gold-button" onClick={() => setDetailsOpen(true)}>View Order Details <span>→</span></button><button type="button" className="invoice-button" disabled title="Invoice download is not connected">♧ &nbsp; Invoice unavailable in demo</button></div></article>

          <section className="shipment-progress-card"><div className="shipment-progress-heading"><h2><span>▰</span> Shipment Progress</h2><span className="last-updated"><i /> Sample timestamp: Dec 5, 2026 · 10:30 AM GMT</span></div><div className="timeline-scroll"><div className="shipment-timeline">{stages.map((stage, index) => <div className={`shipment-stage${index < 3 ? " complete" : ""}${index === 3 ? " current" : ""}`} key={stage.label}><span className="stage-marker">{stage.icon}</span><strong>{stage.label}</strong><small>{stage.date || "Pending"}</small></div>)}</div></div><p className="timeline-note">Illustrative milestones · no live carrier updates</p></section>

          <div className="shipment-detail-grid"><section className={`tracking-map-card${satellite ? " satellite-map" : ""}`}><div className="map-switch"><button type="button" className={!satellite ? "selected" : ""} onClick={() => setSatellite(false)}>Map</button><button type="button" className={satellite ? "selected" : ""} onClick={() => setSatellite(true)}>Satellite</button></div><div className="tracking-map-drawing" style={{ transform: `scale(${zoom})` }} aria-label="Illustrative shipment route from Douala to a sample destination; not GPS tracking"><svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path className="map-land" d="M0 10 72 7 105 32 90 68 128 90 115 122 74 130 60 166 15 175 0 145ZM124 172l62-20 38 17 8 35-22 35-15 51-38 10-26-37-25-56ZM241 25l68-15 47 22 21 39-19 27 29 29-11 42-47 2-26-28-42-8-36-43 23-30-7-25ZM377 12l81-9 57 29 85-14v107l-43 15-28 40-39-17-36 26-47-28-19-55-30-16 11-37ZM406 189l37-10 34 22-10 48-33 34-40-12-19-43Z"/><path className="route-line" d="M146 228 C225 145 353 172 489 73"/><path className="route-glow" d="M146 228 C225 145 353 172 489 73"/><circle className="origin-dot" cx="146" cy="228" r="9"/><circle className="destination-dot" cx="489" cy="73" r="9"/><text x="130" y="252">Douala, Cameroon</text><text x="461" y="57">Sample destination</text><text className="map-plane" x="322" y="137">✈</text></svg></div><div className="map-arrival-card"><span>▰</span><p><strong>Shipped · Sample</strong><small>Illustrative route only</small></p></div><div className="map-zoom-controls"><button type="button" aria-label="Zoom in" onClick={() => setZoom((value) => Math.min(1.45, value + .1))}>+</button><button type="button" aria-label="Zoom out" onClick={() => setZoom((value) => Math.max(1, value - .1))}>−</button></div><span className="map-demo-label">Not connected to GPS or carrier data</span></section>

            <div className="delivery-courier-column"><section className="delivery-info-card"><h2><span>⌖</span> Delivery Information</h2><div className="delivery-line"><strong>Destination:</strong><span>Sample destination</span></div><div className="delivery-line"><strong>Shipping Address:</strong><span>Not available in demo data</span></div></section><section className="courier-info-card"><h2><span>▰</span> Courier Details</h2><div className="delivery-line"><strong>Shipping Company:</strong><span>Not connected</span></div><div className="delivery-line"><strong>Tracking Number:</strong><span>Not available</span></div><button type="button" disabled title="Carrier tracking details are not connected">Carrier tracking unavailable</button></section></div></div>

          <div className="orders-bottom-grid"><section className="shipment-history-card"><h2><span>◷</span> Shipment History <small>Sample events</small></h2><ol>{history.map((entry) => <li className={entry.complete ? "history-complete" : ""} key={entry.time}><span className="history-dot" /><time>{entry.time}</time><p>{entry.event}</p></li>)}</ol></section><section className="order-support-card"><div className="support-copy"><h2><span>♬</span> Need Assistance?</h2><p>Our support team can help with questions about your order.</p><div className="support-actions"><a href="https://wa.me/237678123456" target="_blank" rel="noreferrer"><span>◉</span> Chat on WhatsApp</a><a href="mailto:info@maxnickcouture.com"><span>✉</span> Send an Email</a></div></div><div className="support-image"><Image src="/images/image4.jpg" alt="Campaign photo placeholder for customer support" fill sizes="200px" /><span>Support image placeholder</span></div></section></div>
        </section>
      </div>

      <footer className="orders-footer"><div className="orders-footer-main"><div className="orders-footer-brand"><Link href="/" className="orders-brand"><span className="orders-monogram">MC</span><span><strong>MAXNICK</strong><small>COUTURE</small></span></Link><p>Dress with Confidence</p></div><div className="orders-footer-column"><h2>Quick Links</h2><Link href="/">Home</Link><Link href="/collection">Collections</Link><Link href="/#about">About</Link><Link href="/#contact">Contact</Link></div><div className="orders-footer-column"><h2>Customer Support</h2><Link href="/#contact">FAQs</Link><Link href="/#contact">Shipping Policy</Link><Link href="/#contact">Return Policy</Link><Link href="/account/orders">Track Order</Link></div><div className="orders-footer-column"><h2>Get In Touch</h2><a href="tel:+237678123456">☎ &nbsp;+237 6 78 12 34 56</a><a href="mailto:info@maxnickcouture.com">✉ &nbsp;info@maxnickcouture.com</a><Link href="/location">⌖ &nbsp; Douala, Cameroon</Link></div><div className="orders-footer-column orders-newsletter"><h2>Stay Connected</h2><SocialIcons /><p>Newsletter signup coming soon.</p><form onSubmit={(event) => event.preventDefault()}><label className="orders-visually-hidden" htmlFor="orders-newsletter-email">Enter your email</label><input id="orders-newsletter-email" type="email" placeholder="Enter your email..." /><button type="submit" title="Coming soon" aria-label="Newsletter signup coming soon">→</button></form></div></div><div className="orders-footer-bottom"><span>© 2026 Maxnick Couture. All rights reserved.</span><span>Elegance &nbsp;·&nbsp; Quality &nbsp;·&nbsp; Style</span></div></footer>

      {detailsOpen && <div className="order-details-backdrop" role="presentation" onClick={() => setDetailsOpen(false)}><section className="order-details-dialog" role="dialog" aria-modal="true" aria-labelledby="order-details-title" onClick={(event) => event.stopPropagation()}><button type="button" className="order-details-close" aria-label="Close order details" onClick={() => setDetailsOpen(false)}>×</button><p className="orders-kicker">SAMPLE ORDER · NOT CONNECTED TO ACCOUNT DATA</p><h2 id="order-details-title">Order #MC20261204</h2><div><span>Item</span><strong>Tailored formalwear · sample item</strong></div><div><span>Order date</span><strong>December 4, 2026 · 3:45 PM</strong></div><div><span>Status</span><strong>Shipped · illustrative status</strong></div><div><span>Order total</span><strong>75,000 CFA · sample amount</strong></div><button type="button" className="order-details-done" onClick={() => setDetailsOpen(false)}>Close details</button></section></div>}
    </main>
  );
}

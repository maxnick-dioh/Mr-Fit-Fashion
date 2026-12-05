"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const phoneDisplay = "+237 6 78 12 34 56";
const phoneNumber = "+237678123456";
const emailAddress = "info@maxnickcouture.com";
const mapSearch = "Bonamoussadi, Douala, Cameroon";
const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapSearch)}`;
const galleryImages = [
  { src: "/images/image2.jpg", alt: "Maxnick Couture fashion campaign, black formalwear" },
  { src: "/images/image4.jpg", alt: "Maxnick Couture fashion campaign, tailored occasionwear" },
  { src: "/images/image6.jpg", alt: "Maxnick Couture fashion campaign, blue suit" },
  { src: "/images/image10.jpg", alt: "Maxnick Couture fashion campaign, modern menswear" },
];

function SocialMarks() {
  return <div className="location-social-marks" aria-label="Social media links will be added when official profiles are available"><span aria-hidden="true">f</span><span aria-hidden="true">◎</span><span aria-hidden="true">♪</span><span aria-hidden="true">▶</span></div>;
}

export default function LocationPage() {
  const [cartCount, setCartCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activePhoto, setActivePhoto] = useState<number | null>(null);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("maxnick_couture_cart_v1");
      const parsed: unknown = savedCart ? JSON.parse(savedCart) : [];
      if (Array.isArray(parsed)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- read the existing cart count once after hydration.
        setCartCount(parsed.reduce((count, item) => count + (typeof item?.quantity === "number" ? item.quantity : 0), 0));
      }
    } catch {
      setCartCount(0);
    }
  }, []);

  function moveGallery(direction: -1 | 1) {
    setActivePhoto((current) => {
      const start = current ?? 0;
      return (start + direction + galleryImages.length) % galleryImages.length;
    });
  }

  return (
    <main className="location-page">
      <div className="location-topbar">
        <div className="topbar-contact"><a href={`tel:${phoneNumber}`}>☎ <span>{phoneDisplay}</span></a><a href={`mailto:${emailAddress}`}>✉ <span>{emailAddress}</span></a></div>
        <div className="topbar-social"><span>Follow Us:</span><SocialMarks /></div>
      </div>
      <header className="location-header">
        <Link href="/" className="location-brand" aria-label="Maxnick Couture home"><span className="location-monogram">MC</span><span><strong>MAXNICK</strong><small>COUTURE</small></span></Link>
        <button type="button" className="location-menu-toggle" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}><span /><span /><span /></button>
        <nav className={`location-nav${menuOpen ? " menu-open" : ""}`} aria-label="Main navigation">
          <Link href="/" onClick={() => setMenuOpen(false)}>Home</Link><Link href="/collection" onClick={() => setMenuOpen(false)}>Collections</Link><Link href="/#about" onClick={() => setMenuOpen(false)}>About</Link><Link href="/#services" onClick={() => setMenuOpen(false)}>Services</Link><Link href="/location" className="active" aria-current="page" onClick={() => setMenuOpen(false)}>Location</Link><Link href="/account/orders" onClick={() => setMenuOpen(false)}>Shipment Tracking</Link><Link href="/#contact" onClick={() => setMenuOpen(false)}>Contact</Link>
        </nav>
        <div className="location-actions"><Link href="/collection#products" aria-label="Search collections"><svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg></Link><Link href="/account" aria-label="Customer account"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3-7 8-7s8 3 8 7" /></svg></Link><Link href="/collection?cart=open" className="location-cart" aria-label={`Open the existing shopping cart, ${cartCount} items`}><svg viewBox="0 0 24 24"><path d="M3 4h2l2.5 12h11L21 8H6" /><circle cx="9" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></svg><span>{cartCount}</span></Link></div>
      </header>

      <section className="location-hero">
        <div className="location-hero-shade" />
        <div className="location-hero-copy"><p className="location-eyebrow">OUR LOCATION <span /></p><h1>Find Our Store</h1><p>Visit our boutique and experience elegance in person.</p><a href={mapUrl} target="_blank" rel="noreferrer" className="location-gold-button">Get Directions <span aria-hidden="true">→</span></a></div>
      </section>

      <section className="location-main" aria-label="Store information">
        <div className="store-overview">
          <div className="store-photo-card"><Image src="/images/image10.jpg" alt="Maxnick Couture campaign photography; storefront photo to be supplied" fill sizes="(max-width: 760px) 100vw, 28vw" priority /><span className="store-photo-label">Storefront photograph needed</span><span className="store-photo-badge">✦ &nbsp; Our Flagship Store</span></div>
          <div className="store-copy"><span className="visit-pill">VISIT US TODAY</span><h2>Maxnick Couture</h2><p className="store-tagline">Style. Elegance. Confidence.</p><p className="store-description">Step into our premium fashion store in Douala and discover our latest collections of suits, native wear, and more.</p><div className="store-address"><span aria-hidden="true">♟</span><p><strong>Bonamoussadi, Douala, Cameroon</strong><small>Near Carrefour Bonamoussadi · area information from the supplied reference</small></p></div><a href={mapUrl} target="_blank" rel="noreferrer" className="store-directions">➤ &nbsp; Get Directions <span aria-hidden="true">↗</span></a></div>
          <div className="store-map"><iframe title="Map of Bonamoussadi, Douala, Cameroon. Exact store pin is not confirmed." src="https://www.google.com/maps?q=Bonamoussadi%2C%20Douala%2C%20Cameroon&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /><div className="map-label"><strong>Maxnick Couture</strong><span>Bonamoussadi, Douala, Cameroon</span><small>Area map · exact store pin pending confirmation</small><a href={mapUrl} target="_blank" rel="noreferrer">Open larger map ↗</a></div><a className="map-open" href={mapUrl} target="_blank" rel="noreferrer" aria-label="Open Bonamoussadi in Google Maps">↗</a></div>
        </div>

        <div className="location-info-grid">
          <section className="location-info-card contact-card"><h2><span aria-hidden="true">☎</span> Contact Us</h2><div className="contact-card-content"><div className="contact-lines"><a href={`tel:${phoneNumber}`}><span>☎</span>{phoneDisplay}</a><a href={`https://wa.me/${phoneNumber.replace("+", "")}`} target="_blank" rel="noreferrer"><span className="whatsapp-mark">◉</span>WhatsApp: {phoneDisplay}</a><a href={`mailto:${emailAddress}`}><span>✉</span>{emailAddress}</a></div><div className="contact-actions"><a href={`https://wa.me/${phoneNumber.replace("+", "")}`} target="_blank" rel="noreferrer" className="contact-action whatsapp-action"><span>◉</span>Chat on WhatsApp</a><a href={`mailto:${emailAddress}`} className="contact-action"><span>✉</span>Send an Email</a></div></div></section>

          <section className="location-info-card hours-card"><h2><span aria-hidden="true">◷</span> Opening Hours</h2><div className="hours-line"><span>Monday – Saturday</span><strong>8:30 AM – 8:00 PM</strong></div><div className="hours-line"><span>Sunday</span><strong>10:00 AM – 6:00 PM</strong></div><p className="hours-note"><span /> Hours shown in reference · please confirm before visiting</p></section>

          <section className="location-info-card gallery-card"><div className="gallery-heading"><h2><span aria-hidden="true">▧</span> Our Store Gallery</h2><span>Campaign imagery · store photos pending</span></div><div className="gallery-row">{galleryImages.map((photo, index) => <button type="button" className="gallery-photo" key={photo.src} aria-label={`View campaign photo ${index + 1}`} onClick={() => setActivePhoto(index)}><Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 760px) 23vw, 8vw" /></button>)}<button type="button" className="gallery-next" aria-label="View next gallery photo" onClick={() => moveGallery(1)}>›</button></div></section>
        </div>
        <p className="location-data-note">Store address and hours need confirmation. Boutique photography and official social links have not yet been supplied.</p>
      </section>

      <footer className="location-footer"><div className="location-footer-main"><div className="location-footer-brand"><Link href="/" className="location-brand"><span className="location-monogram">MC</span><span><strong>MAXNICK</strong><small>COUTURE</small></span></Link><p>Dress with Confidence</p></div><div className="location-footer-column"><h2>Quick Links</h2><Link href="/">Home</Link><Link href="/collection">Collections</Link><Link href="/#about">About</Link><Link href="/#contact">Contact</Link></div><div className="location-footer-column"><h2>Customer Support</h2><Link href="/#contact">FAQs</Link><Link href="/#contact">Shipping Policy</Link><Link href="/#contact">Return Policy</Link><Link href="/account">Track Order</Link></div><div className="location-footer-column"><h2>Get In Touch</h2><a href={`tel:${phoneNumber}`}>☎ &nbsp; {phoneDisplay}</a><a href={`mailto:${emailAddress}`}>✉ &nbsp; {emailAddress}</a><span>⌖ &nbsp; Bonamoussadi, Douala</span></div><div className="location-footer-column location-newsletter"><h2>Stay Connected</h2><div className="footer-social"><SocialMarks /></div><p>Newsletter signup coming soon.</p><form onSubmit={(event) => event.preventDefault()}><label className="visually-hidden" htmlFor="location-newsletter-email">Enter your email</label><input id="location-newsletter-email" type="email" placeholder="Enter your email..." /><button type="submit" aria-label="Newsletter signup coming soon" title="Coming soon">→</button></form></div></div><div className="location-footer-bottom"><span>© 2026 Maxnick Couture. All rights reserved.</span><span>Elegance&nbsp; · &nbsp;Quality&nbsp; · &nbsp;Style</span></div></footer>

      {activePhoto !== null && <div className="gallery-lightbox" role="dialog" aria-modal="true" aria-label="Campaign photo preview" onClick={() => setActivePhoto(null)}><button type="button" className="lightbox-close" aria-label="Close photo" onClick={() => setActivePhoto(null)}>×</button><button type="button" className="lightbox-previous" aria-label="Previous photo" onClick={(event) => { event.stopPropagation(); moveGallery(-1); }}>‹</button><div className="lightbox-image" onClick={(event) => event.stopPropagation()}><Image src={galleryImages[activePhoto].src} alt={galleryImages[activePhoto].alt} fill sizes="90vw" /></div><button type="button" className="lightbox-next" aria-label="Next photo" onClick={(event) => { event.stopPropagation(); moveGallery(1); }}>›</button><p>Campaign photography · boutique photos pending</p></div>}
    </main>
  );
}

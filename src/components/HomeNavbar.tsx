"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";


const navigationLinks = [
  { href: "#", label: "Home" },
  { href: "#about", label: "About" },
  { href: "#services", label: "Services" },
  { href: "#gallery", label: "Gallery" },
  { href: "/location", label: "Location" },
  { href: "/account/orders", label: "Shipment" },
  { href: "/collection", label: "Collection" },
  { href: "#contact", label: "Contact" },
];

export default function HomeNavbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const sectionHref = (section: string) => pathname === "/" ? section : `/${section}`;

  function closeMenu() {
    setIsOpen(false);
  }

  return (
    <header className={`navbar${isOpen ? " menu-open" : ""}`}>
      <a href={pathname === "/" ? "#" : "/"} className="brand" onClick={closeMenu}>
        <span className="brand-mark">L</span>
        <span className="brand-name">LOUISO FITS</span>
        <span className="brand-tagline">STYLE · CLASS · YOU</span>
      </a>

      <button
        className="navbar-toggle"
        type="button"
        aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={isOpen}
        aria-controls="primary-navigation"
        onClick={() => setIsOpen((open) => !open)}
      >
        <span />
        <span />
        <span />
      </button>

      <div className="navbar-menu" id="primary-navigation">
        <nav className="nav-links" aria-label="Main navigation">
          {navigationLinks.map(({ href, label }) => (
            <a href={href.startsWith("#") ? sectionHref(href) : href} key={label} onClick={closeMenu}>
              {label}
            </a>
          ))}
        </nav>

        <a href={sectionHref("#contact")} className="button button-gold nav-cta" onClick={closeMenu}>
          Consultation
        </a>

        <div className="nav-auth">
          <Link href="/login" onClick={closeMenu}>Sign in</Link>
          <Link href="/register" className="button button-gold" onClick={closeMenu}>
            Create account
          </Link>
        </div>
      </div>
    </header>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Plus } from "lucide-react";
import { BrandMark } from "./BrandMark";
import styles from "./SiteHeader.module.css";

const NAV_ITEMS = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#templates", label: "Templates" },
  { href: "/deals", label: "My Deals" },
  { href: "/verify", label: "Verify a Deed" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className={`${styles.header} no-print`}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.brand} aria-label="Handshake Home">
          <BrandMark size={32} />
          <span className={styles.brandText}>
            <span className={styles.brandName}>Handshake</span>
            <span className={styles.brandTag}>Proof of Agreement</span>
          </span>
        </Link>

        <nav className={styles.nav} aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href !== "/#how-it-works" &&
              item.href !== "/#templates" &&
              pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navLink} ${isActive ? styles.navLinkActive : ""}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className={styles.actions}>
          <Link
            href="/create"
            id="nav-create-handshake"
            className={`btn btn-primary btn-sm ${styles.desktopCreate}`}
          >
            <Plus size={15} strokeWidth={2.4} />
            New Handshake
          </Link>

          <button
            type="button"
            className={styles.mobileToggle}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className={styles.mobileDrawer}>
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={styles.mobileDrawerLink}
              onClick={() => setMobileOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/create"
            className={`btn btn-primary ${styles.mobileCta}`}
            onClick={() => setMobileOpen(false)}
          >
            <Plus size={16} strokeWidth={2.4} />
            Create a Handshake
          </Link>
        </div>
      )}
    </header>
  );
}

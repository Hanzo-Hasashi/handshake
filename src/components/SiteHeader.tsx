"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { BrandMark } from "./BrandMark";
import styles from "./SiteHeader.module.css";

const NAV_ITEMS = [
  { href: "/#templates", label: "Templates" },
  { href: "/deal/HSK-8F4A-29C1", label: "Sample Deal" },
  { href: "/deals", label: "My Deals" },
  { href: "/verify", label: "Verify" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const isNavActive = (href: string) => {
    if (href.startsWith("/#")) return false;
    const base = href.split("/").slice(0, 2).join("/");
    return pathname === base || pathname.startsWith(`${base}/`);
  };

  return (
    <header className={`${styles.header} no-print`}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.left}>
          <Link
            href="/"
            className={styles.brand}
            aria-label="Handshake Home"
            onClick={() => setOpen(false)}
          >
            <BrandMark size={24} />
            <span className={styles.brandName}>Handshake</span>
          </Link>

          <nav className={styles.nav} aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`${styles.navLink} ${active ? styles.navLinkActive : ""}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className={styles.right}>
          <Link
            href="/create"
            id="nav-create-handshake"
            className={`btn btn-ink btn-sm ${styles.desktopCta}`}
          >
            Write an agreement
          </Link>

          <button
            type="button"
            className={styles.mobileToggle}
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className={styles.mobileDrawer} aria-label="Mobile Navigation">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={styles.mobileLink}
                style={active ? { fontWeight: 600, color: "var(--seal)" } : undefined}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/create"
            className={`btn btn-ink ${styles.mobileCta}`}
            onClick={() => setOpen(false)}
          >
            Write an agreement
          </Link>
        </nav>
      )}
    </header>
  );
}

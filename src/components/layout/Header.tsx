"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useTheme } from "./ThemeProvider";

const NAV_ITEMS = [
  { href: "/", label: "Home", labelNp: "गृहपृष्ठ", icon: "🏠" },
  { href: "/parliament", label: "Parliament", labelNp: "संसद", icon: "🏛️" },
  { href: "/promises", label: "Promises", labelNp: "प्रतिबद्धता", icon: "📋" },
  { href: "/constitution", label: "Constitution", labelNp: "संविधान", icon: "📜" },
  { href: "/news", label: "News", labelNp: "समाचार", icon: "📰" },
  { href: "/forum", label: "Forum", labelNp: "मञ्च", icon: "💬" },
];

export function Header() {
  const pathname = usePathname();
  const { theme, toggle } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <nav
        style={{
          position: "sticky",
          top: 0,
          zIndex: 100,
          background: "var(--nav-bg)",
          backdropFilter: "blur(28px) saturate(1.3)",
          borderBottom: "1px solid var(--bdr)",
          padding: "0 24px",
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: 56,
          }}
        >
          {/* Logo */}
          <Link
            href="/"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              textDecoration: "none",
            }}
          >
            <span
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: "var(--red)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 16,
              }}
            >
              👁️
            </span>
            <span
              style={{
                fontFamily: "var(--fd)",
                fontWeight: 800,
                fontSize: "1.1rem",
                color: "var(--ink)",
              }}
            >
              जनसरोकार
            </span>
          </Link>

          {/* Desktop nav */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
            className="desktop-nav"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 8,
                    fontSize: "0.82rem",
                    fontWeight: isActive ? 600 : 400,
                    color: isActive ? "var(--rsp)" : "var(--ink3)",
                    background: isActive
                      ? "rgba(29,78,216,.06)"
                      : "transparent",
                    transition: "all 0.15s",
                    fontFamily: "var(--fb)",
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Right side: theme toggle + mobile hamburger */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button
              onClick={toggle}
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                border: "1px solid var(--bdr)",
                background: "var(--s2)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 16,
                transition: "all 0.15s",
              }}
              aria-label="Toggle theme"
            >
              {theme === "light" ? "🌙" : "☀️"}
            </button>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="mobile-menu-btn"
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                border: "1px solid var(--bdr)",
                background: "var(--s2)",
                cursor: "pointer",
                display: "none",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 18,
              }}
              aria-label="Toggle menu"
            >
              {mobileOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          style={{
            position: "fixed",
            top: 56,
            left: 0,
            right: 0,
            bottom: 0,
            background: "var(--bg)",
            zIndex: 99,
            padding: 24,
            display: "flex",
            flexDirection: "column",
            gap: 4,
          }}
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                style={{
                  padding: "14px 16px",
                  borderRadius: 12,
                  fontSize: "1rem",
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? "var(--rsp)" : "var(--ink2)",
                  background: isActive
                    ? "rgba(29,78,216,.06)"
                    : "transparent",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  fontFamily: "var(--fb)",
                }}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
                <span
                  style={{
                    fontSize: "0.75rem",
                    color: "var(--ink4)",
                    fontFamily: "var(--fn)",
                  }}
                >
                  {item.labelNp}
                </span>
              </Link>
            );
          })}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
      `}</style>
    </>
  );
}

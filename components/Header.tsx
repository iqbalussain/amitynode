"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { site } from "../lib/site";
import ThemeToggle from "./ThemeToggle";
import Logo from "./Logo";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/#services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/resources", label: "Resources" },
  { href: "/nodedesk", label: "Node Desk" },
  { href: "/blog", label: "Blog" },
  { href: "/quote", label: "Quote" },
];

/** Name of the page the client is currently visiting, shown in the header centre. */
function currentPageName(pathname: string | null): string {
  if (!pathname || pathname === "/") return "Home";
  if (pathname.startsWith("/blog")) return "Blog";
  if (pathname.startsWith("/services")) return "Services";
  if (pathname.startsWith("/about")) return "About";
  if (pathname.startsWith("/faq")) return "FAQ";
  if (pathname.startsWith("/resources")) return "Resources";
  if (pathname.startsWith("/quote")) return "Quote";
  if (pathname.startsWith("/nodedesk/documentation")) return "Node Desk Docs";
  if (pathname.startsWith("/nodedesk/terms")) return "Node Desk Terms";
  if (pathname.startsWith("/nodedesk")) return "Node Desk";
  if (pathname.startsWith("/node-desk-privacy")) return "Node Desk Privacy";
  if (pathname.startsWith("/privacy")) return "Privacy";
  if (pathname.startsWith("/terms")) return "Terms";
  return "Menu";
}

export default function Header() {
  const pathname = usePathname();
  const pageName = currentPageName(pathname);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const close = () => setOpen(false);
  const headerRef = useRef<HTMLElement>(null);
  const lastY = useRef(0);

  // Auto-hide on scroll down, reappear on scroll up or near the top.
  useEffect(() => {
    lastY.current = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const y = window.scrollY;
        const delta = y - lastY.current;
        if (y < 90) {
          setHidden(false);
        } else if (delta > 6) {
          setHidden(true);
          setOpen(false);
        } else if (delta < -6) {
          setHidden(false);
        }
        lastY.current = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Navigating to a new page always brings the bar back.
  useEffect(() => {
    setHidden(false);
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onClick = (e: MouseEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  return (
    <header
      className={`header${hidden ? " header-hidden" : ""}`}
      ref={headerRef}
      onFocus={() => setHidden(false)}
    >
      <div className="wrap header-in">
        <Link className="logo" href="/" aria-label={`${site.name} home`} onClick={close}>
          <Logo />
        </Link>

        <button
          type="button"
          className={`nav-icon-btn${open ? " open" : ""}`}
          aria-expanded={open}
          aria-controls="main-nav"
          aria-label={`${pageName} — ${open ? "close" : "open"} navigation menu`}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="nav-icon-lines" aria-hidden="true">
            <span /><span /><span />
          </span>
          <span className="nav-icon-label">{pageName}</span>
        </button>

        <div className="header-actions">
          <Link className="btn btn-primary header-quote" href="/quote" onClick={close}>
            Request a Quote
          </Link>
          <ThemeToggle />
        </div>
      </div>

      {open && (
        <nav id="main-nav" className="nav-menu" aria-label="Main navigation">
          {NAV.map((item, i) => (
            <Link
              key={item.href}
              href={item.href}
              className={item.label === pageName ? "nav-current" : undefined}
              aria-current={item.label === pageName ? "page" : undefined}
              style={{ animationDelay: `${i * 55}ms` }}
              onClick={close}
            >
              {item.label}
            </Link>
          ))}
          <Link className="btn btn-primary nav-menu-quote" href="/quote" style={{ animationDelay: "385ms" }} onClick={close}>
            Request a Quote
          </Link>
        </nav>
      )}
    </header>
  );
}

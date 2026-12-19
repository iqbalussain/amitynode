"use client";
import Link from "next/link";
import { useState } from "react";
import { site } from "../lib/site";
import ThemeToggle from "./ThemeToggle";
import Logo from "./Logo";

export default function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="header">
      <div className="wrap header-in">
        <Link className="logo" href="/" aria-label={`${site.name} home`} onClick={close}>
          <Logo />
        </Link>
        <button
          className="menu-btn"
          aria-expanded={open}
          aria-controls="main-nav"
          aria-label="Toggle navigation menu"
          onClick={() => setOpen(!open)}
        >
          {open ? "✕" : "☰"}
        </button>
        <nav id="main-nav" className={`nav${open ? " open" : ""}`} aria-label="Main navigation">
          <Link href="/#services" onClick={close}>
            Services
          </Link>
          <Link href="/about" onClick={close}>
            About
          </Link>
          <Link href="/faq" onClick={close}>
            FAQ
          </Link>
          <Link href="/resources" onClick={close}>
            Resources
          </Link>
          <Link href="/blog" onClick={close}>
            Blog
          </Link>
          <Link className="btn btn-primary" href="/quote" onClick={close}>
            Request a Quote
          </Link>
        </nav>
        <div className="header-actions">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

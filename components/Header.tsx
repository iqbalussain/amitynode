"use client";
import Link from "next/link";
import { useState } from "react";
import { site } from "../lib/site";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="header">
      <div className="wrap header-in">
        <Link className="logo" href="/" aria-label={`${site.name} home`} onClick={close}>
          <span className="logo-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <circle cx="5" cy="19" r="2.4" fill="#fff" />
              <circle cx="12" cy="6" r="2.4" fill="#fff" />
              <circle cx="19" cy="16" r="2.4" fill="#fff" />
              <path
                d="M6.5 17 10.8 8M13.8 7.6 17.4 14M7.4 19h9.2"
                stroke="#fff"
                strokeWidth="1.6"
              />
            </svg>
          </span>
          Amity&nbsp;Node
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
          <Link href="/#process" onClick={close}>
            Process
          </Link>
          <Link href="/blog" onClick={close}>
            Blog
          </Link>
          <Link href="/quote" onClick={close}>
            Get a Quote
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

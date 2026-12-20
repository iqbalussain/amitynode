"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Logo from "./Logo";
import { site, whatsappLink } from "../lib/site";
import styles from "../app/blog/blog.module.css";

type Props = {
  title: string;
  url: string;
  slug: string;
  category: string;
  readingMinutes: number;
};

const NAV = [
  { href: "/", label: "Home" },
  { href: "/#services", label: "Services" },
  { href: "/blog", label: "Blog" },
  { href: "/quote", label: "Get a quote" },
];

export function ArticleBar({ category, readingMinutes }: Pick<Props, "category" | "readingMinutes">) {
  const [open, setOpen] = useState(false);
  return (
    <div className={styles.articleBarWrap}>
      <div className={styles.articleBar}>
        <Link href="/" className={styles.barBrand} aria-label="Amity Node home">
          <Logo />
          <span className={styles.barDomain}>amitynode.com</span>
        </Link>

        <div className={styles.barCenter}>
          <span className={styles.barChip}>{category}</span>
          <span className={styles.barRead}>◷ {readingMinutes} min read</span>
          <button
            type="button"
            className={styles.navIconBtn}
            aria-label="Open navigation menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span /><span /><span />
          </button>
        </div>

        <a
          className={styles.barWhats}
          href={whatsappLink("Hello Amity Node, I read your blog and would like to ask about my project.")}
          target="_blank" rel="noreferrer noopener"
        >
          <WhatsIcon /> <span>Message on WhatsApp</span>
        </a>

        {open && (
          <nav className={styles.barMenu} aria-label="Site navigation">
            {NAV.map((item, i) => (
              <Link key={item.href} href={item.href} style={{ animationDelay: `${i * 55}ms` }} onClick={() => setOpen(false)}>
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}

function WhatsIcon() {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3Z"/>
    </svg>
  );
}

const SHARE_TARGETS = (title: string, url: string) => {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  return [
    { key: "whatsapp", label: "WhatsApp", bg: "#25d366", href: `https://wa.me/?text=${t}%20${u}`, glyph: "✆" },
    { key: "facebook", label: "Facebook", bg: "#1877f2", href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, glyph: "f" },
    { key: "x", label: "X", bg: "#0a0a0a", href: `https://twitter.com/intent/tweet?text=${t}&url=${u}`, glyph: "𝕏" },
    { key: "linkedin", label: "LinkedIn", bg: "#0a66c2", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, glyph: "in" },
    { key: "telegram", label: "Telegram", bg: "#229ed9", href: `https://t.me/share/url?url=${u}&text=${t}`, glyph: "➤" },
  ];
};

export function ArticleActions({ title, url, slug }: Pick<Props, "title" | "url" | "slug">) {
  const [liked, setLiked] = useState(false);
  const [burst, setBurst] = useState(0);
  const [sheet, setSheet] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    try { setLiked(localStorage.getItem(`amity-like-${slug}`) === "1"); } catch {}
  }, [slug]);

  function showToast(msg: string) {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2600);
  }

  function toggleLike() {
    const next = !liked;
    setLiked(next);
    try { localStorage.setItem(`amity-like-${slug}`, next ? "1" : "0"); } catch {}
    if (next) { setBurst((b) => b + 1); showToast("Thanks for the love ❤"); }
  }

  async function copyLink(note?: string) {
    try {
      await navigator.clipboard.writeText(url);
      showToast(note ?? "Link copied ✓ Paste it anywhere");
    } catch { showToast(url); }
  }

  async function nativeShare() {
    if (navigator.share) {
      try { await navigator.share({ title, text: title, url }); showToast("Shared ✓"); }
      catch { /* user cancelled */ }
    } else {
      await copyLink();
    }
  }

  return (
    <div className={styles.actions}>
      <button
        type="button"
        className={`${styles.likeBtn} ${liked ? styles.liked : ""}`}
        aria-pressed={liked}
        aria-label={liked ? "Unlike this article" : "Like this article"}
        onClick={toggleLike}
      >
        <span className={styles.heartWrap}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" className={styles.heart}>
            <path d="M12 21s-7.5-4.9-10-9.3C.4 8.6 2.3 5 5.7 5c2 0 3.4 1.1 4.3 2.4h4C15 6.1 16.4 5 18.4 5c3.4 0 5.3 3.6 3.6 6.7C19.5 16.1 12 21 12 21Z" transform="scale(.92) translate(1,0)"
              fill={liked ? "#f43f5e" : "none"} stroke={liked ? "#f43f5e" : "currentColor"} strokeWidth="1.8" strokeLinejoin="round"/>
          </svg>
          {burst > 0 && liked && (
            <span key={burst} className={styles.burst} aria-hidden="true">
              {["❤","💙","🧡","✨","❤","💙","🧡","✨"].map((h, i) => (
                <i key={i} style={{ "--a": `${i * 45}deg`, animationDelay: `${i * 30}ms` } as React.CSSProperties}>{h}</i>
              ))}
            </span>
          )}
        </span>
        {liked ? "Liked" : "Like"} <strong>{liked ? 1 : 0}</strong>
      </button>

      <button type="button" className={styles.shareBtn} aria-haspopup="dialog" aria-expanded={sheet} onClick={() => setSheet(true)}>
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
          <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>
        </svg>
        Share
      </button>

      <Link href="/blog" className={styles.backBtn}>← Back to blog</Link>

      {sheet && (
        <div className={styles.sheetBackdrop} role="presentation" onClick={() => setSheet(false)}>
          <div className={styles.sheet} role="dialog" aria-modal="true" aria-label="Share this article" onClick={(e) => e.stopPropagation()}>
            <div className={styles.sheetHandle} aria-hidden="true" />
            <h3>Share this article</h3>
            <p>{title}</p>
            <div className={styles.sheetGrid}>
              {SHARE_TARGETS(title, url).map((s, i) => (
                <a key={s.key} href={s.href} target="_blank" rel="noreferrer noopener"
                   className={styles.sheetItem} style={{ animationDelay: `${i * 60}ms` }}
                   onClick={() => showToast(`Opening ${s.label}…`)}>
                  <span className={styles.sheetIcon} style={{ background: s.bg }}>{s.glyph}</span>
                  {s.label}
                </a>
              ))}
              <button type="button" className={styles.sheetItem} style={{ animationDelay: "300ms" }}
                onClick={() => copyLink("Link copied ✓ Paste it in Instagram")}>
                <span className={styles.sheetIcon} style={{ background: "linear-gradient(45deg,#f9ce34,#ee2a7b,#6228d7)" }}>◎</span>
                Instagram
              </button>
              <button type="button" className={styles.sheetItem} style={{ animationDelay: "360ms" }} onClick={() => copyLink()}>
                <span className={styles.sheetIcon} style={{ background: "#0b4fd8" }}>🔗</span>
                Copy link
              </button>
              <button type="button" className={styles.sheetItem} style={{ animationDelay: "420ms" }} onClick={nativeShare}>
                <span className={styles.sheetIcon} style={{ background: "#f97316" }}>↗</span>
                More…
              </button>
            </div>
            <button type="button" className={styles.sheetClose} onClick={() => setSheet(false)}>Close</button>
          </div>
        </div>
      )}

      {toast && <div className={styles.toast} role="status"><span className={styles.toastCheck}>✓</span>{toast}</div>}
    </div>
  );
}

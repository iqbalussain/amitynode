"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { services } from "../lib/site";

/* Original line icons (drawn for Amity Node, not copied from any site). */
const ICONS: Record<string, React.ReactNode> = {
  websites: (<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 9h18M6.5 7h.01M9.5 7h.01" /></>),
  "web-apps": (<><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M8 9v11" /></>),
  "android-apps": (<><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M11 18h2" /></>),
  hosting: (<><ellipse cx="12" cy="6" rx="7" ry="3" /><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" /></>),
  "vps-cloud": (<><path d="M7 18a4.5 4.5 0 1 1 .6-8.96A6 6 0 0 1 19 11a3.5 3.5 0 0 1-1 6.9" /><path d="M12 12v9M9.5 18.5 12 21l2.5-2.5" transform="translate(0 -2)" /></>),
  "repairs-support": (<><path d="M14.5 6.5a4 4 0 0 1 5.6-3.7l-3 3 1.4 2.8 3-1a4 4 0 0 1-5.2 4L7 21a2.1 2.1 0 0 1-3-3l9.3-9.3a4 4 0 0 1 1.2-2.2Z" transform="scale(.92) translate(1 0)" /></>),
  "networks-cctv": (<><path d="M3 8a13 13 0 0 1 18 0M6 11.5a8.5 8.5 0 0 1 12 0M9 15a4 4 0 0 1 6 0" /><circle cx="12" cy="18.5" r="1" fill="currentColor" /></>),
  "business-software": (<><path d="M4 20V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14M4 20h16M8 16v-5M12 16V8M16 16v-3" /></>),
  automation: (<><circle cx="6" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><circle cx="18" cy="6" r="2.5" /><path d="M8.5 6H13a2.5 2.5 0 0 1 2.5 2.5M6 8.5V13a2.5 2.5 0 0 0 2.5 2.5h7" /></>),
  maintenance: (<><path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6l7-3Z" /><path d="m9 12 2 2 4-4" /></>),
  other: (<><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5A2.5 2.5 0 1 1 12 12v2" /><circle cx="12" cy="17.5" r=".6" fill="currentColor" /></>),
};

export default function BentoServices() {
  const [open, setOpen] = useState("websites");
  const [reduced, setReduced] = useState(false);
  // Slug whose video has actually started playing; until then the video
  // stays transparent over the white box (same white as the video itself),
  // so no poster/still frame ever flashes before the animation.
  const [playingSlug, setPlayingSlug] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const preloadCache = useRef<Map<string, HTMLVideoElement>>(new Map());
  const flipState = useRef<unknown>(null);
  const gsapRef = useRef<typeof import("gsap").gsap | null>(null);
  const flipRef = useRef<typeof import("gsap/Flip").Flip | null>(null);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    let alive = true;
    Promise.all([import("gsap"), import("gsap/Flip")]).then(([{ gsap }, { Flip }]) => {
      if (!alive) return;
      gsap.registerPlugin(Flip);
      gsapRef.current = gsap;
      flipRef.current = Flip;
    });
    return () => { alive = false; };
  }, []);

  // Warm the browser cache for a card's video before it is opened, so
  // switching cards starts playback immediately with no still-frame flash.
  const preloadVideo = (slug: string) => {
    if (reduced || preloadCache.current.has(slug)) return;
    const v = document.createElement("video");
    v.muted = true;
    v.preload = "auto";
    v.src = `/videos/services/${slug}.mp4`;
    v.load();
    preloadCache.current.set(slug, v);
  };

  // Once the grid scrolls into view, quietly preload every card video
  // (each is only ~70-110 KB) during idle time, one at a time. Skipped on
  // data-saver / very slow connections, where hover/tap preload still helps.
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || reduced) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (conn?.saveData || conn?.effectiveType === "2g" || conn?.effectiveType === "slow-2g") return;
    let cancelled = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const queue = services.map((s) => s.slug).filter((slug) => slug !== open);
        const step = () => {
          if (cancelled) return;
          const next = queue.shift();
          if (!next) return;
          preloadVideo(next);
          const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => void }).requestIdleCallback;
          if (idle) idle(step);
          else window.setTimeout(step, 250);
        };
        step();
      },
      { rootMargin: "200px" },
    );
    io.observe(grid);
    return () => { cancelled = true; io.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  const select = (slug: string) => {
    if (slug === open) return;
    const grid = gridRef.current;
    if (grid && flipRef.current && !reduced) {
      flipState.current = flipRef.current.getState(grid.querySelectorAll(".bento-card"));
      // Flip positions cards absolutely while animating, which collapses
      // the grid to zero height and makes everything below jump up and
      // back. Lock the current height until the animation completes.
      grid.style.minHeight = `${grid.offsetHeight}px`;
    }
    setOpen(slug);
  };

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid || !flipState.current || !flipRef.current || reduced) return;
    flipRef.current.from(flipState.current as never, {
      duration: 0.65,
      ease: "power3.inOut",
      absolute: true,
      scale: false,
      stagger: 0.012,
      onEnter: (els: Element[]) =>
        gsapRef.current?.fromTo(els, { opacity: 0 }, { opacity: 1, duration: 0.4 }),
      onComplete: () => { grid.style.minHeight = ""; },
    });
    flipState.current = null;
  }, [open, reduced]);

  // Play the expanded card's video only while it is on screen.
  useEffect(() => {
    const video = gridRef.current?.querySelector<HTMLVideoElement>(".bento-card.open video");
    if (!video || reduced) return;
    // Start immediately on expand rather than waiting for the observer.
    video.play().catch(() => {});
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, [open, reduced]);

  return (
    <div className="bento-grid" ref={gridRef}>
      {services.map((s) => {
        const expanded = open === s.slug;
        return (
          <article
            key={s.slug}
            className={`bento-card${expanded ? " open" : ""}`}
            onClick={() => select(s.slug)}
            onPointerEnter={() => preloadVideo(s.slug)}
            onFocus={() => preloadVideo(s.slug)}
            onTouchStart={() => preloadVideo(s.slug)}
          >
            <button
              type="button"
              className="bento-head"
              aria-expanded={expanded}
              aria-controls={`bento-panel-${s.slug}`}
              aria-label={`${s.name}${expanded ? " (expanded)" : ""}`}
              onClick={(e) => { e.stopPropagation(); select(s.slug); }}
            >
              <svg className="bento-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {ICONS[s.slug]}
              </svg>
              <span className="bento-name">{s.name}</span>
            </button>

            {expanded && (
              <div className="bento-body" id={`bento-panel-${s.slug}`} role="region" aria-label={s.name}>
                <div className="bento-text">
                  <p>{s.short}</p>
                  <ul>
                    {s.highlights.slice(0, 3).map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                  <div className="bento-actions" onClick={(e) => e.stopPropagation()}>
                    <Link className="btn btn-primary" href={`/services/${s.slug}`}>View service</Link>
                    <Link className="btn btn-ghost" href={`/quote?service=${s.slug}`}>Get a quote</Link>
                  </div>
                </div>
                <div className="bento-video">
                  <video
                    key={s.slug}
                    className={reduced || playingSlug === s.slug ? "is-playing" : ""}
                    src={`/videos/services/${s.slug}.mp4`}
                    /* No poster in normal mode: it is a mid-animation still
                       that flashed before playback started. The white box
                       matches the video background, and the video fades in
                       once it is really playing. Reduced-motion keeps the
                       poster as the static visual (controls, no autoplay). */
                    poster={reduced ? `/videos/services/${s.slug}-poster.jpg` : undefined}
                    muted
                    loop
                    playsInline
                    autoPlay={!reduced}
                    controls={reduced}
                    preload="auto"
                    onPlaying={() => setPlayingSlug(s.slug)}
                    aria-label={`${s.name} animated scene`}
                  />
                </div>
              </div>
            )}

            <span className="bento-arrow" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="m9 5 7 7-7 7" />
              </svg>
            </span>
          </article>
        );
      })}
    </div>
  );
}

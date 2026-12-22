"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { type Service } from "../lib/site";

/**
 * Service card that flips on click/tap (or Enter/Space) to reveal a realistic
 * animated photo for that service, its highlights, and actions.
 */
export default function ServiceCard({
  service,
  index,
  open: openProp,
  onToggle: onToggleProp,
}: {
  service: Service;
  index: number;
  open?: boolean;
  onToggle?: () => void;
}) {
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const onToggle = onToggleProp ?? (() => setOpenState((v) => !v));
  const ref = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [everOpened, setEverOpened] = useState(false);

  useEffect(() => {
    if (open) setEverOpened(true);
    // Keep keyboard focus on the visible face after flipping.
    const active = document.activeElement;
    if (open && active === frontRef.current) closeRef.current?.focus({ preventScroll: true });
    if (!open && active === closeRef.current) frontRef.current?.focus({ preventScroll: true });
  }, [open]);

  const onMove = (e: PointerEvent) => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    if (!open) el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 6}deg) translateY(-4px)`;
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = "";
  };

  return (
    <div
      ref={ref}
      className={`card-flip${open ? " open" : ""}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <div className="card-inner">
        {/* Front face */}
        <button
          ref={frontRef}
          type="button"
          className="card card-face card-front"
          aria-expanded={open}
          aria-label={`${service.name} — show photo and details`}
          onClick={onToggle}
          tabIndex={open ? -1 : 0}
        >
          <span className="card-photo card-cutout" aria-hidden="true"><span className="cutout-orbit-ring" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={service.cutout} alt={service.imageAlt} loading="lazy" />
            <span className="card-cutout-shadow" /><span className="card-photo-shine" />
          </span>
          <span className="num">{String(index + 1).padStart(2, "0")}</span>
          <h3>{service.name}</h3>
          <p>{service.short}</p>
          <span className="more">Tap to see it in motion</span>
        </button>

        {/* Back face */}
        <div className="card card-face card-back" aria-hidden={!open}>
          <button
            ref={closeRef}
            type="button"
            className="card-close"
            aria-label={`Close ${service.name} details`}
            onClick={onToggle}
            tabIndex={open ? 0 : -1}
          >
            ×
          </button>
          {everOpened && (
            <span className="card-back-photo card-cutout" role="img" aria-label={service.imageAlt}>
              <span className="card-back-photo-parallax" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={service.cutout} alt={service.imageAlt} loading="lazy" />
              </span>
              <span className="card-photo-shine" aria-hidden="true" />
            </span>
          )}
          <h3>{service.name}</h3>
          <ul className="card-highlights">
            {service.highlights.slice(0, 3).map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
          <div className="card-actions">
            <Link
              className="btn btn-primary card-btn"
              href={`/services/${service.slug}`}
              tabIndex={open ? 0 : -1}
            >
              View service
            </Link>
            <Link
              className="btn btn-ghost card-btn"
              href={`/quote?service=${service.slug}`}
              tabIndex={open ? 0 : -1}
            >
              Get a quote
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

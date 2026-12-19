"use client";
import Image from "next/image";
import { useRef } from "react";

/**
 * Transparent-background device cutouts floating on white — gentle float,
 * pointer 3D tilt, orbit ring, soft shadow that breathes with the float.
 * Router gets Wi-Fi pulse rings; server/CCTV get blinking LED dots.
 * All motion stops under prefers-reduced-motion (CSS).
 */
const cutouts = [
  {
    src: "/images/products/wifi-router.webp",
    alt: "Wi-Fi router with signal waves",
    width: 900,
    height: 629,
    title: "Wi-Fi & networking",
    text: "Whole-office coverage, planned around your floor layout — no dead corners.",
    kind: "wifi",
  },
  {
    src: "/images/products/server-rack.webp",
    alt: "Server rack with switches, cabling and status lights",
    width: 722,
    height: 900,
    title: "Servers, VPS & cloud",
    text: "Hosting and cloud infrastructure configured, secured and monitored for you.",
    kind: "server",
  },
  {
    src: "/images/products/cctv-camera-cutout.webp",
    alt: "Wall-mounted CCTV security camera",
    width: 900,
    height: 892,
    title: "CCTV & security",
    text: "Clear footage day and night, with secure remote viewing on your phone.",
    kind: "cctv",
  },
] as const;

export default function ProductCutouts() {
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  function onMove(i: number) {
    return (e: React.PointerEvent) => {
      const el = refs.current[i];
      if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--tilt-x", `${(-py * 10).toFixed(2)}deg`);
      el.style.setProperty("--tilt-y", `${(px * 12).toFixed(2)}deg`);
    };
  }
  function onLeave(i: number) {
    return () => {
      const el = refs.current[i];
      if (!el) return;
      el.style.setProperty("--tilt-x", "0deg");
      el.style.setProperty("--tilt-y", "0deg");
    };
  }

  return (
    <div className="cutout-stage">
      {cutouts.map((c, i) => (
        <figure
          className="cutout-card"
          key={c.src}
          onPointerMove={onMove(i)}
          onPointerLeave={onLeave(i)}
        >
          <div
            className="cutout-scene"
            ref={(el) => {
              refs.current[i] = el;
            }}
          >
            <span className="cutout-orbit" aria-hidden="true" />
            <span className="cutout-orbit o2" aria-hidden="true" />
            {c.kind === "wifi" && (
              <>
                <span className="wifi-pulse p1" aria-hidden="true" />
                <span className="wifi-pulse p2" aria-hidden="true" />
                <span className="wifi-pulse p3" aria-hidden="true" />
              </>
            )}
            <span className={`cutout-float f${i + 1}`}>
              <Image
                src={c.src}
                alt={c.alt}
                width={c.width}
                height={c.height}
                sizes="(max-width: 820px) 70vw, 340px"
              />
              {c.kind !== "wifi" && (
                <>
                  <span className="led-dot d1" aria-hidden="true" />
                  <span className="led-dot d2" aria-hidden="true" />
                  <span className="led-dot d3" aria-hidden="true" />
                </>
              )}
            </span>
            <span className={`cutout-shadow s${i + 1}`} aria-hidden="true" />
          </div>
          <figcaption>
            <b>{c.title}</b>
            <span>{c.text}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

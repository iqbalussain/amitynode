"use client";
import { useEffect, useRef, useState } from "react";

const features = [
  {
    word: "One partner",
    title: "One team for everything digital",
    text: "Website, apps, hosting, network and support from a single point of contact — no juggling freelancers, no finger-pointing when something breaks.",
    glyph: "◎",
  },
  {
    word: "Mobile-first",
    title: "Built for the phone in their hand",
    text: "Most of your customers will meet you on a phone. Every site and app we build is designed mobile-first, fast on real networks, and easy to contact you from.",
    glyph: "▣",
  },
  {
    word: "Secure",
    title: "Secured, backed up, maintained",
    text: "SSL, hardened servers, regular updates and backups. Maintenance plans keep your website and systems patched, monitored and running smoothly.",
    glyph: "⛨",
  },
  {
    word: "On WhatsApp",
    title: "Support where you already are",
    text: "Questions, changes or a problem? Message us on WhatsApp at +968 78301334 and talk to the people who built your system — honest advice, clear next steps.",
    glyph: "✦",
  },
];

export default function StickyFeatures() {
  const [active, setActive] = useState(0);
  const blockRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const idx = Number((e.target as HTMLElement).dataset.index);
            if (!Number.isNaN(idx)) setActive(idx);
          }
        });
      },
      { rootMargin: "-42% 0px -42% 0px", threshold: 0 },
    );
    blockRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section className="section sticky-section" aria-label="Why Amity Node">
      <div className="wrap">
        <span className="eyebrow">Why Amity Node</span>
        <h2>
          Built like a product. <span className="grad-text">Delivered like a partner.</span>
        </h2>
        <div className="sticky-grid">
          <div className="sticky-visual" aria-hidden="true">
            {features.map((f, i) => (
              <div key={f.word} className={`sticky-layer layer-${i}${active === i ? " on" : ""}`}>
                <span className="sticky-glyph">{f.glyph}</span>
                <span className="sticky-word">{f.word}</span>
                <span className="sticky-dots">
                  {features.map((_, d) => (
                    <i key={d} className={d === active ? "on" : ""} />
                  ))}
                </span>
              </div>
            ))}
          </div>
          <div className="sticky-blocks">
            {features.map((f, i) => (
              <div
                key={f.word}
                data-index={i}
                ref={(el) => {
                  blockRefs.current[i] = el;
                }}
                className={`sticky-block${active === i ? " on" : ""}`}
              >
                <b className="grad-text">{String(i + 1).padStart(2, "0")}</b>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

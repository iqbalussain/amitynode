"use client";
import { useState } from "react";
import Reveal from "./Reveal";
import ServiceCard from "./ServiceCard";
import { services } from "../lib/site";

/** Services grid — one flip card open at a time. */
export default function ServiceCards() {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  return (
    <div className="cards">
      {services.map((s, i) => (
        <Reveal key={s.slug} delay={(i % 3) * 90}>
          <ServiceCard
            service={s}
            index={i}
            open={openSlug === s.slug}
            onToggle={() => setOpenSlug((cur) => (cur === s.slug ? null : s.slug))}
          />
        </Reveal>
      ))}
    </div>
  );
}

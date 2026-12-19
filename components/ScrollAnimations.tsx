"use client";
import { useEffect } from "react";

/**
 * GSAP + ScrollTrigger scroll animations, loaded dynamically on the client.
 * Initial hidden states are set by GSAP only (never in CSS), so content is
 * fully visible if JS fails, and everything is skipped under
 * prefers-reduced-motion. No pinning / scroll hijacking.
 */
export default function ScrollAnimations() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;

    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        // Hero entrance: headline + supporting elements rise in sequence.
        gsap.from(".hero-in > *", {
          y: 44,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
          stagger: 0.12,
          clearProps: "transform,opacity",
        });
        gsap.from(".vector-network", {
          opacity: 0,
          x: 40,
          duration: 1.4,
          ease: "power2.out",
          delay: 0.3,
          clearProps: "transform,opacity",
        });

        // Section headings: clip/slide reveal.
        gsap.utils.toArray<HTMLElement>(".section h2, .cine h2, .cta h2").forEach((el) => {
          gsap.from(el, {
            y: 56,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 86%" },
            clearProps: "transform,opacity",
          });
        });

        // Eyebrow labels slide in from the left with their rule.
        gsap.utils.toArray<HTMLElement>(".eyebrow").forEach((el) => {
          gsap.from(el, {
            x: -28,
            opacity: 0,
            duration: 0.7,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 90%" },
            clearProps: "transform,opacity",
          });
        });

        // Service cards + gallery + process steps: staggered rise.
        [".cards .card", ".process .step", ".lottie-strip .lottie-card", ".checklist"].forEach(
          (selector) => {
            const items = gsap.utils.toArray<HTMLElement>(selector);
            if (!items.length) return;
            gsap.from(items, {
              y: 48,
              opacity: 0,
              duration: 0.8,
              ease: "power3.out",
              stagger: 0.08,
              scrollTrigger: { trigger: items[0], start: "top 88%" },
              clearProps: "transform,opacity",
            });
          },
        );

        // Cutout cards: rise + rotate in.
        gsap.from(".cutout-card", {
          y: 70, rotation: -3, opacity: 0, duration: 0.95, ease: "power3.out", stagger: 0.14,
          scrollTrigger: { trigger: ".cutout-stage", start: "top 86%" },
          clearProps: "transform,opacity",
        });

        // Showcase / product imagery: gentle parallax + scale settle.
        gsap.utils
          .toArray<HTMLElement>(".cine-visual img, .product-photo img")
          .forEach((img) => {
            gsap.fromTo(
              img,
              { yPercent: -4, scale: 1.06 },
              {
                yPercent: 4,
                scale: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: img,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          });

        // Vector line art: lines draw themselves as they enter.
        gsap.utils.toArray<SVGPathElement>(".vector-line").forEach((path) => {
          const len = path.getTotalLength();
          gsap.fromTo(
            path,
            { strokeDasharray: len, strokeDashoffset: len },
            {
              strokeDashoffset: 0,
              duration: 1.6,
              ease: "power2.inOut",
              scrollTrigger: { trigger: path, start: "top 92%" },
              onComplete: () => path.removeAttribute("style"),
            },
          );
        });

        // Process numbers: count-up feel via a rise + rule draw.
        gsap.utils.toArray<HTMLElement>(".process .step").forEach((step, i) => {
          gsap.from(step.querySelector("b"), {
            y: 24,
            opacity: 0,
            duration: 0.6,
            delay: i * 0.05,
            ease: "power2.out",
            scrollTrigger: { trigger: step, start: "top 88%" },
            clearProps: "transform,opacity",
          });
        });
      });
    })();

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return null;
}

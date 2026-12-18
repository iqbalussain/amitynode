"use client";
import { useEffect, useRef } from "react";
import type { AnimationItem } from "lottie-web";

/**
 * Decorative looping Lottie animation (original JSON in /public/lottie).
 * Player is dynamically imported client-side only; pauses off-screen and
 * renders a static frame under prefers-reduced-motion. `playing=false`
 * pauses it (e.g. a closed flip card) without unmounting.
 */
export default function LottiePlayer({
  src,
  className,
  playing = true,
}: {
  src: string;
  className?: string;
  playing?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const animRef = useRef<AnimationItem | null>(null);
  const visibleRef = useRef(false);
  const playingRef = useRef(playing);
  playingRef.current = playing;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let io: IntersectionObserver | null = null;
    let cancelled = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    import("lottie-web").then((mod) => {
      if (cancelled || !ref.current) return;
      const lottie = mod.default;
      const anim = lottie.loadAnimation({
        container: ref.current,
        renderer: "svg",
        loop: true,
        autoplay: false,
        path: src,
      });
      animRef.current = anim;
      if (reduced) {
        // Static frame part-way through so the artwork is complete.
        anim.addEventListener("DOMLoaded", () => anim.goToAndStop(45, true));
        return;
      }
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            visibleRef.current = e.isIntersecting;
            if (e.isIntersecting && playingRef.current) anim.play();
            else anim.pause();
          });
        },
        { threshold: 0.15 },
      );
      io.observe(el);
    });

    return () => {
      cancelled = true;
      io?.disconnect();
      animRef.current?.destroy();
      animRef.current = null;
    };
  }, [src]);

  useEffect(() => {
    const anim = animRef.current;
    if (!anim) return;
    if (playing && visibleRef.current) anim.play();
    else if (!playing) anim.pause();
  }, [playing]);

  return <div ref={ref} className={className} aria-hidden="true" />;
}

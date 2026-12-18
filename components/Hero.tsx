"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { quoteLink } from "../lib/site";
import LottiePlayer from "./LottiePlayer";
import VectorNetwork from "./VectorNetwork";

const words = ["Websites", "Web Apps", "Android Apps", "Automation", "Cloud", "IT Support"];

function NodesCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0,
      h = 0,
      raf = 0;
    const mouse = { x: -9999, y: -9999 };
    type P = { x: number; y: number; vx: number; vy: number; r: number };
    let pts: P[] = [];
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(90, Math.max(28, Math.floor((w * h) / 22000)));
      pts = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: 1.2 + Math.random() * 2,
      }));
    };
    const draw = () => {
      const dark = document.documentElement.dataset.theme === "dark";
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      }
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i],
            b = pts[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 150) {
            ctx.strokeStyle = dark
              ? `rgba(79,168,160,${(1 - d / 150) * 0.35})`
              : `rgba(15,92,92,${(1 - d / 150) * 0.4})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        const p = pts[i];
        const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (md < 190) {
          ctx.strokeStyle = dark
            ? `rgba(79,168,160,${(1 - md / 190) * 0.6})`
            : `rgba(15,92,92,${(1 - md / 190) * 0.65})`;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
        ctx.fillStyle = dark ? "rgba(160,210,255,.9)" : "rgba(15,92,92,.75)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    const loop = () => {
      draw();
      raf = requestAnimationFrame(loop);
    };
    resize();
    if (reduced) draw();
    else loop();
    const onResize = () => {
      resize();
      if (reduced) draw();
    };
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" />;
}

export default function Hero() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % words.length), 2400);
    return () => clearInterval(t);
  }, []);
  return (
    <section className="hero">
      <NodesCanvas />
      <VectorNetwork />
      <LottiePlayer src="/lottie/connected-nodes.json" className="hero-lottie" />
      <div className="hero-fade" aria-hidden="true" />
      <div className="wrap hero-in">
        <span className="eyebrow">Amity Node · Oman &amp; International</span>
        <h1>
          We build{" "}
          <span className="rotator" aria-hidden="true">
            <span key={words[i]} className="grad-text">
              {words[i]}
            </span>
          </span>
          <span className="sr-only">websites, apps, automation, cloud and IT support</span>
          <br />
          that move business forward.
        </h1>
        <p>
          An independent digital technology studio for websites, custom software, automation, cloud
          infrastructure and dependable IT support — one partner, end to end.
        </p>
        <div className="hero-ctas">
          <Link className="btn btn-primary" href="/quote">
            Request a Quote
          </Link>
          <a className="btn btn-ghost" href={quoteLink} target="_blank" rel="noreferrer">
            WhatsApp Us
          </a>
          <a className="btn btn-ghost" href="#services">
            Explore Services
          </a>
        </div>
        <p className="hero-note">Free initial discussion · Reply on WhatsApp · No obligation</p>
      </div>
      <style>{`.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}`}</style>
    </section>
  );
}

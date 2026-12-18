"use client";
import { useEffect, useRef, useState } from "react";

/**
 * "Product film" panel: a looping canvas animation (dashboard building itself,
 * packets flowing between connected devices). Pause/play, off-screen pause,
 * reduced-motion starts paused on a static frame.
 */
export default function FilmPanel() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);
  const stateRef = useRef({ playing: false, visible: false });

  useEffect(() => {
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(isReduced);
    if (!isReduced) setPlaying(true);
  }, []);

  useEffect(() => {
    stateRef.current.playing = playing;
  }, [playing]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let w = 0;
    let h = 0;
    let raf = 0;
    let start = performance.now();
    let pausedAt = 0;
    let elapsedBeforePause = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const rr = (x: number, y: number, rw: number, rh: number, r: number) => {
      ctx.beginPath();
      ctx.roundRect(x, y, rw, rh, r);
    };
    const ease = (t: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

    // Device nodes around the dashboard (relative coords)
    const devices = [
      { x: 0.08, y: 0.24, label: "Website" },
      { x: 0.08, y: 0.76, label: "Android" },
      { x: 0.92, y: 0.24, label: "Cloud" },
      { x: 0.92, y: 0.76, label: "CCTV" },
      { x: 0.5, y: 0.07, label: "Automation" },
    ];

    const draw = (now: number) => {
      const t = ((now - start) / 1000) % 10; // 10s loop
      ctx.clearRect(0, 0, w, h);

      // backdrop glow
      const g = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.62);
      g.addColorStop(0, "rgba(47,123,255,.20)");
      g.addColorStop(0.55, "rgba(139,92,255,.10)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // dashboard panel geometry
      const pw = Math.min(w * 0.56, 620);
      const ph = Math.min(h * 0.68, 380);
      const px = (w - pw) / 2;
      const py = (h - ph) / 2 + (1 - ease(t / 0.9)) * 46;
      const panelIn = ease(t / 0.9);

      // connection lines + flowing packets (under panel edges)
      const cx = w / 2;
      const cy = h / 2;
      devices.forEach((d, i) => {
        const dx = d.x * w;
        const dy = d.y * h;
        ctx.strokeStyle = "rgba(110,165,255,.35)";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 7]);
        ctx.lineDashOffset = -now / 40;
        ctx.beginPath();
        ctx.moveTo(dx, dy);
        ctx.lineTo(cx, cy);
        ctx.stroke();
        ctx.setLineDash([]);
        // packets
        for (let k = 0; k < 2; k++) {
          const p = (t / 2.4 + i * 0.19 + k * 0.5) % 1;
          const qx = dx + (cx - dx) * p;
          const qy = dy + (cy - dy) * p;
          ctx.fillStyle = k ? "rgba(139,92,255,.95)" : "rgba(53,211,255,.95)";
          ctx.beginPath();
          ctx.arc(qx, qy, 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
        // device node
        const pop = ease((t - 0.25 - i * 0.14) / 0.5);
        ctx.globalAlpha = pop;
        ctx.fillStyle = "rgba(13,20,38,.92)";
        ctx.strokeStyle = "rgba(120,180,255,.65)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(dx, dy, 26 * (0.7 + 0.3 * pop), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#35d3ff";
        ctx.beginPath();
        ctx.arc(dx, dy, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(220,232,255,.92)";
        ctx.font = "600 12px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(d.label, dx, dy + 44);
        ctx.globalAlpha = 1;
      });

      // panel
      ctx.globalAlpha = panelIn;
      ctx.shadowColor = "rgba(0,0,0,.55)";
      ctx.shadowBlur = 50;
      ctx.shadowOffsetY = 24;
      rr(px, py, pw, ph, 18);
      ctx.fillStyle = "#0b1122";
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.strokeStyle = "rgba(148,170,255,.35)";
      ctx.lineWidth = 1.4;
      rr(px, py, pw, ph, 18);
      ctx.stroke();
      // title bar
      ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(px + 22 + i * 20, py + 22, 5.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = "rgba(167,178,204,.9)";
      ctx.font = "600 12.5px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("Amity Node — everything connected", px + 92, py + 27);
      ctx.strokeStyle = "rgba(148,170,255,.18)";
      ctx.beginPath();
      ctx.moveTo(px, py + 42);
      ctx.lineTo(px + pw, py + 42);
      ctx.stroke();

      const ix = px + 26;
      const iw = pw - 52;
      // headline skeleton -> text
      const headIn = ease((t - 0.7) / 0.7);
      ctx.globalAlpha = panelIn * headIn;
      ctx.fillStyle = "#f2f5ff";
      ctx.font = `800 ${Math.max(19, pw * 0.045)}px system-ui, sans-serif`;
      ctx.fillText("One partner. Every system.", ix, py + 82);
      ctx.globalAlpha = panelIn;

      // animated chart
      const chartY = py + 104;
      const chartH = ph * 0.34;
      const chartW = iw * 0.62;
      rr(ix, chartY, chartW, chartH, 12);
      ctx.fillStyle = "rgba(255,255,255,.04)";
      ctx.fill();
      ctx.strokeStyle = "rgba(148,170,255,.2)";
      ctx.stroke();
      const pts = [0.72, 0.58, 0.64, 0.42, 0.48, 0.3, 0.18];
      const drawP = ease((t - 1.2) / 2.2);
      ctx.beginPath();
      pts.forEach((v, i) => {
        const x = ix + 16 + (i / (pts.length - 1)) * (chartW - 32);
        const y = chartY + 14 + v * (chartH - 28);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      const grad = ctx.createLinearGradient(ix, 0, ix + chartW, 0);
      grad.addColorStop(0, "#35d3ff");
      grad.addColorStop(1, "#8b5cff");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3.4;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.setLineDash([chartW * 1.6]);
      ctx.lineDashOffset = chartW * 1.6 * (1 - drawP);
      ctx.stroke();
      ctx.setLineDash([]);

      // stat cards sliding in
      const cards = ["Enquiries", "Uptime checks", "Support"];
      cards.forEach((label, i) => {
        const inP = ease((t - 1.7 - i * 0.45) / 0.6);
        const cw = iw * 0.32;
        const chh = chartH / 3 - 8;
        const cardX = ix + chartW + 16 + (1 - inP) * 40;
        const cardY = chartY + i * (chartH / 3);
        ctx.globalAlpha = panelIn * inP;
        rr(cardX, cardY, cw, chh, 10);
        ctx.fillStyle = "rgba(255,255,255,.05)";
        ctx.fill();
        ctx.strokeStyle = "rgba(148,170,255,.22)";
        ctx.stroke();
        ctx.fillStyle = "#35d3ff";
        ctx.beginPath();
        ctx.arc(cardX + 16, cardY + chh / 2, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(226,235,255,.95)";
        ctx.font = "600 12.5px system-ui, sans-serif";
        ctx.fillText(label, cardX + 30, cardY + chh / 2 + 4);
        ctx.globalAlpha = panelIn;
      });

      // bottom progress / status bar
      const barY = py + ph - 44;
      rr(ix, barY, iw, 10, 5);
      ctx.fillStyle = "rgba(255,255,255,.10)";
      ctx.fill();
      const fill = ease((t - 3) / 4.5);
      if (fill > 0) {
        rr(ix, barY, iw * fill, 10, 5);
        ctx.fillStyle = grad;
        ctx.fill();
      }
      ctx.fillStyle = "rgba(167,178,204,.95)";
      ctx.font = "600 12px system-ui, sans-serif";
      ctx.fillText(
        t < 3 ? "Designing…" : t < 7.5 ? "Building & connecting…" : "Live — supported by Amity Node",
        ix,
        barY - 12,
      );
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const shouldRun = () => stateRef.current.playing && stateRef.current.visible;
    let running = false;
    const sync = () => {
      if (shouldRun() && !running) {
        running = true;
        start = performance.now() - elapsedBeforePause * 1000;
        raf = requestAnimationFrame(loop);
      } else if (!shouldRun() && running) {
        running = false;
        cancelAnimationFrame(raf);
        elapsedBeforePause = (performance.now() - start) / 1000;
        pausedAt = performance.now();
        draw(start + Math.max(elapsedBeforePause, 4.2) * 1000);
      }
    };

    resize();
    draw(performance.now() + 4200); // settled static frame before first play
    const io = new IntersectionObserver(
      (entries) => {
        stateRef.current.visible = entries[0].isIntersecting;
        sync();
      },
      { threshold: 0.15 },
    );
    io.observe(wrap);
    const onResize = () => {
      resize();
      if (!shouldRun()) draw(start + Math.max(elapsedBeforePause, 4.2) * 1000);
    };
    window.addEventListener("resize", onResize);
    const poll = window.setInterval(sync, 350);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(poll);
      io.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section className="section film-section" aria-label="Amity Node product film">
      <div className="wrap">
        <span className="eyebrow">See it in motion</span>
        <h2>
          Everything connected. <span className="grad-text">One dashboard.</span>
        </h2>
        <p className="lead">
          Your website, apps, cloud and cameras — designed, built and supported by one team.
        </p>
        <div className="film" ref={wrapRef}>
          <canvas
            ref={canvasRef}
            role="img"
            aria-label="Animated illustration: a dashboard building itself while data packets flow between a website, Android app, cloud server, CCTV camera and automation, all connected through Amity Node."
          />
          <button
            type="button"
            className="film-btn"
            onClick={() => setPlaying((p) => !p)}
            aria-pressed={playing}
            aria-label={playing ? "Pause animation" : "Play animation"}
          >
            {playing ? "❚❚ Pause" : "▶ Play"}
          </button>
          {reduced && !playing ? (
            <span className="film-note">Animation paused for reduced motion</span>
          ) : null}
        </div>
      </div>
    </section>
  );
}

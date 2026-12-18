"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Full-width cinematic loop video section. Tries each source in order
 * (e.g. the all-services film, falling back to the networking loop); the
 * poster image is always rendered underneath so a missing/failed file
 * never breaks the layout. Autoplay is muted/looped/playsInline, disabled
 * under reduced-motion, paused off-screen, with a pause/play control.
 */
function VideoShowcase({
  sources,
  poster,
  label,
  children,
}: {
  sources: string[];
  poster: string;
  label: string;
  children: ReactNode;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const [playing, setPlaying] = useState(false);
  const [sourceIndex, setSourceIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  const userPaused = useRef(false);

  const advance = () => {
    setPlaying(false);
    if (sourceIndex + 1 < sources.length) setSourceIndex(sourceIndex + 1);
    else setFailed(true);
  };

  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section || failed) return;
    // The file may have 404'd before hydration, missing React's onError.
    if (video.error) {
      advance();
      return;
    }
    const onErr = () => advance();
    video.addEventListener("error", onErr);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            if (!reduced && !userPaused.current) {
              video.play().catch(() => {
                // Missing/unplayable file -> try the next source.
                if (video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
                  advance();
                }
              });
            }
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.25 },
    );
    io.observe(section);
    return () => {
      io.disconnect();
      video.removeEventListener("error", onErr);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceIndex, failed]);

  const toggle = () => {
    const video = videoRef.current;
    if (!video || failed) return;
    if (video.paused) {
      userPaused.current = false;
      video.play().catch(() => advance());
    } else {
      userPaused.current = true;
      video.pause();
    }
  };

  return (
    <section className="video-section" ref={sectionRef} aria-label={label}>
      <div className="video-media" aria-hidden="true">
        {/* Poster is always rendered underneath; video covers it once playing. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={poster} alt="" />
        {!failed && (
          <video
            key={sources[sourceIndex]}
            ref={videoRef}
            src={sources[sourceIndex]}
            poster={poster}
            muted
            loop
            playsInline
            preload="metadata"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onError={advance}
            style={{ position: "absolute", inset: 0 }}
          />
        )}
        <div className="video-shade" />
      </div>
      {!failed && (
        <button
          type="button"
          className="video-btn"
          onClick={toggle}
          aria-pressed={playing}
          aria-label={playing ? `Pause ${label} video` : `Play ${label} video`}
        >
          {playing ? "❚❚ Pause" : "▶ Play"}
        </button>
      )}
      <div className="video-in">{children}</div>
    </section>
  );
}

const ghostOnVideo = {
  color: "#fff",
  borderColor: "rgba(255,255,255,.45)",
  background: "rgba(255,255,255,.08)",
} as const;

/**
 * Hero-adjacent all-services film: web design on a monitor, camera moving
 * through the site into networking and connected systems. Prefers
 * /videos/all-services.mp4, gracefully falling back to the networking
 * loop (then the poster) until that file arrives.
 */
export function AllServicesVideo() {
  return (
    <VideoShowcase
      sources={["/videos/all-services.mp4", "/videos/networking-loop.mp4"]}
      poster="/images/devices-dashboard.webp"
      label="All Amity Node services"
    >
      <span className="eyebrow">One team · Eleven services</span>
      <h2>
        From first sketch to <span className="grad-text">fully connected.</span>
      </h2>
      <p className="lead">
        Web design, apps, cloud, networks and CCTV — watch every Amity Node service connect into
        one system for your business.
      </p>
      <div className="hero-ctas">
        <Link className="btn btn-primary" href="#services">
          Explore all services
        </Link>
        <Link className="btn btn-ghost" href="/services/websites" style={ghostOnVideo}>
          Start with a website
        </Link>
      </div>
    </VideoShowcase>
  );
}

export default function NetworkVideo() {
  return (
    <VideoShowcase
      sources={["/videos/networking-loop.mp4"]}
      poster="/images/network-switch.webp"
      label="Networking and CCTV in action"
    >
      <span className="eyebrow">Networks &amp; CCTV</span>
      <h2>
        Networking that <span className="grad-text">never sleeps.</span>
      </h2>
      <p className="lead">
        Structured cabling, managed switches, whole-building Wi-Fi and CCTV with remote viewing —
        designed, installed and supported by one team, so your office stays connected and covered.
      </p>
      <div className="hero-ctas">
        <Link className="btn btn-primary" href="/services/networks-cctv">
          Explore Networks &amp; CCTV
        </Link>
        <Link className="btn btn-ghost" href="/services/repairs-support" style={ghostOnVideo}>
          Repairs &amp; Support
        </Link>
      </div>
    </VideoShowcase>
  );
}

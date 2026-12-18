import Image from "next/image";
import Link from "next/link";
import Parallax from "./Parallax";
import Reveal from "./Reveal";

/* Photorealistic, unbranded product visuals generated for Amity Node. */

function WebVisual() {
  return (
    <div className="cine-visual">
      <div className="cine-glow" aria-hidden="true" />
      <figure className="product-photo main" style={{ margin: 0 }}>
        <Image
          src="/images/devices-dashboard.webp"
          alt="Laptop, tablet and phone showing a business dashboard"
          width={1920}
          height={1280}
          sizes="(max-width: 960px) 92vw, 620px"
          priority
        />
        <figcaption>Websites · Web apps · Android apps</figcaption>
      </figure>
      <span className="float-chip fc1" aria-hidden="true">Fast loading</span>
      <span className="float-chip fc2" aria-hidden="true">WhatsApp enquiries</span>
      <span className="float-chip fc3" aria-hidden="true">Blog built in</span>
    </div>
  );
}

function CloudVisual() {
  return (
    <div className="cine-visual">
      <div className="cine-glow violet" aria-hidden="true" />
      <figure className="product-photo main" style={{ margin: 0 }}>
        <Image
          src="/images/network-switch.webp"
          alt="Managed network switch and router with connected ethernet cables and status lights"
          width={1920}
          height={1280}
          sizes="(max-width: 960px) 92vw, 620px"
        />
        <figcaption>Hosting · VPS &amp; cloud infrastructure</figcaption>
      </figure>
      <span className="float-chip fc1" aria-hidden="true">SSL &amp; backups</span>
      <span className="float-chip fc2" aria-hidden="true">Secured &amp; monitored</span>
      <span className="float-chip fc3" aria-hidden="true">Scales with you</span>
    </div>
  );
}

function NetworkVisual() {
  return (
    <div className="cine-visual">
      <div className="cine-glow" aria-hidden="true" />
      <figure className="product-photo main" style={{ margin: 0 }}>
        <Image
          src="/images/access-point.webp"
          alt="Ceiling-mounted wireless access point providing whole-office Wi-Fi coverage"
          width={1920}
          height={1280}
          sizes="(max-width: 960px) 92vw, 620px"
        />
        <figcaption>Whole-office Wi-Fi</figcaption>
      </figure>
      <figure className="product-photo small" style={{ margin: 0 }}>
        <Image
          src="/images/cctv-camera.webp"
          alt="Wall-mounted CCTV security camera"
          width={1920}
          height={1280}
          sizes="(max-width: 960px) 46vw, 300px"
        />
        <figcaption>CCTV remote viewing</figcaption>
      </figure>
      <span className="float-chip fc1" aria-hidden="true">Repairs &amp; support</span>
    </div>
  );
}

type Cine = {
  id: string;
  eyebrow: string;
  titleA: string;
  titleGrad: string;
  text: string;
  cta: string;
  href: string;
  altHref: string;
  altCta: string;
  flip?: boolean;
  visual: () => React.ReactNode;
};

const sections: Cine[] = [
  {
    id: "web-apps",
    eyebrow: "Websites · Web Apps · Android Apps",
    titleA: "Your business,",
    titleGrad: "beautifully online.",
    text: "Premium websites, web applications and Android apps — cinematic, fast and mobile-first, designed like a product and built to turn visitors into enquiries.",
    cta: "Explore Websites",
    href: "/services/websites",
    altHref: "/services/android-apps",
    altCta: "Android Apps",
    visual: WebVisual,
  },
  {
    id: "cloud-hosting",
    eyebrow: "Hosting · VPS & Cloud · Maintenance",
    titleA: "Infrastructure that",
    titleGrad: "just stays up.",
    text: "Hosting, VPS and cloud servers configured, secured and maintained for you — SSL, backups, monitoring and updates handled, so you can focus on the business.",
    cta: "Explore VPS & Cloud",
    href: "/services/vps-cloud",
    altHref: "/services/hosting",
    altCta: "Hosting",
    flip: true,
    visual: CloudVisual,
  },
  {
    id: "networks-support",
    eyebrow: "Networks & CCTV · Repairs & Support",
    titleA: "Every corner,",
    titleGrad: "connected & covered.",
    text: "Office networks, whole-building Wi-Fi and CCTV systems, plus dependable repairs and day-to-day IT support when something stops working.",
    cta: "Explore Networks & CCTV",
    href: "/services/networks-cctv",
    altHref: "/services/repairs-support",
    altCta: "Repairs & Support",
    visual: NetworkVisual,
  },
];

export default function Showcases({ only }: { only?: string }) {
  const list = only ? sections.filter((s) => s.id === only) : sections;
  return (
    <>
      {list.map((s) => {
        const Visual = s.visual;
        return (
          <section key={s.id} className={`cine${s.flip ? " flip" : ""}`} aria-label={s.eyebrow}>
            <div className="cine-bg" aria-hidden="true" />
            <div className="wrap cine-in">
              <Reveal className="cine-copy">
                <span className="eyebrow">{s.eyebrow}</span>
                <h2>
                  {s.titleA} <span className="grad-text">{s.titleGrad}</span>
                </h2>
                <p className="lead">{s.text}</p>
                <div className="hero-ctas">
                  <Link className="btn btn-primary" href={s.href}>
                    {s.cta}
                  </Link>
                  <Link className="btn btn-ghost" href={s.altHref}>
                    {s.altCta}
                  </Link>
                </div>
              </Reveal>
              <Parallax className="cine-stage">
                <Visual />
              </Parallax>
            </div>
          </section>
        );
      })}
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Reveal from "../../../components/Reveal";
import ServiceCard from "../../../components/ServiceCard";
import { getService, ogImage, services, whatsappLink } from "../../../lib/site";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return { title: "Service not found" };
  return {
    title: service.name,
    description: service.short,
    openGraph: { title: `${service.name} | Amity Node`, description: service.short, images: [ogImage] },
    twitter: { card: "summary_large_image", images: [ogImage.url] },
  };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();
  const others = services.filter((s) => s.slug !== slug).slice(0, 3);
  const quote = whatsappLink(
    `Hello Amity Node, I would like a quote for ${service.name}. Here are my requirements: `,
  );
  return (
    <main>
      <section className="hero" style={{ minHeight: "auto" }}>
        <div className="wrap hero-in">
          <span className="eyebrow">Amity Node Services</span>
          <h1>{service.name}</h1>
          <p>{service.description}</p>
          <div className="hero-ctas">
            <Link className="btn btn-primary" href={`/quote?service=${service.slug}`}>
              Request a Quote
            </Link>
            <a className="btn btn-ghost" href={quote} target="_blank" rel="noreferrer">
              WhatsApp Us
            </a>
            <Link className="btn btn-ghost" href="/#services">
              All Services
            </Link>
          </div>
          <p className="hero-note">
            Quote requested — price to be confirmed after review of your requirements.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">What&apos;s included</span>
            <h2>
              What you <span className="grad-text">get</span>
            </h2>
          </Reveal>
          <div className="cards" style={{ gridTemplateColumns: undefined }}>
            {service.highlights.map((h, i) => (
              <Reveal key={h} delay={i * 80}>
                <div className="card" style={{ cursor: "default" }}>
                  <span className="num">{String(i + 1).padStart(2, "0")}</span>
                  <h3 style={{ fontSize: "1.25rem" }}>{h}</h3>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">Keep exploring</span>
            <h2>
              Other <span className="grad-text">services</span>
            </h2>
          </Reveal>
          <div className="cards">
            {others.map((s, i) => (
              <Reveal key={s.slug} delay={i * 90}>
                <ServiceCard service={s} index={services.indexOf(s)} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Reveal from "../../../components/Reveal";
import ServiceCard from "../../../components/ServiceCard";
import { getPosts } from "../../../lib/posts";
import {
  breadcrumbSchema,
  jsonLdScript,
  metaDescription,
  publisherSchema,
  relatedPostsForService,
} from "../../../lib/seo";
import { getService, ogImage, services, site, whatsappLink } from "../../../lib/site";

// Related blog posts refresh hourly without a redeploy.
export const revalidate = 3600;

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
    title: `${service.name} in Oman`,
    description: metaDescription(service.description),
    alternates: {
      canonical: `/services/${service.slug}`,
      types: { "application/rss+xml": [{ url: "/feed.xml", title: "Amity Node Blog" }] },
    },
    openGraph: {
      title: `${service.name} in Oman | Amity Node`,
      description: service.short,
      url: `/services/${service.slug}`,
      siteName: site.name,
      locale: "en_OM",
      type: "website",
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: `${service.name} in Oman | Amity Node`,
      description: service.short,
      images: [{ url: ogImage.url, alt: ogImage.alt }],
    },
  };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();
  const others = services.filter((s) => s.slug !== slug).slice(0, 3);
  const relatedPosts = relatedPostsForService(await getPosts(), service.slug);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${site.url}/services/${service.slug}#service`,
        name: service.name,
        description: service.description,
        url: `${site.url}/services/${service.slug}`,
        provider: publisherSchema,
        areaServed: "OM",
      },
      breadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Services", path: "/#services" },
        { name: service.name, path: `/services/${service.slug}` },
      ]),
    ],
  };
  const quote = whatsappLink(
    `Hello Amity Node, I would like a quote for ${service.name}. Here are my requirements: `,
  );
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
      />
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
      {relatedPosts.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <Reveal>
              <span className="eyebrow">From the blog</span>
              <h2>
                Related <span className="grad-text">articles</span>
              </h2>
            </Reveal>
            <div className="cards">
              {relatedPosts.map((post, i) => (
                <Reveal key={post._id} delay={i * 90}>
                  <Link className="card" href={`/blog/${post.slug}`}>
                    <h3 style={{ fontSize: "1.25rem" }}>{post.title}</h3>
                    <p>{post.excerpt}</p>
                    <span>Read article →</span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

import Link from "next/link";
import FilmPanel from "../components/FilmPanel";
import Hero from "../components/Hero";
import Image from "next/image";
import NetworkVideo, { AllServicesVideo } from "../components/NetworkVideo";
import Reveal from "../components/Reveal";
import Showcases from "../components/Showcases";
import StickyFeatures from "../components/StickyFeatures";
import BentoServices from "../components/BentoServices";
import ProductCutouts from "../components/ProductCutouts";
import { getPosts, type PostSummary } from "../lib/posts";
import { processSteps, quoteLink, services } from "../lib/site";

export const dynamic = "force-dynamic";

async function latestPosts(): Promise<PostSummary[]> {
  try {
    return (await getPosts()).slice(0, 3);
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const posts = await latestPosts();
  const stripItems = [...services, ...services];
  return (
    <main>
      <Hero />

      <div className="strip" aria-label="Our services">
        <div className="strip-track">
          {stripItems.map((s, i) => (
            <span key={`${s.slug}-${i}`} aria-hidden={i >= services.length}>
              {s.name} <i aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>

      <AllServicesVideo />

      <Showcases only="web-apps" />

      <section className="section" id="services">
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">What we do</span>
            <h2>
              Everything your business needs, <span className="grad-text">connected.</span>
            </h2>
            <p className="lead">
              Eleven services, one team. Tap any service to see it in motion — or tell us the
              goal and we will recommend the right combination. Price to be confirmed after a free
              review of your requirements.
            </p>
          </Reveal>
          <BentoServices />
        </div>
      </section>

      <FilmPanel />

      <Showcases only="cloud-hosting" />

      <StickyFeatures />

      <Showcases only="networks-support" />

      <NetworkVideo />

      <section className="section" aria-label="Products we install and support">
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">Real products, professionally installed</span>
            <h2>
              Hardware that looks as good <span className="grad-text">as it performs.</span>
            </h2>
            <p className="lead">
              From ceiling access points to managed switches and CCTV, we supply, install and
              support the kit your business runs on.
            </p>
          </Reveal>
          <ProductCutouts />

          <div className="photo-strip">
            {[
              {
                src: "/images/coverage-office-wifi.webp",
                alt: "People working wirelessly on laptops and a tablet in a bright office beneath a ceiling Wi-Fi access point",
                title: "Coverage everywhere",
                text: "Wi-Fi surveyed and positioned so every corner of your premises stays connected.",
              },
              {
                src: "/images/everything-connected-desk.webp",
                alt: "Laptop showing a business website beside a phone dashboard and tablet calendar on an office desk",
                title: "Everything connected",
                text: "Website, apps, cloud, network and CCTV working as one system, not five islands.",
              },
              {
                src: "/images/secured-supported-monitoring.webp",
                alt: "Support technician with a headset monitoring live CCTV camera feeds and support tickets on two screens",
                title: "Secured & supported",
                text: "Hardened, backed up and maintained — with support on WhatsApp at +968 78301334.",
              },
            ].map((l, i) => (
              <Reveal key={l.src} delay={i * 90}>
                <div className="photo-card">
                  <span className="photo-card-media">
                    <Image
                      src={l.src}
                      alt={l.alt}
                      width={960}
                      height={640}
                      sizes="(max-width: 820px) 92vw, 400px"
                    />
                    <span className="card-photo-shine" aria-hidden="true" />
                  </span>
                  <h3>{l.title}</h3>
                  <p>{l.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="process">
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">How we work</span>
            <h2>
              A clear process, <span className="grad-text">no surprises.</span>
            </h2>
          </Reveal>
          <div className="process">
            {processSteps.map((step, i) => (
              <Reveal key={step.name} delay={i * 70}>
                <div className="step">
                  <b className="grad-text">{String(i + 1).padStart(2, "0")}</b>
                  <h3>{step.name}</h3>
                  <p>{step.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">From the journal</span>
            <h2>
              Latest <span className="grad-text">insights</span>
            </h2>
          </Reveal>
          {posts.length > 0 ? (
            <div className="posts">
              {posts.map((post) => (
                <Link className="post" href={`/blog/${post.slug}`} key={post._id}>
                  <time dateTime={post.publishedAt}>
                    {new Intl.DateTimeFormat("en", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }).format(new Date(post.publishedAt))}
                  </time>
                  <h3>{post.title}</h3>
                  <p>{post.excerpt}</p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="empty">
              <h3 style={{ color: "var(--ink)", marginTop: 0 }}>Articles coming soon</h3>
              <p>
                Practical guides on websites, software and IT for Oman businesses are on the way.
              </p>
              <Link className="btn btn-ghost" href="/blog">
                Visit the blog
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="section cta">
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">Start today</span>
            <h2>
              Have a project in mind?
              <br />
              <span className="grad-text">Let&apos;s build it together.</span>
            </h2>
            <p className="lead">
              Tell us about your idea in a few quick steps — or just send a WhatsApp message. We
              will reply with honest advice, next steps and a quote — price confirmed after
              reviewing your requirements.
            </p>
            <div className="hero-ctas">
              <Link className="btn btn-primary" href="/quote">
                Request a Quote
              </Link>
              <a className="btn btn-ghost" href={quoteLink} target="_blank" rel="noreferrer">
                Chat on WhatsApp
              </a>
              <a className="btn btn-ghost" href="#services">
                Explore Services
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}

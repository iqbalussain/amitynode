import type { Metadata } from "next";
import Link from "next/link";
import { processSteps, services, site, whatsappLink } from "../../lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Amity Node is an independent digital technology studio serving customers in Oman and supporting international enquiries — websites, apps, software, cloud, networks, CCTV and IT support.",
};

const values = [
  {
    title: "Honest advice first",
    text: "We explain your options in plain language before recommending anything — including when a smaller, simpler solution is the right one.",
  },
  {
    title: "One partner, end to end",
    text: "Website, apps, hosting, network and support from a single point of contact, so nothing falls between different providers.",
  },
  {
    title: "Clear scope, clear quote",
    text: "You see what is included and what it costs before work begins. Where a price depends on your requirements, we say so — price to be confirmed after a free review.",
  },
  {
    title: "Built to be maintained",
    text: "We build with updates, backups and security in mind, and we stay available on WhatsApp after launch for help and improvements.",
  },
];

export default function AboutPage() {
  return (
    <main>
      <section className="section page-hero">
        <div className="wrap">
          <span className="eyebrow">About Amity Node</span>
          <h1 className="page-title">An independent digital technology studio.</h1>
          <p className="lead">
            Amity Node helps businesses in Oman — and clients further afield — with websites,
            software and the technology underneath them. One partner for the build, the
            infrastructure and the support that follows.
          </p>
          <div className="hero-ctas">
            <Link className="btn btn-primary" href="/quote">
              Request a Quote
            </Link>
            <a
              className="btn btn-ghost"
              href={whatsappLink("Hello Amity Node, I would like to discuss a project.")}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp {site.whatsappDisplay}
            </a>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <span className="eyebrow">What we do</span>
          <h2>Eleven services, connected.</h2>
          <p className="lead">
            From a first website to the network it runs on, these are the services we offer.
            Pick one, or tell us the goal and we will recommend the right combination.
          </p>
          <div className="cards">
            {services.map((s, i) => (
              <Link key={s.slug} className="card" href={`/services/${s.slug}`}>
                <span className="num">{String(i + 1).padStart(2, "0")}</span>
                <h3>{s.name}</h3>
                <p>{s.short}</p>
                <span className="more">View service</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <span className="eyebrow">How we work</span>
          <h2>A clear process, no surprises.</h2>
          <div className="process">
            {processSteps.map((step, i) => (
              <div className="step" key={step.name}>
                <b>{String(i + 1).padStart(2, "0")}</b>
                <h3>{step.name}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <span className="eyebrow">What matters to us</span>
          <h2>How we approach every project.</h2>
          <div className="values">
            {values.map((v) => (
              <div className="value" key={v.title}>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section cta">
        <div className="wrap">
          <span className="eyebrow">Start today</span>
          <h2>Have a project in mind?</h2>
          <p className="lead">
            Tell us about your idea in a few quick steps — or just send a WhatsApp message.
            Free initial discussion, no obligation.
          </p>
          <div className="hero-ctas">
            <Link className="btn btn-primary" href="/quote">
              Start the quote form
            </Link>
            <a
              className="btn btn-ghost"
              href={whatsappLink("Hello Amity Node, I have a project in mind.")}
              target="_blank"
              rel="noreferrer"
            >
              Message on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

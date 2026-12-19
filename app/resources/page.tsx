import type { Metadata } from "next";
import Link from "next/link";
import Checklists from "../../components/Checklists";
import { checklists } from "../../lib/checklists";
import { site, whatsappLink } from "../../lib/site";

export const metadata: Metadata = {
  title: "Free IT Checklists for Businesses in Oman",
  description:
    "Free, practical IT checklists for Oman businesses: new office IT setup, website launch, CCTV and network, computer and data safety, and monthly IT maintenance. Tick what you have, see what is missing, and send your result to Amity Node on WhatsApp. No sign-up.",
  keywords: [
    "IT checklist Oman",
    "office IT setup checklist",
    "website launch checklist",
    "CCTV checklist Oman",
    "network checklist",
    "data safety checklist",
    "IT maintenance checklist",
  ],
};

export default function ResourcesPage() {
  return (
    <main>
      <section className="section page-hero">
        <div className="wrap">
          <span className="eyebrow">Free resources</span>
          <h1 className="page-title">Free IT checklists for your business.</h1>
          <p className="lead">
            Practical checklists for offices, shops and growing companies in Oman. Tick what you
            already have, see clearly what is missing, and — if you want help with the gaps — send
            your result to us on WhatsApp. Free, no sign-up, and your ticks are saved on your own
            device.
          </p>
          <nav className="resource-jump" aria-label="Checklists on this page">
            {checklists.map((c, i) => (
              <a key={c.id} href={`#${c.id}`}>
                <span>{String(i + 1).padStart(2, "0")}</span> {c.title}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Checklists />

          <div className="faq-cta">
            <p>Found gaps you want fixed?</p>
            <p className="lead">
              Tell us which checklist you used and we will advise on the simplest way to close the
              gaps — price confirmed after reviewing your requirements, no obligation.
            </p>
            <div className="hero-ctas">
              <Link className="btn btn-primary" href="/quote">
                Request a Quote
              </Link>
              <a
                className="btn btn-ghost"
                href={whatsappLink("Hello Amity Node, I used your free IT checklists and would like some advice.")}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp {site.whatsappDisplay}
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

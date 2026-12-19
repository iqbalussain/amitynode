import type { Metadata } from "next";
import Link from "next/link";
import FaqAccordion, { type FaqItem } from "../../components/FaqAccordion";
import { site, whatsappLink } from "../../lib/site";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers about Amity Node services, quotes, pricing, timelines, hosting, VPS, repairs, maintenance and how to contact us on WhatsApp.",
};

const faqs: FaqItem[] = [
  {
    q: "What services does Amity Node offer?",
    a: "Eleven services: Websites, Web Apps, Android Apps, Hosting, VPS & Cloud, Repairs & Support, Networks & CCTV, Business Software, Automation, Maintenance, and Other — for anything that does not fit neatly into one category. You can combine services; for example a website plus hosting and a maintenance plan.",
  },
  {
    q: "Do you only work with customers in Oman?",
    a: "Oman is our primary market, and we also support international enquiries. Websites, apps, software, hosting and cloud work can usually be delivered remotely; on-site work such as networks, CCTV and repairs depends on location — ask us and we will confirm what is possible.",
  },
  {
    q: "How does the quote process work?",
    a: "Use the quote form on this site: choose a service, answer a few questions about your requirements, and review a summary. The form then opens WhatsApp with your summary ready — you press send, and we reply with honest advice, next steps and a quote. The initial discussion is free and there is no obligation.",
  },
  {
    q: "How much will my project cost?",
    a: "It depends on your requirements, so we do not publish fixed prices that might mislead. After reviewing your quote summary we confirm the price in writing before any work begins. Until then, treat any estimate as: quote requested — price to be confirmed.",
  },
  {
    q: "How long will my project take?",
    a: "Timelines depend on scope and complexity, so they are confirmed after review of your requirements, together with the quote. We agree a clear scope and timeline before work begins and keep you updated during the build.",
  },
  {
    q: "How do I contact you?",
    a: `The fastest way is WhatsApp on ${site.whatsappDisplay}. You can also email ${site.email}. The quote form and the Amity Guide assistant on this site both hand over to WhatsApp with your details ready to send.`,
  },
  {
    q: "What is the difference between hosting and a VPS?",
    a: "Hosting is the simpler option for most websites: your site and email live on a managed server with SSL, backups and updates handled for you. A VPS (virtual private server) gives you your own server resources and more control — better for custom applications, heavier workloads or specific software. We configure, secure and maintain either option.",
  },
  {
    q: "Do you support the hosting and servers you set up?",
    a: "Yes. Hosting, VPS and cloud setups can include SSL, backups, monitoring, updates and security hardening, and maintenance plans keep things patched and running smoothly. What is included is confirmed in your quote.",
  },
  {
    q: "Can you repair my computer? Do I need to share my password?",
    a: "We diagnose and repair desktops and laptops — hardware and software problems, upgrades, malware cleanup and data-recovery help. Never share your passwords with anyone, including us: if access is needed, we will explain safe options, such as you entering the password yourself or creating a temporary account.",
  },
  {
    q: "What does a maintenance plan cover?",
    a: "Regular updates and security patches, backups, uptime and performance checks, and small improvements — for websites, software and IT systems. The exact cover depends on your setup and is confirmed in your quote.",
  },
  {
    q: "Do you write blog articles?",
    a: "Yes — our journal covers practical guides on websites, software and IT for businesses. New articles are published on the Blog page of this site.",
  },
  {
    q: "I am not sure which service I need. What should I do?",
    a: "That is completely fine. Use the Amity Guide assistant on this site, choose “Other” in the quote form, or simply message us on WhatsApp describing your goal — we will recommend the right approach, even if it is smaller than you expected.",
  },
];

export default function FaqPage() {
  return (
    <main>
      <section className="section page-hero">
        <div className="wrap">
          <span className="eyebrow">Frequently asked questions</span>
          <h1 className="page-title">Questions, answered plainly.</h1>
          <p className="lead">
            Services, quotes, pricing, timelines and support — the things people ask us most.
            Anything else, message us on WhatsApp.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <FaqAccordion items={faqs} />
          <div className="faq-cta">
            <p>Still have a question?</p>
            <div className="hero-ctas">
              <a
                className="btn btn-primary"
                href={whatsappLink("Hello Amity Node, I have a question.")}
                target="_blank"
                rel="noreferrer"
              >
                Ask on WhatsApp {site.whatsappDisplay}
              </a>
              <Link className="btn btn-ghost" href="/quote">
                Request a Quote
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

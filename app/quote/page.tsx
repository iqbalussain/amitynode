import type { Metadata } from "next";
import QuoteConfigurator from "../../components/QuoteConfigurator";
import { ogImage } from "../../lib/site";

export const metadata: Metadata = {
  title: "Request a Quote",
  description:
    "Configure your solution and request a quote from Amity Node — websites, web and Android apps, hosting, VPS/cloud, networks, CCTV, business software, automation and IT support in Oman. Price confirmed after review of your requirements.",
  openGraph: {
    title: "Request a Quote | Amity Node",
    description:
      "Tell us what you need in a few steps and send your quote request on WhatsApp. Price confirmed after review.",
    images: [ogImage],
  },
  twitter: { card: "summary_large_image", images: [ogImage.url] },
};

export default async function QuotePage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service } = await searchParams;
  return (
    <main>
      <section className="quote-hero">
        <div className="wrap">
          <span className="eyebrow">Request a Quote</span>
          <h1>
            Configure your <span className="grad-text">solution</span>
          </h1>
          <p className="lead">
            Answer a few questions about what you need, review your request, and send it to us on
            WhatsApp. Quote requested — price to be confirmed after we review your requirements. No
            obligation.
          </p>
        </div>
      </section>
      <section className="section quote-section">
        <div className="wrap">
          <QuoteConfigurator initialService={service} />
        </div>
      </section>
    </main>
  );
}

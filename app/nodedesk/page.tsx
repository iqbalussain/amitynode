import type { Metadata } from "next";
import NodeDeskLanding from "../../components/NodeDeskLanding";
import { site } from "../../lib/site";

const description = "Node Desk ERP by Amity Node: cloud-synced double-entry accounting, inventory and Oman 5% VAT invoicing for SMEs, contractors and traders. Windows, Web & Mobile. 15-day free trial.";
const og = { url: `${site.url}/images/nodedesk/dashboard.webp`, width: 1024, height: 576, alt: "Node Desk ERP executive dashboard" };
export const metadata: Metadata = {
  title: "Node Desk ERP — Accounting, Inventory & Oman VAT Software",
  description,
  alternates: { canonical: `${site.url}/nodedesk` },
  openGraph: { type: "website", locale: "en_OM", siteName: site.name, title: "Node Desk ERP | Amity Node", description, url: `${site.url}/nodedesk`, images: [og] },
  twitter: { card: "summary_large_image", title: "Node Desk ERP | Amity Node", description, images: [{ url: og.url, alt: og.alt }] },
  robots: { index: true, follow: true },
};
const schema = {
  "@context": "https://schema.org", "@type": "SoftwareApplication",
  name: "Node Desk ERP", applicationCategory: "BusinessApplication",
  operatingSystem: "Windows, Web, iOS, Android", description,
  url: `${site.url}/nodedesk`, image: og.url,
  publisher: { "@type": "Organization", name: "Amity Node", url: site.url },
  offers: { "@type": "Offer", price: "0", priceCurrency: "OMR", description: "15-day full-access free trial, no credit card. Subscription price confirmed with Amity Node." },
};
export default function Page() {
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} /><NodeDeskLanding /></>);
}

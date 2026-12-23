import type { Metadata } from "next";
import Link from "next/link";
import NodeDeskDocs from "../../../components/NodeDeskDocs";
import { site } from "../../../lib/site";
const description = "Node Desk ERP documentation: install on Windows/Microsoft Store, web and mobile, set up your company, daily entries, Oman 5% VAT return, reports, and final balance sheet checking.";
export const metadata: Metadata = {
  title: "Node Desk ERP Documentation — Install to Balance Sheet",
  description, alternates: { canonical: `${site.url}/nodedesk/documentation` },
  openGraph: { type: "website", locale: "en_OM", siteName: site.name, title: "Node Desk ERP Documentation | Amity Node", description, url: `${site.url}/nodedesk/documentation`, images: [{ url: `${site.url}/images/nodedesk/dashboard.webp`, width: 1024, height: 576, alt: "Node Desk ERP dashboard" }] },
  robots: { index: true, follow: true },
};
export default function Page() {
  return (<main><section className="section page-hero"><div className="wrap">
    <span className="eyebrow">Node Desk ERP · Documentation</span>
    <h1 className="page-title">From install to balance sheet.</h1>
    <p style={{ color: "var(--muted)", lineHeight: 1.65, maxWidth: "46rem" }}>Step-by-step guide for owners, accountants and staff. Use the index or search — every chapter is linkable, and this page prints cleanly for your office file.</p>
    <p><Link href="/nodedesk">← Node Desk ERP product page</Link> · <Link href="/nodedesk/terms">Terms</Link> · <Link href="/node-desk-privacy">Privacy</Link></p>
  </div></section><div className="wrap"><NodeDeskDocs /></div></main>);
}

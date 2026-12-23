import type { Metadata } from "next";
import Link from "next/link";
import { ogImage, site, whatsappLink } from "../../../lib/site";
import styles from "../nodedesk.module.css";

const description =
  "Terms of Service for Node Desk ERP by Amity Node: licence, free trial and subscription, data ownership, acceptable use, tax responsibility and support.";
export const metadata: Metadata = {
  title: "Node Desk ERP Terms of Service",
  description,
  alternates: { canonical: `${site.url}/nodedesk/terms` },
  openGraph: { type: "website", locale: "en_OM", siteName: site.name, title: "Node Desk ERP Terms of Service | Amity Node", description, url: `${site.url}/nodedesk/terms`, images: [ogImage] },
  twitter: { card: "summary_large_image", title: "Node Desk ERP Terms of Service | Amity Node", description, images: [{ url: ogImage.url, alt: ogImage.alt }] },
  robots: { index: true, follow: true },
};

export default function Page() {
  return (
    <main>
      <section className="section page-hero"><div className="wrap">
        <span className="eyebrow">Node Desk ERP</span>
        <h1 className="page-title">Terms of Service — Node Desk ERP</h1>
        <div className={styles.termsMeta}>
          <div><strong>Effective Date:</strong> December 24, 2026</div>
          <div><strong>Publisher:</strong> Amity Node (<a href="https://amitynode.com">https://amitynode.com</a>), operated by Seyed Ussain Iqbal, Muscat, Sultanate of Oman</div>
          <div><strong>Contact:</strong> <a href="mailto:iqbalussain@gmail.com">iqbalussain@gmail.com</a> · WhatsApp <a href={whatsappLink("Hello Amity Node, I have a Node Desk ERP terms question.")} target="_blank" rel="noreferrer">+968 78301334</a></div>
          <div><strong>Related:</strong> <Link href="/node-desk-privacy">Privacy Policy &amp; EULA</Link> · <Link href="/nodedesk">Product page</Link> · <Link href="/nodedesk/documentation">Documentation</Link></div>
        </div>
      </div></section>
      <section className="section"><div className="wrap prose">
        <h2>1. Agreement</h2>
        <p>These Terms of Service govern your download, installation and use of Node Desk ERP (Windows Desktop, Microsoft Store, Web and Mobile), provided by Amity Node. By creating an account, starting a trial, purchasing a subscription or using the application, you agree to these Terms and to the <Link href="/node-desk-privacy">Node Desk ERP Privacy Policy &amp; EULA</Link>. If you use Node Desk ERP for a business, you confirm you are authorised to accept these Terms for that business.</p>

        <h2>2. The Service</h2>
        <p>Node Desk ERP is a cloud-synced double-entry accounting, inventory and Oman 5% VAT invoicing application. Features may include quotations, delivery orders, tax invoices, purchase bills, credit/debit notes, vouchers, day book, party statements, stock and godowns, VAT return summaries, Trial Balance, Profit &amp; Loss, Balance Sheet, A4 print/PDF, multi-company workspaces, role-based access, audit trail and encrypted backups. We may add, improve or modify features over time; material changes will be communicated through the app, website or email where practical.</p>

        <h2>3. Licence</h2>
        <p>Amity Node grants you a limited, non-exclusive, non-transferable, revocable licence to use Node Desk ERP for your own internal business accounting during an active trial or subscription, subject to these Terms. You may not copy, resell, sublicense, rent, reverse-engineer, decompile or attempt to extract the source code of the application, except where such restriction is prohibited by applicable law. All intellectual property rights in Node Desk ERP, its design, documentation and branding remain with Amity Node.</p>

        <h2>4. Accounts &amp; Responsibilities</h2>
        <ul>
          <li>You are responsible for accurate company details (including CR No. and VATIN/TRN), user invitations and role assignments (Admin, Accountant, Viewer).</li>
          <li>Keep login credentials confidential. Activity under your account, including entries made by your authorised users, is your responsibility.</li>
          <li>Notify us promptly at iqbalussain@gmail.com if you suspect unauthorised access.</li>
        </ul>

        <h2>5. Free Trial, Subscription &amp; Read-Only Mode</h2>
        <p>New company workspaces include a 15-day free trial with full access; no credit card is required to begin. Continued use after the trial requires a paid subscription at the price confirmed with Amity Node before purchase. After the trial or subscription period expires (plus any configured grace period), the workspace may become Read-Only/Locked until renewed. Locking does not delete your data; historical records remain preserved in accordance with the Privacy Policy. Fees already paid are non-refundable except where required by law or expressly agreed in writing.</p>

        <h2>6. Your Data</h2>
        <p>Your business and financial records remain your data. You grant Amity Node the limited right to host, sync, back up and process that data solely to operate and support the service, as described in the Privacy Policy. While your subscription is active you may export reports (including CSV) and encrypted .ndb backups. You are responsible for keeping your own backup copies and for the accuracy and legality of data you enter.</p>

        <h2>7. Acceptable Use</h2>
        <p>You must not use Node Desk ERP to break the law, create false tax documents, infringe others&apos; rights, upload malicious code, attempt unauthorised access to other workspaces, overload or disrupt the service, or circumvent trial, subscription or security controls. We may suspend or terminate access for material breach, with notice where practical.</p>

        <h2>8. Tax, VAT &amp; Accounting Responsibility</h2>
        <p>Node Desk ERP calculates amounts (including Oman 5% VAT summaries and OTA Boxes 1–5) from the data you enter. It is a software tool, not an accountant, auditor, tax adviser or filing agent. You remain solely responsible for verifying invoices, VAT returns, financial statements and filings, meeting Oman Tax Authority and other legal obligations, and obtaining professional advice where needed.</p>

        <h2>9. Availability, Backups &amp; Support</h2>
        <p>We aim to keep the service available and secure (HTTPS/TLS, tenant isolation with Row-Level Security, audit trail and encrypted .ndb backups), but we do not guarantee uninterrupted or error-free operation; maintenance, internet or third-party outages may affect access. Keep regular .ndb backups and test restores. Support is available by email (iqbalussain@gmail.com) and WhatsApp (+968 78301334) during reasonable business hours in Oman.</p>

        <h2>10. Third-Party Platforms</h2>
        <p>Downloads through the Microsoft Store or other platforms are also subject to that platform&apos;s terms. Microsoft and other platform providers are not responsible for Node Desk ERP or for support of it; contact Amity Node for application support.</p>

        <h2>11. Disclaimer &amp; Limitation of Liability</h2>
        <p>Node Desk ERP is provided “as is” and “as available” without warranties of any kind, express or implied, to the maximum extent permitted by law. To the maximum extent permitted by law, Amity Node is not liable for indirect, incidental or consequential losses, loss of profit, revenue, data or business opportunity arising from use of, or inability to use, the service. Nothing in these Terms limits liability that cannot be limited under applicable law.</p>

        <h2>12. Termination</h2>
        <p>You may stop using Node Desk ERP at any time and may request account/data deletion as described in the Privacy Policy, subject to legal and tax record-retention obligations. We may terminate or suspend access for material breach of these Terms, non-payment after grace period, or where required by law. Sections on data, intellectual property, tax responsibility, liability and governing law survive termination.</p>

        <h2>13. Changes to These Terms</h2>
        <p>We may update these Terms as the product evolves. Material updates will be reflected by updating the Effective Date above and, where required, requesting renewed acceptance in the app. Continued use after an update means you accept the revised Terms.</p>

        <h2>14. Governing Law &amp; Contact</h2>
        <p>These Terms are governed by the laws of the Sultanate of Oman. Questions: Amity Node, Muscat, Sultanate of Oman — <a href="mailto:iqbalussain@gmail.com">iqbalussain@gmail.com</a> · WhatsApp <a href={whatsappLink("Hello Amity Node, I have a Node Desk ERP terms question.")} target="_blank" rel="noreferrer">+968 78301334</a> · <a href="https://amitynode.com/nodedesk">amitynode.com/nodedesk</a>.</p>
      </div></section>
    </main>
  );
}

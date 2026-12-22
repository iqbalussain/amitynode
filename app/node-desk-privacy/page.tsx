import type { Metadata } from "next";
import { ogImage, site, whatsappLink } from "../../lib/site";
import styles from "./page.module.css";

const description =
  "Privacy Policy & End-User License Agreement (EULA) for Node Desk ERP by Amity Node: how data is collected, stored, protected and processed.";

export const metadata: Metadata = {
  title: "Node Desk ERP Privacy Policy & EULA",
  description,
  alternates: { canonical: `${site.url}/node-desk-privacy` },
  openGraph: {
    type: "website",
    locale: "en_OM",
    siteName: site.name,
    title: "Node Desk ERP Privacy Policy & EULA | Amity Node",
    description,
    url: `${site.url}/node-desk-privacy`,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Node Desk ERP Privacy Policy & EULA | Amity Node",
    description,
    images: [{ url: ogImage.url, alt: ogImage.alt }],
  },
  robots: { index: true, follow: true },
};

export default function NodeDeskPrivacyPage() {
  return (
    <main>
      <section className="section page-hero">
        <div className="wrap">
          <span className="eyebrow">Node Desk ERP</span>
          <h1 className={`page-title ${styles.title}`}>
            Privacy Policy &amp; End-User License Agreement (EULA) — Node Desk ERP
          </h1>
          <dl className={styles.meta}>
            <div>
              <dt>Effective Date</dt>
              <dd>December 22, 2026</dd>
            </div>
            <div>
              <dt>Publisher</dt>
              <dd>
                Amity Node (
                <a href="https://amitynode.com">https://amitynode.com</a>), operated by
                Seyed Ussain Iqbal, Muscat, Sultanate of Oman
              </dd>
            </div>
            <div>
              <dt>Support &amp; Privacy Contact</dt>
              <dd>
                <a href="mailto:iqbalussain@gmail.com">iqbalussain@gmail.com</a> | WhatsApp:{" "}
                <a
                  href={whatsappLink("Hello Amity Node, I have a Node Desk ERP privacy question.")}
                  target="_blank"
                  rel="noreferrer"
                >
                  +968 78301334
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>
      <section className="section">
        <div className={`wrap prose ${styles.body}`}>
          <h2>1. Overview</h2>
          <p>
            This Privacy Policy and Agreement explains how Amity Node collects, stores,
            protects, and processes data when you download, install, or use Node Desk ERP
            (Windows Desktop, Microsoft Store, Web, or Mobile). By creating an account or
            clicking &quot;I Agree&quot;, you consent to the terms below.
          </p>

          <h2>2. Information We Collect</h2>
          <p>
            To provide cloud-synced accounting, Oman 5% VAT invoicing, inventory, and
            double-entry ERP services, we process:
          </p>
          <ul>
            <li>
              <strong>Account &amp; Identity Data:</strong> Your name, email address, login
              credentials (encrypted), and assigned role (Admin, Manager, Staff).
            </li>
            <li>
              <strong>Business &amp; Company Profile Data:</strong> Company legal name,
              Commercial Registration (CR No.), VATIN/TRN, address, phone, email, and
              uploaded company logo.
            </li>
            <li>
              <strong>Financial &amp; Operational Records:</strong> Vouchers, tax invoices,
              delivery orders, quotations, credit/debit notes, ledger accounts, stock
              items, and party directories entered by you or your authorized users.
            </li>
            <li>
              <strong>Subscription &amp; Audit Data:</strong> Subscription status, plan
              name, validity/expiry dates, grace period status, and activity audit logs
              (user actions, timestamps) for security and accountability.
            </li>
          </ul>

          <h2>3. How We Use Your Data</h2>
          <p>Your data is processed strictly to:</p>
          <ul>
            <li>
              Operate, sync, and back up your company workspace across your authorized
              devices.
            </li>
            <li>Generate PDF/A4 tax invoices, delivery orders, and VAT reports.</li>
            <li>
              Enforce multi-tenant company isolation and verify your 15-day free trial or
              active monthly subscription status.
            </li>
            <li>Provide customer support and security auditing.</li>
          </ul>
          <p>
            We do not sell, rent, or share your business or personal data with advertisers,
            data brokers, or unrelated third parties.
          </p>

          <h2>4. Data Security &amp; Encrypted Backups</h2>
          <p>
            All data transmitted between Node Desk ERP and our secure cloud infrastructure
            uses modern encryption (HTTPS/TLS).
          </p>
          <p>
            Each company workspace is strictly isolated using database-level Row-Level
            Security (RLS) so other customers cannot access your records.
          </p>
          <p>
            Local backup files exported from the app (.ndb format) are encrypted using
            AES-256-GCM with SHA-256 integrity verification and can only be restored inside
            Node Desk ERP.
          </p>

          <h2>5. Free Trial, Subscription &amp; Account Lock</h2>
          <p>New company workspaces include a 15-day free trial with full access.</p>
          <p>
            After the trial or active monthly billing period expires (plus any configured
            grace period), the account automatically transitions to Read-Only / Locked
            status until renewed.
          </p>
          <p>
            Locking an account does not delete your data; your historical records remain
            preserved until you renew your subscription with Amity Node.
          </p>

          <h2>6. Your Rights &amp; Data Deletion (Oman PDPL)</h2>
          <p>
            Under applicable data protection laws—including Oman&apos;s Personal Data
            Protection Law (Royal Decree No. 6/2022)—you have the right to:
          </p>
          <ul>
            <li>
              <strong>Access &amp; Export:</strong> View your company data and export
              encrypted backups or CSV reports while your subscription is active.
            </li>
            <li>
              <strong>Correction:</strong> Update inaccurate company or user profile
              details directly inside the app.
            </li>
            <li>
              <strong>Withdrawal of Consent &amp; Account Deletion:</strong> Request
              permanent deletion of your account and personal data by emailing{" "}
              <a href="mailto:iqbalussain@gmail.com">iqbalussain@gmail.com</a> from your
              registered account email. Deletion requests are typically processed within
              30 days, subject to any legal or tax record-retention obligations.
            </li>
          </ul>

          <h2>7. Changes to This Policy</h2>
          <p>
            We may update this policy as new features are added to Node Desk ERP. Material
            updates will be reflected by updating the Effective Date at the top of this
            page and, where required, requesting renewed acceptance inside the app.
          </p>
        </div>
      </section>
    </main>
  );
}

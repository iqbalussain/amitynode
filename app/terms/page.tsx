import type { Metadata } from "next";
import Link from "next/link";
import { site, whatsappLink } from "../../lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms for using the Amity Node website and requesting quotes for websites, apps, software, cloud, networks, CCTV and IT support.",
};

export default function TermsPage() {
  return (
    <main>
      <section className="section page-hero">
        <div className="wrap">
          <span className="eyebrow">Terms</span>
          <h1 className="page-title">Terms of Service</h1>
          <p className="lead">
            The basics of using this site and working with Amity Node, in plain language.
          </p>
          <p className="legal-note">
            Note for review: this page is a draft prepared for Amity Node to review and
            approve before launch.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap prose">
          <h2>About these terms</h2>
          <p>
            This website is operated by Amity Node, an independent digital technology studio
            serving customers in Oman and supporting international enquiries. By using this
            site you agree to these terms. You can contact us on WhatsApp at{" "}
            {site.whatsappDisplay} or by email at {site.email}.
          </p>

          <h2>Services and quotes</h2>
          <p>
            The services described on this site — websites, web apps, Android apps, hosting,
            VPS &amp; cloud, repairs &amp; support, networks &amp; CCTV, business software,
            automation, maintenance and other IT services — are described in general terms.
            The exact scope of any work is agreed with you in writing before it begins.
          </p>
          <p>
            Prices are not fixed on this site. Submitting the quote form or messaging us is
            a request for a quote, not an order and not a contract. Until we confirm a price
            in writing after reviewing your requirements, the position is: quote requested —
            price to be confirmed. Timelines are likewise confirmed after review.
          </p>

          <h2>No accounts or payments on this site</h2>
          <p>
            This site does not offer customer accounts and does not take payments. Payment
            arrangements for agreed work are confirmed directly with you in writing.
          </p>

          <h2>Your responsibilities</h2>
          <p>
            Please give accurate information in enquiries and quote requests, and only share
            content you have the right to share. Never share your passwords with anyone,
            including us — if access to a system is needed for agreed work, we will explain
            safe options.
          </p>

          <h2>Content on this site</h2>
          <p>
            Text, design and media on this site belong to Amity Node or are used with
            permission. Blog articles are general information, not professional advice for
            your specific situation. Product images shown are illustrative of the type of
            equipment and work involved.
          </p>

          <h2>Availability</h2>
          <p>
            We aim to keep this site accurate and available, but we do not guarantee it will
            always be uninterrupted or error-free, and service descriptions may be updated
            over time.
          </p>

          <h2>Liability</h2>
          <p>
            Nothing in these terms limits liability that cannot be limited by law. Subject
            to that, Amity Node is not liable for losses arising from reliance on general
            information on this site, as distinct from work agreed with you in writing.
          </p>

          <h2>Privacy</h2>
          <p>
            How we handle information you share is explained in our{" "}
            <Link href="/privacy">Privacy Policy</Link>.
          </p>

          <h2>Changes and questions</h2>
          <p>
            If these terms change, the updated version will be published on this page.
            Questions are welcome —{" "}
            <a href={whatsappLink("Hello Amity Node, I have a question about your terms.")} target="_blank" rel="noreferrer">
              ask us on WhatsApp
            </a>{" "}
            or email {site.email}.
          </p>
        </div>
      </section>
    </main>
  );
}

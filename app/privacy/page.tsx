import type { Metadata } from "next";
import { site, whatsappLink } from "../../lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Amity Node handles information shared through this website, the quote form and WhatsApp.",
};

export default function PrivacyPage() {
  return (
    <main>
      <section className="section page-hero">
        <div className="wrap">
          <span className="eyebrow">Privacy</span>
          <h1 className="page-title">Privacy Policy</h1>
          <p className="lead">
            Plain language, no surprises: what information this site collects, why, and the
            choices you have.
          </p>
          <p className="legal-note">
            Note for review: this page is a draft prepared for Amity Node to review and
            approve before launch.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap prose">
          <h2>Who we are</h2>
          <p>
            This website is operated by Amity Node, an independent digital technology studio
            serving customers in Oman and supporting international enquiries. You can contact
            us on WhatsApp at {site.whatsappDisplay} or by email at {site.email}.
          </p>

          <h2>What this site does not do</h2>
          <p>
            This site has no customer accounts, no logins and no online payments. We do not
            sell your personal information, and we do not ask you to share passwords — never
            share your passwords with anyone, including us.
          </p>

          <h2>Information you choose to share</h2>
          <p>
            The quote form on this site runs in your browser. It builds a summary of your
            requirements and, when you choose to continue, opens WhatsApp with that summary
            ready for you to review and send. Nothing is sent to us until you press send in
            WhatsApp. A draft of your quote answers (without personal details) may be saved
            in your own browser so you can continue later; you can clear it in the form at
            any time.
          </p>
          <p>
            The Amity Guide assistant is a scripted guide that runs locally in your browser.
            It does not send your answers anywhere unless you choose an option that opens
            WhatsApp or the quote form.
          </p>
          <p>
            If you message us on WhatsApp or email us, we receive the information you send —
            typically your name, contact details and project requirements. We use it only to
            respond to your enquiry, prepare quotes and deliver agreed work.
          </p>

          <h2>Blog content</h2>
          <p>
            Blog articles are managed through Sanity, a content management service, and
            delivered to your browser when you read them. Reading the blog does not require
            an account.
          </p>

          <h2>Cookies and local storage</h2>
          <p>
            This site uses your browser&apos;s local storage for practical preferences, such
            as your light/dark theme choice and a saved quote draft. It does not use
            advertising cookies.
          </p>

          <h2>Third-party services</h2>
          <p>
            When you contact us through WhatsApp, WhatsApp&apos;s own terms and privacy
            policy apply to that conversation. Links from this site to third-party services
            are provided for convenience; their privacy practices are their own.
          </p>

          <h2>Keeping and deleting your information</h2>
          <p>
            We keep enquiry messages only as long as needed to respond, quote and support
            agreed work. If you would like us to delete information you have shared with us,
            message us on WhatsApp at {site.whatsappDisplay} or email {site.email} and we
            will do so, unless we need to keep it for a legal or accounting reason.
          </p>

          <h2>Changes to this policy</h2>
          <p>
            If this policy changes, the updated version will be published on this page.
            Questions about privacy are welcome —{" "}
            <a href={whatsappLink("Hello Amity Node, I have a privacy question.")} target="_blank" rel="noreferrer">
              ask us on WhatsApp
            </a>
            .
          </p>
        </div>
      </section>
    </main>
  );
}

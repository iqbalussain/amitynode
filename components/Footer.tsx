import Link from "next/link";
import { services, site, whatsappLink } from "../lib/site";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Logo />
            <p style={{ color: "var(--muted)", lineHeight: 1.7, maxWidth: 360 }}>{site.tagline}</p>
          </div>
          <div>
            <h2>Services</h2>
            <ul>
              {services.map((s) => (
                <li key={s.slug}>
                  <Link href={`/services/${s.slug}`}>{s.name}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Contact</h2>
            <ul>
              <li>
                <a
                  href={whatsappLink("Hello Amity Node, I have an enquiry.")}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp {site.whatsappDisplay}
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </li>
              <li>
                <Link href="/quote">Request a Quote</Link>
              </li>
              <li>
                <Link href="/blog">Blog, News &amp; Updates</Link>
              </li>
              <li>
                <a href="/feed.xml">Blog RSS Feed</a>
              </li>
              <li>
                <Link href="/about">About</Link>
              </li>
              <li>
                <Link href="/faq">FAQ</Link>
              </li>
              <li>
                <Link href="/resources">Free IT Checklists</Link>
              </li>
              <li>
                <Link href="/privacy">Privacy Policy</Link>
              </li>
              <li>
                <Link href="/terms">Terms of Service</Link>
              </li>
              <li>
                <Link href="/nodedesk">Node Desk ERP</Link>
              </li>
              <li>
                <Link href="/nodedesk/documentation">Node Desk Documentation</Link>
              </li>
              <li>
                <Link href="/nodedesk/terms">Node Desk Terms</Link>
              </li>
              <li>
                <Link href="/node-desk-privacy">Node Desk Privacy</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </span>
          <span>Serving Oman &amp; international enquiries</span>
        </div>
      </div>
    </footer>
  );
}

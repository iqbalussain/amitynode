import Link from "next/link";
import { site } from "../lib/site";

export default function NotFoundPage() {
  return (
    <main className="section">
      <div className="wrap" style={{ textAlign: "center" }}>
        <span className="eyebrow">404</span>
        <h1
          style={{ fontSize: "clamp(2.6rem,7vw,5rem)", letterSpacing: "-.04em", margin: "1rem 0" }}
        >
          Page not found
        </h1>
        <p className="lead" style={{ margin: "0 auto 2.2rem" }}>
          This page does not exist. You can return to Amity Node or contact us and we will point you
          the right way.
        </p>
        <div className="hero-ctas" style={{ justifyContent: "center" }}>
          <Link className="btn btn-primary" href="/">
            Return to Amity Node
          </Link>
          <a className="btn btn-ghost" href={`mailto:${site.email}`}>
            Contact us
          </a>
        </div>
      </div>
    </main>
  );
}

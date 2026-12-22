"use client";

import Link from "next/link";
import { useBlogLanguage } from "./BlogLanguage";
import type { PostSummary } from "../lib/posts";
import { relatedServicesForPost } from "../lib/seo";
import styles from "../app/blog/blog.module.css";

/** Internal links from an article to the service pages it is about
 *  (category-slug match first, then keyword match — see lib/seo.ts). */
export default function RelatedServices({ post }: { post: PostSummary }) {
  const { lang, labels } = useBlogLanguage();
  const related = relatedServicesForPost(post);
  if (related.length === 0) return null;
  const forwardArrow = lang === "ar" ? "←" : "→";

  return (
    <section id="related-services" className={styles.serviceLinks} aria-label={labels.relatedServices}>
      <h2>{labels.relatedServices}</h2>
      <p className={styles.serviceLinksSub}>{labels.relatedServicesSub}</p>
      <div className={styles.serviceLinksGrid}>
        {related.map((service) => (
          <Link
            key={service.slug}
            className={styles.serviceLinkCard}
            href={`/services/${service.slug}`}
          >
            <strong>{service.name}</strong>
            <span>{service.short}</span>
            <em>
              {labels.viewService} {forwardArrow}
            </em>
          </Link>
        ))}
      </div>
    </section>
  );
}

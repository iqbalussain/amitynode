"use client";

import Link from "next/link";
import type { PortableTextBlock } from "@portabletext/types";
import BlogPortableText, { extractHeadings } from "./BlogPortableText";
import { ArticleActions } from "./ArticleChrome";
import RelatedServices from "./RelatedServices";
import { BlogLanguageSelector, useBlogLanguage } from "./BlogLanguage";
import {
  formatBlogDate,
  localizePost,
  localizeSummary,
  type BlogLang,
} from "../lib/blog-i18n";
import type { Post, PostSummary } from "../lib/posts";
import { site, whatsappLink } from "../lib/site";
import styles from "../app/blog/blog.module.css";

/** Drop anything that is not a well-formed Portable Text block/object. */
function sanitizeBody(body: PortableTextBlock[] | undefined): PortableTextBlock[] {
  if (!Array.isArray(body)) return [];
  return body.filter(
    (block) =>
      block != null &&
      typeof block === "object" &&
      typeof (block as { _type?: unknown })._type === "string",
  );
}

/**
 * Opt-in "dock cards" layout (Sanity `dockCards` boolean on the post):
 * each H2 subheading section becomes a card. Cards stick near the top of
 * the viewport and the next card rises up and overlaps the previous one
 * while scrolling (sticky stacking, pure CSS — see .dockCard in
 * blog.module.css). Content before the first H2 stays as a plain intro.
 * Reduced-motion / no-sticky fallback: cards simply flow in order.
 */
function DockCards({ body }: { body: PortableTextBlock[] }) {
  const intro: PortableTextBlock[] = [];
  const sections: PortableTextBlock[][] = [];
  for (const block of body) {
    if (block.style === "h2") sections.push([block]);
    else if (sections.length === 0) intro.push(block);
    else sections[sections.length - 1].push(block);
  }
  if (sections.length < 2) return <BlogPortableText value={body} />;
  return (
    <>
      {intro.length > 0 && (
        <div className={styles.dockIntro}>
          <BlogPortableText value={intro} />
        </div>
      )}
      <div className={styles.dockStack}>
        {sections.map((section, i) => (
          <section
            key={(section[0] as { _key?: string })._key ?? i}
            className={styles.dockCard}
            style={{ zIndex: i + 1, top: `calc(4.6rem + ${Math.min(i, 7) * 10}px)` }}
          >
            <span className={styles.dockCardNum} aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <BlogPortableText value={section} />
          </section>
        ))}
      </div>
    </>
  );
}

/**
 * Style B (clean minimal) article: one readable centre column, sticky
 * contents rail on desktop, contents as a static chip row on mobile.
 * All article content comes from Sanity; nothing is hardcoded here.
 */
export default function ArticleView({
  post,
  related,
  adjacent,
}: {
  post: Post;
  related: PostSummary[];
  adjacent: { previous: PostSummary | null; next: PostSummary | null };
}) {
  const { lang, labels, langHref } = useBlogLanguage();
  const content = localizePost(post, lang);
  const body = sanitizeBody(content.body);
  const headings = extractHeadings(body);
  // Share links carry the language so the recipient opens the same version.
  const url = `${site.url}/blog/${post.slug}?lang=${lang}`;
  const arrow = lang === "ar" ? "→" : "←";
  const forwardArrow = lang === "ar" ? "←" : "→";

  return (
    <>
      <div className={styles.articleTopRow}>
        <Link className={styles.backBtn} href={langHref("/blog")}>
          {arrow} {labels.backToBlog}
        </Link>
        <BlogLanguageSelector />
      </div>

      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <ol>
          <li>
            <Link href="/">{labels.home}</Link>
          </li>
          <li>
            <Link href={langHref("/blog")}>{labels.sections.blog}</Link>
          </li>
          <li aria-current="page">{content.title}</li>
        </ol>
      </nav>

      <div className={styles.articleLayout}>
        {/* Article head: category, title, excerpt, meta, cover */}
        <header className={styles.articleHead}>
          <div className={styles.meta}>
            {post.categories.map((category) => (
              <span className={styles.categoryChip} key={category.slug}>
                {category.title}
              </span>
            ))}
            <span className={styles.sectionLabel}>{labels.sections[post.section]}</span>
          </div>
          <h1>{content.title}</h1>
          <p className={styles.articleExcerpt}>{content.excerpt}</p>
          <div className={styles.authorRow}>
            {post.authorImage && (
              <img src={post.authorImage.url} alt={post.authorImage.alt || post.author} width={40} height={40} />
            )}
            <span>
              {labels.by} <strong>{post.author}</strong> · {formatBlogDate(post.publishedAt, lang)} ·{" "}
              {labels.minRead(content.readingMinutes)}
            </span>
          </div>
          {post.coverImage && (
            <img
              className={styles.articleCover}
              src={post.coverImage.url}
              alt={post.coverImage.alt}
            />
          )}
        </header>

        {headings.length >= 2 && (
          <nav className={styles.toc} aria-label={labels.tableOfContents}>
            <strong>{labels.onThisPage}</strong>
            <div className={styles.tocLinks}>
              {headings.map((heading) => (
                <a key={heading.id} href={`#${heading.id}`}>{heading.text}</a>
              ))}
            </div>
          </nav>
        )}

        <div className={styles.articleMain}>
          {/* Body from Sanity, rendered as one clean column */}
          <div className={styles.body}>
            {post.dockCards ? <DockCards body={body} /> : <BlogPortableText value={body} />}
          </div>

          <RelatedServices post={post} />

          <ArticleActions title={content.title} url={url} slug={post.slug} lang={lang} />

          <section className={styles.footerBanner}>
            <div>
              <strong>{labels.bannerTitle}</strong>
              <span>{labels.bannerSub}</span>
            </div>
            <a
              href={whatsappLink(labels.whatsappHello(content.title))}
              target="_blank"
              rel="noreferrer noopener"
            >
              ✆ {site.whatsappDisplay}
            </a>
          </section>

          {(adjacent.previous || adjacent.next) && (
            <nav className={styles.prevNext} aria-label={labels.moreArticles}>
              {adjacent.previous ? (
                <Link href={langHref(`/blog/${adjacent.previous.slug}`)}>
                  <span>{arrow} {labels.previous}</span>
                  <strong>{localizeSummary(adjacent.previous, lang).title}</strong>
                </Link>
              ) : (
                <span />
              )}
              {adjacent.next && (
                <Link href={langHref(`/blog/${adjacent.next.slug}`)} className={styles.prevNextRight}>
                  <span>{labels.next} {forwardArrow}</span>
                  <strong>{localizeSummary(adjacent.next, lang).title}</strong>
                </Link>
              )}
            </nav>
          )}

          {related.length > 0 && (
            <section className={styles.related} aria-label={labels.relatedArticles}>
              <h2>{labels.relatedArticles}</h2>
              <div className={styles.relatedGrid}>
                {related.map((item) => {
                  const itemContent = localizeSummary(item, lang);
                  return (
                    <Link
                      className={styles.card}
                      href={langHref(`/blog/${item.slug}`)}
                      key={item._id}
                    >
                      {item.coverImage ? (
                        <img
                          className={styles.cardImage}
                          src={item.coverImage.url}
                          alt={item.coverImage.alt}
                          loading="lazy"
                        />
                      ) : (
                        <div className={styles.cardImage} aria-hidden="true" />
                      )}
                      <div className={styles.cardCopy}>
                        <div className={styles.meta}>
                          <span className={styles.sectionLabel}>{labels.sections[item.section]}</span>
                          <span>{formatBlogDate(item.publishedAt, lang)}</span>
                          <span>{labels.minRead(item.readingMinutes)}</span>
                        </div>
                        <h3>{itemContent.title}</h3>
                        <p>{itemContent.excerpt}</p>
                        <span className={styles.readMore}>
                          {labels.readArticle} {forwardArrow}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

export type { BlogLang };

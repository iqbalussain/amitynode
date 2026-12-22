"use client";

import Link from "next/link";
import type { PortableTextBlock } from "@portabletext/types";
import BlogPortableText, { extractHeadings, headingId } from "./BlogPortableText";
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

// ---- Rich article layout helpers (content always comes from Sanity) ----
type AnyBlock = PortableTextBlock & { style?: string; children?: { text?: string }[] };
const textOf = (b: AnyBlock) => (b.children ?? []).map((c) => c.text ?? "").join("");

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

/** Group Portable Text into intro + one card per h2 section. */
function groupSections(body: PortableTextBlock[] | undefined) {
  const sections: { heading: AnyBlock | null; blocks: PortableTextBlock[] }[] = [
    { heading: null, blocks: [] },
  ];
  for (const block of sanitizeBody(body) as AnyBlock[]) {
    if (block._type === "block" && block.style === "h2") {
      sections.push({ heading: block, blocks: [] });
    } else {
      sections[sections.length - 1].blocks.push(block);
    }
  }
  return sections.filter((s) => s.heading || s.blocks.length > 0);
}

const PLATFORMS = [
  { name: "Instagram", match: ["instagram", "இன்ஸ்டாகிராம்", "ഇൻസ്റ്റാഗ്രാം", "إنستغرام"], glyph: "◎", cls: "platformIg" },
  { name: "WhatsApp", match: ["whatsapp", "வாட்ஸ்அப்", "വാട്ട്‌സ്ആപ്പ്", "واتساب"], glyph: "✆", cls: "platformWa" },
  { name: "Website", match: ["website", "இணையதளம்", "വെബ്‌സൈറ്റ്", "موقع"], glyph: "◉", cls: "platformWeb" },
] as const;

/** Comparison cards from Sanity text: image-caption clauses first, then distinct body sentences. */
function platformCards(body: PortableTextBlock[] | undefined, websiteLabel: string, lang: BlogLang) {
  const blocks = sanitizeBody(body) as (AnyBlock & { caption?: string })[];
  const clauses = blocks
    .flatMap((b) => (b.caption ? b.caption.split(/,|\band\b/i) : []))
    .map((t) => t.trim().replace(/\.$/, ""))
    .filter(Boolean);
  const sentences = blocks
    .filter((b) => b._type === "block")
    .flatMap((b) => textOf(b).split(/(?<=[.!?।؟])\s+/))
    .map((t) => t.trim())
    .filter((t) => t.length > 25 && t.length < 220 && !t.endsWith("?") && !t.endsWith("؟"));
  const used = new Set<string>();
  return PLATFORMS.map((p) => {
    const matches = (t: string) =>
      p.match.some((term) => t.toLowerCase().includes(term)) && !used.has(t);
    // Captions are often left in English; in other languages prefer the
    // translated body sentences so the cards read in the chosen language.
    const line =
      lang === "en"
        ? (clauses.find(matches) ?? sentences.find(matches))
        : (sentences.find(matches) ?? clauses.find(matches));
    if (line) used.add(line);
    return {
      ...p,
      name: p.name === "Website" ? websiteLabel : p.name,
      line: line ? line.charAt(0).toUpperCase() + line.slice(1) : undefined,
    };
  }).filter((p) => p.line);
}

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
  const headings = extractHeadings(content.body);
  const sections = groupSections(content.body);
  const platforms = platformCards(content.body, labels.website, lang);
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

      {/* Hero: title left, browser + phone mockup of the Sanity cover right */}
      <section className={styles.heroGrid}>
        <div className={styles.heroCopy}>
          <div className={styles.meta}>
            <span className={styles.heroChip}>{labels.sections[post.section]}</span>
            <span>◷ {labels.minRead(content.readingMinutes)}</span>
            <span>{formatBlogDate(post.publishedAt, lang)}</span>
            {post.categories.map((category) => (
              <span className={styles.categoryChip} key={category.slug}>
                {category.title}
              </span>
            ))}
          </div>
          <h1>{content.title}</h1>
          <span className={styles.heroRule} aria-hidden="true" />
          <p className={styles.articleExcerpt}>{content.excerpt}</p>
          <div className={styles.authorRow}>
            {post.authorImage && (
              <img src={post.authorImage.url} alt={post.authorImage.alt || post.author} width={40} height={40} />
            )}
            <span>
              {labels.by} <strong>{post.author}</strong> · {site.name}
            </span>
          </div>
        </div>

        {post.coverImage && (
          <div className={styles.mockup} dir="ltr">
            <div className={styles.browserFrame}>
              <div className={styles.browserBar}>
                <i /><i /><i />
                <span>amitynode.com/blog/{post.slug}</span>
              </div>
              <img src={post.coverImage.url} alt={post.coverImage.alt} />
            </div>
            <div className={styles.phoneFrame} aria-hidden="true">
              <div className={styles.phoneNotch} />
              <img src={post.coverImage.url} alt="" />
              <span className={styles.phoneCta}>✆ WhatsApp</span>
            </div>
          </div>
        )}
      </section>

      {headings.length >= 2 && (
        <nav className={styles.toc} aria-label={labels.tableOfContents}>
          <strong>{labels.onThisPage}</strong>
          <div className={styles.tocChips}>
            {headings.map((heading) => (
              <a key={heading.id} href={`#${heading.id}`}>{heading.text}</a>
            ))}
          </div>
        </nav>
      )}

      {platforms.length >= 2 && (
        <section className={styles.platformGrid} aria-label={labels.platformComparison}>
          {platforms.map((p) => (
            <article key={p.name} className={`${styles.platformCard} ${styles[p.cls]}`}>
              <span className={styles.platformIcon} aria-hidden="true">{p.glyph}</span>
              <h2>{p.name}</h2>
              <p>{p.line}</p>
            </article>
          ))}
        </section>
      )}

      {/* Body from Sanity, one rich card per section */}
      <div className={styles.body}>
        {sections.map((section, i) => (
          <section
            key={i}
            className={styles.sectionCard}
            aria-labelledby={section.heading ? headingId(section.heading) : undefined}
          >
            {section.heading && (
              <h2 id={headingId(section.heading)}>{textOf(section.heading)}</h2>
            )}
            {section.blocks.length > 0 && <BlogPortableText value={section.blocks} />}
          </section>
        ))}
      </div>

      <RelatedServices post={post} />

      {/* Before / after first-message chat box */}
      <section className={styles.chatBox} aria-label={labels.beforeAfterTitle}>
        <div className={styles.chatHead}>
          <strong>{labels.beforeAfterTitle}</strong>
          <span>{labels.beforeAfterSub}</span>
        </div>
        <div className={styles.chatCols}>
          <div className={styles.chatCol}>
            <span className={styles.chatTagBad}>{labels.before}</span>
            <p className={styles.bubbleIn}>{labels.beforeMsg}</p>
            <p className={styles.chatNote}>{labels.beforeNote}</p>
          </div>
          <div className={styles.chatCol}>
            <span className={styles.chatTagGood}>{labels.after}</span>
            <p className={styles.bubbleOut}>{labels.afterMsg(post.categories[0]?.title)}</p>
            <p className={styles.chatNote}>{labels.afterNote}</p>
          </div>
        </div>
      </section>

      {/* Customer journey (generic decorative steps) */}
      <section className={styles.journey} aria-label={labels.journeyTitle}>
        <h2>{labels.journeyTitle}</h2>
        <div className={styles.journeyGrid}>
          {labels.journeySteps.map(([title, sub], i) => (
            <article key={title} className={styles.journeyCard}>
              <span className={styles.journeyNum}>{i + 1}</span>
              <span className={styles.journeyGlyph} aria-hidden="true">
                {["⌕", "◉", "✆", "✓"][i]}
              </span>
              <strong>{title}</strong>
              <p>{sub}</p>
            </article>
          ))}
        </div>
        <p className={styles.journeyFoot}>{labels.journeyFoot}</p>
      </section>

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
    </>
  );
}

export type { BlogLang };

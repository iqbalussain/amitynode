import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import BlogPortableText, { extractHeadings } from "../../../components/BlogPortableText";
import { ArticleActions } from "../../../components/ArticleChrome";
import {
  getAdjacentPosts,
  getPost,
  getPostSlugs,
  getRelatedPosts,
  type PostSection,
} from "../../../lib/posts";
import { ogImage, site, whatsappLink } from "../../../lib/site";
import type { PortableTextBlock } from "@portabletext/types";
import { headingId } from "../../../components/BlogPortableText";
import styles from "../blog.module.css";

// ISR: edits in Sanity appear within a minute, no redeploy needed.
export const revalidate = 60;

const sectionLabels: Record<PostSection, string> = {
  blog: "Blog",
  news: "News",
  update: "Update",
};


// ---- Rich article layout helpers (content always comes from Sanity) ----
type AnyBlock = PortableTextBlock & { style?: string; children?: { text?: string }[] };
const textOf = (b: AnyBlock) => (b.children ?? []).map((c) => c.text ?? "").join("");

/** Group Portable Text into intro + one card per h2 section. */
function groupSections(body: PortableTextBlock[] | undefined) {
  const sections: { heading: AnyBlock | null; blocks: PortableTextBlock[] }[] = [
    { heading: null, blocks: [] },
  ];
  for (const block of (body ?? []) as AnyBlock[]) {
    if (block._type === "block" && block.style === "h2") {
      sections.push({ heading: block, blocks: [] });
    } else {
      sections[sections.length - 1].blocks.push(block);
    }
  }
  return sections.filter((s) => s.heading || s.blocks.length > 0);
}

const PLATFORMS = [
  { name: "Instagram", glyph: "◎", cls: "platformIg" },
  { name: "WhatsApp", glyph: "✆", cls: "platformWa" },
  { name: "Website", glyph: "◉", cls: "platformWeb" },
] as const;

/** Comparison cards from Sanity text: image-caption clauses first, then distinct body sentences. */
function platformCards(body: PortableTextBlock[] | undefined) {
  const blocks = (body ?? []) as (AnyBlock & { caption?: string })[];
  const clauses = blocks
    .flatMap((b) => (b.caption ? b.caption.split(/,|\band\b/i) : []))
    .map((t) => t.trim().replace(/\.$/, ""))
    .filter(Boolean);
  const sentences = blocks
    .filter((b) => b._type === "block")
    .flatMap((b) => textOf(b).split(/(?<=[.!?])\s+/))
    .map((t) => t.trim())
    .filter((t) => t.length > 25 && t.length < 180 && !t.endsWith("?"));
  const used = new Set<string>();
  return PLATFORMS.map((p) => {
    const name = p.name.toLowerCase();
    const fromCaption = clauses.find(
      (t) => t.toLowerCase().includes(name) && !used.has(t),
    );
    const line =
      fromCaption ??
      sentences.find((t) => t.toLowerCase().includes(name) && !used.has(t));
    if (line) used.add(line);
    return { ...p, line: line ? line.charAt(0).toUpperCase() + line.slice(1) : undefined };
  }).filter((p) => p.line);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  return slugs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Article not found" };

  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt;
  return {
    title,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title,
      description,
      url: `/blog/${post.slug}`,
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt ?? undefined,
      authors: [post.author],
      tags: post.tags ?? undefined,
      images: post.coverImage ? [{ url: post.coverImage.url, alt: post.coverImage.alt }] : [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [post.coverImage ? post.coverImage.url : ogImage.url],
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const [related, adjacent] = await Promise.all([
    getRelatedPosts(post),
    getAdjacentPosts(post),
  ]);
  const headings = extractHeadings(post.body);
  const sections = groupSections(post.body);
  const platforms = platformCards(post.body);
  const url = `${site.url}/blog/${post.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.seoDescription || post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt ?? post.publishedAt,
    author: { "@type": "Person", name: post.author },
    publisher: { "@type": "Organization", name: site.name, url: site.url },
    mainEntityOfPage: url,
    ...(post.coverImage ? { image: [post.coverImage.url] } : {}),
  };

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className={styles.article}>
        <Link className={styles.backBtn} href="/blog">
          ← Back to blog
        </Link>

        {/* Hero: title left, browser + phone mockup of the Sanity cover right */}
        <section className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <div className={styles.meta}>
              <span className={styles.heroChip}>{sectionLabels[post.section]}</span>
              <span>◷ {post.readingMinutes} min read</span>
              <span>{formatDate(post.publishedAt)}</span>
              {post.categories.map((category) => (
                <span className={styles.categoryChip} key={category.slug}>
                  {category.title}
                </span>
              ))}
            </div>
            <h1>{post.title}</h1>
            <span className={styles.heroRule} aria-hidden="true" />
            <p className={styles.articleExcerpt}>{post.excerpt}</p>
            <div className={styles.authorRow}>
              {post.authorImage && (
                <img src={post.authorImage.url} alt={post.authorImage.alt} width={40} height={40} />
              )}
              <span>
                By <strong>{post.author}</strong> · {site.name}
              </span>
            </div>
          </div>

          {post.coverImage && (
            <div className={styles.mockup} aria-hidden="true">
              <div className={styles.browserFrame}>
                <div className={styles.browserBar}>
                  <i /><i /><i />
                  <span>amitynode.com/blog/{post.slug}</span>
                </div>
                <img src={post.coverImage.url} alt="" />
              </div>
              <div className={styles.phoneFrame}>
                <div className={styles.phoneNotch} />
                <img src={post.coverImage.url} alt="" />
                <span className={styles.phoneCta}>✆ WhatsApp</span>
              </div>
            </div>
          )}
        </section>

        {headings.length >= 2 && (
          <nav className={styles.toc} aria-label="Table of contents">
            <strong>On this page</strong>
            <div className={styles.tocChips}>
              {headings.map((heading) => (
                <a key={heading.id} href={`#${heading.id}`}>{heading.text}</a>
              ))}
            </div>
          </nav>
        )}

        {platforms.length >= 2 && (
          <section className={styles.platformGrid} aria-label="Platform comparison">
            {platforms.map((p) => (
              <article key={p.name} className={`${styles.platformCard} ${styles[p.cls]}`}>
                <span className={styles.platformIcon} aria-hidden="true">{p.glyph}</span>
                <h3>{p.name}</h3>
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

        {/* Before / after first-message chat box (generic, category from Sanity) */}
        <section className={styles.chatBox} aria-label="A clearer first message">
          <div className={styles.chatHead}>
            <strong>Before vs after a clear page</strong>
            <span>Same customer, better first message</span>
          </div>
          <div className={styles.chatCols}>
            <div className={styles.chatCol}>
              <span className={styles.chatTagBad}>Before</span>
              <p className={styles.bubbleIn}>Hi, what do you do?</p>
              <p className={styles.chatNote}>No detail — the conversation starts from zero.</p>
            </div>
            <div className={styles.chatCol}>
              <span className={styles.chatTagGood}>After</span>
              <p className={styles.bubbleOut}>
                Hi! I read your article{post.categories[0] ? ` about ${post.categories[0].title}` : ""} — can you help my business?
              </p>
              <p className={styles.chatNote}>Specific from the first message — straight to a quote.</p>
            </div>
          </div>
        </section>

        {/* Customer journey (generic decorative steps) */}
        <section className={styles.journey} aria-label="How a new customer finds you">
          <h2>How a new customer finds you</h2>
          <div className={styles.journeyGrid}>
            {[
              ["1", "⌕", "Search", "Finds you on Google"],
              ["2", "◉", "Website", "Checks services & contact"],
              ["3", "✆", "WhatsApp", "Sends a clear message"],
              ["4", "✓", "You reply", "Quote & next step"],
            ].map(([n, glyph, title, sub]) => (
              <article key={n} className={styles.journeyCard}>
                <span className={styles.journeyNum}>{n}</span>
                <span className={styles.journeyGlyph} aria-hidden="true">{glyph}</span>
                <strong>{title}</strong>
                <p>{sub}</p>
              </article>
            ))}
          </div>
          <p className={styles.journeyFoot}>The website explains. WhatsApp closes.</p>
        </section>

        <ArticleActions title={post.title} url={url} slug={post.slug} />

        <section className={styles.footerBanner}>
          <div>
            <strong>Clear websites. Strong networks. Smart CCTV.</strong>
            <span>Local in Oman · Plain answers · Practical results</span>
          </div>
          <a href={whatsappLink(`Hello Amity Node, I read "${post.title}" and would like to talk.`)} target="_blank" rel="noreferrer noopener">
            ✆ {site.whatsappDisplay}
          </a>
        </section>

        {(adjacent.previous || adjacent.next) && (
          <nav className={styles.prevNext} aria-label="More articles">
            {adjacent.previous ? (
              <Link href={`/blog/${adjacent.previous.slug}`}>
                <span>← Previous</span>
                <strong>{adjacent.previous.title}</strong>
              </Link>
            ) : (
              <span />
            )}
            {adjacent.next && (
              <Link href={`/blog/${adjacent.next.slug}`} className={styles.prevNextRight}>
                <span>Next →</span>
                <strong>{adjacent.next.title}</strong>
              </Link>
            )}
          </nav>
        )}

        {related.length > 0 && (
          <section className={styles.related} aria-label="Related articles">
            <h2>Related articles</h2>
            <div className={styles.relatedGrid}>
              {related.map((item) => (
                <Link className={styles.card} href={`/blog/${item.slug}`} key={item._id}>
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
                      <span className={styles.sectionLabel}>{sectionLabels[item.section]}</span>
                      <span>{formatDate(item.publishedAt)}</span>
                      <span>{item.readingMinutes} min read</span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.excerpt}</p>
                    <span className={styles.readMore}>Read article →</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

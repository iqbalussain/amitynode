"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { PostCategory, PostSection, PostSummary } from "../lib/posts";
import { formatBlogDate, localizeSummary, type BlogLang } from "../lib/blog-i18n";
import { BlogLanguageSelector, useBlogLanguage } from "./BlogLanguage";
import { site, whatsappLink } from "../lib/site";
import styles from "../app/blog/blog.module.css";

const sectionValues: (PostSection | "all")[] = ["all", "blog", "news", "update"];

function Kicker({ post, lang }: { post: PostSummary; lang: BlogLang }) {
  const { labels } = useBlogLanguage();
  return (
    <p className={styles.newsKicker}>
      {post.categories.map((c) => c.title).join(" · ") || labels.sections[post.section]}
      {" · "}
      {formatBlogDate(post.publishedAt, lang, "short")} · {labels.minRead(post.readingMinutes)}
    </p>
  );
}

function FeaturedPost({ post }: { post: PostSummary }) {
  const { lang, labels, langHref } = useBlogLanguage();
  const content = localizeSummary(post, lang);
  return (
    <Link
      className={styles.newsFeature}
      data-anim="reveal"
      href={langHref(`/blog/${post.slug}`)}
      aria-label={`${labels.readArticle}: ${content.title}`}
    >
      <span className={styles.newsFeatureImg} data-anim="parallax">
        {post.coverImage && <img src={post.coverImage.url} alt={post.coverImage.alt} />}
      </span>
      <Kicker post={post} lang={lang} />
      <h2>{content.title}</h2>
      <p className={styles.newsDeck}>{content.excerpt}</p>
      <span className={styles.readMore}>
        {labels.readArticle} {lang === "ar" ? "←" : "→"}
      </span>
    </Link>
  );
}

function FeedRow({ post, index }: { post: PostSummary; index: number }) {
  const { lang, labels, langHref } = useBlogLanguage();
  const content = localizeSummary(post, lang);
  return (
    <Link
      className={styles.newsRow}
      data-anim="reveal"
      href={langHref(`/blog/${post.slug}`)}
      aria-label={`${labels.readArticle}: ${content.title}`}
    >
      <span className={styles.newsNum} aria-hidden="true">
        {String(index + 1).padStart(2, "0")}
      </span>
      <span className={styles.newsRowCopy}>
        <Kicker post={post} lang={lang} />
        <h3>{content.title}</h3>
        <p className={styles.newsDeck}>{content.excerpt}</p>
      </span>
      {post.coverImage && (
        <img className={styles.newsRowImg} src={post.coverImage.url} alt={post.coverImage.alt} loading="lazy" />
      )}
    </Link>
  );
}

function WhatsAppCtaCard() {
  const { labels } = useBlogLanguage();
  return (
    <a
      className={styles.ctaCard}
      href={whatsappLink("Hello Amity Node, I have a question about your services.")}
      target="_blank"
      rel="noreferrer noopener"
    >
      <strong>{labels.bannerTitle}</strong>
      <span>{labels.bannerSub}</span>
      <span className={styles.ctaCardAction}>
        {labels.chatWhatsApp} · {site.whatsappDisplay}
      </span>
    </a>
  );
}

/** Search matches English and every translation. */
function searchableText(post: PostSummary): string {
  const parts = [post.title, post.excerpt, ...(post.tags ?? [])];
  for (const translation of [post.translationTa, post.translationMl, post.translationAr]) {
    if (translation?.title) parts.push(translation.title);
    if (translation?.excerpt) parts.push(translation.excerpt);
  }
  return parts.join(" ").toLowerCase();
}

/**
 * Style C News Feed front (Seyed choice 2026-12-25, TechCrunch/MENA
 * pattern): topic ticker, big news hero, featured story + numbered latest
 * rows, sticky Most Popular rail. GSAP ScrollTrigger reveals/parallax/
 * ticker/progress; skipped under prefers-reduced-motion. Content is
 * Sanity-only; the rail lists the published posts (no invented view counts).
 */
export default function BlogExplorer({
  posts,
  categories,
}: {
  posts: PostSummary[];
  categories: PostCategory[];
}) {
  const { lang, labels, langHref } = useBlogLanguage();
  const [section, setSection] = useState<PostSection | "all">("all");
  const [category, setCategory] = useState<string>("all");
  const [search, setSearch] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);

  const sectionLabel = (value: PostSection | "all") =>
    value === "all" ? labels.all : value === "update" ? labels.updates : labels.sections[value];

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return posts.filter((post) => {
      if (section !== "all" && post.section !== section) return false;
      if (category !== "all" && !post.categories.some((c) => c.slug === category)) return false;
      if (term && !searchableText(post).includes(term)) return false;
      return true;
    });
  }, [posts, section, category, search]);

  const isFiltering = section !== "all" || category !== "all" || search.trim() !== "";
  const featured = isFiltering ? undefined : (filtered.find((post) => post.featured) ?? filtered[0]);
  const rows = filtered.filter((post) => post._id !== featured?._id);
  const tickerItems = [
    labels.heroEyebrow,
    ...(categories.length ? categories.map((c) => c.title) : [labels.sections.blog]),
    site.whatsappDisplay,
  ];
  const animKey = `${lang}|${filtered.map((p) => p._id).join(",")}`;

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.from("[data-anim='hero']", {
          y: 46, opacity: 0, duration: 0.95, stagger: 0.11, ease: "power3.out",
          clearProps: "transform,opacity",
        });
        gsap.utils.toArray<HTMLElement>("[data-anim='reveal']").forEach((el) => {
          gsap.from(el, {
            y: 54, opacity: 0, duration: 0.8, ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 90%" },
            clearProps: "transform,opacity",
          });
        });
        const img = root.querySelector<HTMLElement>("[data-anim='parallax'] img");
        if (img) {
          gsap.fromTo(img, { y: -12, scale: 1.06 }, {
            y: 22, scale: 1.13, ease: "none",
            scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true },
          });
        }
        const ticker = root.querySelector<HTMLElement>("[data-anim='ticker']");
        if (ticker) gsap.to(ticker, { xPercent: lang === "ar" ? 50 : -50, duration: 22, repeat: -1, ease: "none" });
        const progress = root.querySelector<HTMLElement>("[data-anim='progress']");
        if (progress) {
          gsap.to(progress, {
            scaleX: 1, ease: "none",
            scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
          });
        }
      }, root);
    })();
    return () => { cancelled = true; ctx?.revert(); };
  }, [animKey, lang]);

  return (
    <div ref={rootRef} className={styles.newsFront}>
      <div className={styles.newsProgress} data-anim="progress" aria-hidden="true" />
      <div className={styles.newsTicker} aria-hidden="true">
        <div className={styles.newsTickerTrack} data-anim="ticker">
          {[0, 1].map((copy) => (
            <span key={copy}>
              {tickerItems.map((item) => `${item}  ·  `).join("")}
            </span>
          ))}
        </div>
      </div>

      <section className={styles.newsHero}>
        <div className={styles.container}>
          <div className={styles.heroTopRow} data-anim="hero">
            <p className={styles.newsKicker}>{labels.heroEyebrow}</p>
            <BlogLanguageSelector />
          </div>
          <h1 data-anim="hero">{labels.heroTitle}</h1>
          <p className={styles.heroSub} data-anim="hero">{labels.heroSub}</p>

          <div className={styles.toolbar} data-anim="hero">
            <nav className={styles.filters} aria-label={labels.filterBySection}>
              {sectionValues.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={section === value}
                  className={`${styles.filter} ${section === value ? styles.filterActive : ""}`}
                  onClick={() => setSection(value)}
                >
                  {sectionLabel(value)}
                </button>
              ))}
            </nav>
            <label className={styles.searchBox}>
              <span className={styles.srOnly}>{labels.searchArticles}</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={labels.searchPlaceholder}
              />
            </label>
          </div>

          {categories.length > 0 && (
            <nav className={styles.categoryFilters} aria-label={labels.filterByCategory}>
              <button
                type="button"
                aria-pressed={category === "all"}
                className={`${styles.filter} ${category === "all" ? styles.filterActive : ""}`}
                onClick={() => setCategory("all")}
              >
                {labels.allTopics}
              </button>
              {categories.map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  aria-pressed={category === item.slug}
                  className={`${styles.filter} ${category === item.slug ? styles.filterActive : ""}`}
                  onClick={() => setCategory(item.slug)}
                >
                  {item.title}
                </button>
              ))}
            </nav>
          )}
        </div>
      </section>

      <div className={styles.container}>
        {posts.length === 0 ? (
          <div className={styles.emptyState}>
            <h2>{labels.articlesComingSoon}</h2>
            <p>{labels.comingSoonText}</p>
            <p>{labels.comingSoonQuestion}</p>
            <a className={styles.emptyCta} href={whatsappLink("Hello Amity Node, I have a question about your services.")} target="_blank" rel="noreferrer noopener">
              {labels.chatWhatsApp}
            </a>
          </div>
        ) : filtered.length === 0 ? (
          <p className={styles.empty}>
            {labels.noMatch}{" "}
            <button type="button" className={styles.resetButton} onClick={() => { setSection("all"); setCategory("all"); setSearch(""); }}>
              {labels.clearFilters}
            </button>
          </p>
        ) : (
          <div className={styles.newsLayout}>
            <div className={styles.newsFeed}>
              {featured && <FeaturedPost post={featured} />}
              {rows.map((post, i) => (
                <FeedRow post={post} index={i} key={post._id} />
              ))}
            </div>
            <aside className={styles.newsRail}>
              <div className={styles.newsPopular} data-anim="reveal">
                <p className={styles.newsKicker}>{labels.mostPopular}</p>
                <ol>
                  {posts.slice(0, 5).map((post) => (
                    <li key={post._id}>
                      <Link href={langHref(`/blog/${post.slug}`)}>
                        {localizeSummary(post, lang).title}
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
              <WhatsAppCtaCard />
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

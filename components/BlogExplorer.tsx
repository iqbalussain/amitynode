"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { PostCategory, PostSection, PostSummary } from "../lib/posts";
import { formatBlogDate, localizeSummary, type BlogLang } from "../lib/blog-i18n";
import { BlogLanguageSelector, useBlogLanguage } from "./BlogLanguage";
import { site, whatsappLink } from "../lib/site";
import styles from "../app/blog/blog.module.css";

const sectionValues: (PostSection | "all")[] = ["all", "blog", "news", "update"];

function Meta({ post, lang }: { post: PostSummary; lang: BlogLang }) {
  const { labels } = useBlogLanguage();
  return (
    <div className={styles.meta}>
      {post.categories.map((category) => (
        <span className={styles.categoryChip} key={category.slug}>
          {category.title}
        </span>
      ))}
      <span className={styles.sectionLabel}>{labels.sections[post.section]}</span>
      <span>{formatBlogDate(post.publishedAt, lang, "short")}</span>
      <span>{labels.minRead(post.readingMinutes)}</span>
    </div>
  );
}

function PostCard({ post, large = false }: { post: PostSummary; large?: boolean }) {
  const { lang, labels, langHref } = useBlogLanguage();
  const content = localizeSummary(post, lang);
  const forwardArrow = lang === "ar" ? "←" : "→";
  return (
    <Link
      className={large ? styles.featured : styles.card}
      href={langHref(`/blog/${post.slug}`)}
      aria-label={`${labels.readArticle}: ${content.title}`}
    >
      {post.coverImage ? (
        <img
          className={large ? styles.featuredImage : styles.cardImage}
          src={post.coverImage.url}
          alt={post.coverImage.alt}
          loading={large ? undefined : "lazy"}
        />
      ) : (
        <div className={large ? styles.featuredImage : styles.cardImage} aria-hidden="true" />
      )}
      <div className={large ? styles.featuredCopy : styles.cardCopy}>
        <Meta post={post} lang={lang} />
        <h2>{content.title}</h2>
        <p>{content.excerpt}</p>
        <span className={styles.readMore}>
          {labels.readArticle} {forwardArrow}
        </span>
      </div>
    </Link>
  );
}

/** Gradient WhatsApp CTA card (Style C bento stack). Copy reuses the
 *  translated banner labels; no prices or claims are added. */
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

/** Search matches English and every translation, so a Tamil title is findable
 *  whichever language the index is currently showing. */
function searchableText(post: PostSummary): string {
  const parts = [post.title, post.excerpt, ...(post.tags ?? [])];
  for (const translation of [post.translationTa, post.translationMl, post.translationAr]) {
    if (translation?.title) parts.push(translation.title);
    if (translation?.excerpt) parts.push(translation.excerpt);
  }
  return parts.join(" ").toLowerCase();
}

export default function BlogExplorer({
  posts,
  categories,
}: {
  posts: PostSummary[];
  categories: PostCategory[];
}) {
  const { labels } = useBlogLanguage();
  const [section, setSection] = useState<PostSection | "all">("all");
  const [category, setCategory] = useState<string>("all");
  const [search, setSearch] = useState("");

  const sectionLabel = (value: PostSection | "all") =>
    value === "all"
      ? labels.all
      : value === "update"
        ? labels.updates
        : labels.sections[value];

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
  const remaining = filtered.filter((post) => post._id !== featured?._id);
  // Style C bento: featured card large, next post + WhatsApp CTA stacked
  // beside it, any further posts in the grid below.
  const sidePost = featured ? remaining[0] : undefined;
  const gridPosts = featured ? remaining.slice(1) : remaining;

  return (
    <>
      {/* Style C: dark hero band; filters/search sit inside it as glass pills */}
      <section className={styles.heroBand}>
        <div className={styles.container}>
          <div className={styles.heroTopRow}>
            <div className={styles.heroPills}>
              <span className={`${styles.heroPill} ${styles.heroPillHot}`}>{labels.heroEyebrow}</span>
              <span className={styles.heroPill}>EN · தமிழ் · മലയാളം · العربية</span>
            </div>
            <BlogLanguageSelector />
          </div>
          <h1>{labels.heroTitle}</h1>
          <p className={styles.heroSub}>{labels.heroSub}</p>

          <div className={styles.toolbar}>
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
            <a
              className={styles.emptyCta}
              href={whatsappLink("Hello Amity Node, I have a question about your services.")}
              target="_blank"
              rel="noreferrer noopener"
            >
              {labels.chatWhatsApp}
            </a>
          </div>
        ) : filtered.length === 0 ? (
          <p className={styles.empty}>
            {labels.noMatch}{" "}
            <button
              type="button"
              className={styles.resetButton}
              onClick={() => {
                setSection("all");
                setCategory("all");
                setSearch("");
              }}
            >
              {labels.clearFilters}
            </button>
          </p>
        ) : (
          <>
            {featured && (
              <div className={styles.bento}>
                <PostCard post={featured} large />
                <div className={styles.bentoStack}>
                  {sidePost && <PostCard post={sidePost} />}
                  <WhatsAppCtaCard />
                </div>
              </div>
            )}
            {gridPosts.length > 0 && (
              <section className={styles.grid} aria-label={labels.moreArticles}>
                {gridPosts.map((post) => (
                  <PostCard post={post} key={post._id} />
                ))}
                {!featured && <WhatsAppCtaCard />}
              </section>
            )}
            {!featured && gridPosts.length === 0 && (
              <div className={styles.bento}>
                <WhatsAppCtaCard />
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { PostCategory, PostSection, PostSummary } from "../lib/posts";
import { formatBlogDate, localizeSummary, type BlogLang } from "../lib/blog-i18n";
import { BlogLanguageSelector, useBlogLanguage } from "./BlogLanguage";
import { whatsappLink } from "../lib/site";
import styles from "../app/blog/blog.module.css";

const sectionValues: (PostSection | "all")[] = ["all", "blog", "news", "update"];

export function BlogHero() {
  const { labels } = useBlogLanguage();
  return (
    <section className={styles.hero}>
      <div className={styles.heroTopRow}>
        <span className={styles.eyebrow}>{labels.heroEyebrow}</span>
        <BlogLanguageSelector />
      </div>
      <h1>{labels.heroTitle}</h1>
      <p>{labels.heroSub}</p>
    </section>
  );
}

function Meta({ post, lang }: { post: PostSummary; lang: BlogLang }) {
  const { labels } = useBlogLanguage();
  return (
    <div className={styles.meta}>
      <span className={styles.sectionLabel}>{labels.sections[post.section]}</span>
      <span>{formatBlogDate(post.publishedAt, lang, "short")}</span>
      <span>{labels.minRead(post.readingMinutes)}</span>
      {post.categories.map((category) => (
        <span className={styles.categoryChip} key={category.slug}>
          {category.title}
        </span>
      ))}
    </div>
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
  const { lang, labels, langHref } = useBlogLanguage();
  const [section, setSection] = useState<PostSection | "all">("all");
  const [category, setCategory] = useState<string>("all");
  const [search, setSearch] = useState("");
  const forwardArrow = lang === "ar" ? "←" : "→";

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
  const featuredContent = featured ? localizeSummary(featured, lang) : null;

  return (
    <>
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
          {featured && featuredContent && (
            <Link
              className={styles.featured}
              href={langHref(`/blog/${featured.slug}`)}
              aria-label={`${labels.readArticle}: ${featuredContent.title}`}
            >
              {featured.coverImage ? (
                <img
                  className={styles.featuredImage}
                  src={featured.coverImage.url}
                  alt={featured.coverImage.alt}
                />
              ) : (
                <div className={styles.featuredImage} aria-hidden="true" />
              )}
              <div className={styles.featuredCopy}>
                <Meta post={featured} lang={lang} />
                <h2>{featuredContent.title}</h2>
                <p>{featuredContent.excerpt}</p>
                <span className={styles.readMore}>
                  {labels.readArticle} {forwardArrow}
                </span>
              </div>
            </Link>
          )}
          {remaining.length > 0 && (
            <section className={styles.grid} aria-label={labels.moreArticles}>
              {remaining.map((post) => {
                const content = localizeSummary(post, lang);
                return (
                  <Link className={styles.card} href={langHref(`/blog/${post.slug}`)} key={post._id}>
                    {post.coverImage ? (
                      <img
                        className={styles.cardImage}
                        src={post.coverImage.url}
                        alt={post.coverImage.alt}
                        loading="lazy"
                      />
                    ) : (
                      <div className={styles.cardImage} aria-hidden="true" />
                    )}
                    <div className={styles.cardCopy}>
                      <Meta post={post} lang={lang} />
                      <h2>{content.title}</h2>
                      <p>{content.excerpt}</p>
                      <span className={styles.readMore}>
                        {labels.readArticle} {forwardArrow}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </section>
          )}
        </>
      )}
    </>
  );
}

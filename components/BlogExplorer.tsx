"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { PostCategory, PostSection, PostSummary } from "../lib/posts";
import { whatsappLink } from "../lib/site";
import styles from "../app/blog/blog.module.css";

const sections: { label: string; value: PostSection | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Blog", value: "blog" },
  { label: "News", value: "news" },
  { label: "Updates", value: "update" },
];

const sectionLabels: Record<PostSection, string> = {
  blog: "Blog",
  news: "News",
  update: "Update",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function Meta({ post }: { post: PostSummary }) {
  return (
    <div className={styles.meta}>
      <span className={styles.sectionLabel}>{sectionLabels[post.section]}</span>
      <span>{formatDate(post.publishedAt)}</span>
      <span>{post.readingMinutes} min read</span>
      {post.categories.map((category) => (
        <span className={styles.categoryChip} key={category.slug}>
          {category.title}
        </span>
      ))}
    </div>
  );
}

export default function BlogExplorer({
  posts,
  categories,
}: {
  posts: PostSummary[];
  categories: PostCategory[];
}) {
  const [section, setSection] = useState<PostSection | "all">("all");
  const [category, setCategory] = useState<string>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return posts.filter((post) => {
      if (section !== "all" && post.section !== section) return false;
      if (category !== "all" && !post.categories.some((c) => c.slug === category)) return false;
      if (
        term &&
        !`${post.title} ${post.excerpt} ${(post.tags ?? []).join(" ")}`
          .toLowerCase()
          .includes(term)
      )
        return false;
      return true;
    });
  }, [posts, section, category, search]);

  const isFiltering = section !== "all" || category !== "all" || search.trim() !== "";
  const featured = isFiltering ? undefined : (filtered.find((post) => post.featured) ?? filtered[0]);
  const remaining = filtered.filter((post) => post._id !== featured?._id);

  return (
    <>
      <div className={styles.toolbar}>
        <nav className={styles.filters} aria-label="Filter articles by section">
          {sections.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={section === item.value}
              className={`${styles.filter} ${section === item.value ? styles.filterActive : ""}`}
              onClick={() => setSection(item.value)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <label className={styles.searchBox}>
          <span className={styles.srOnly}>Search articles</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search articles…"
          />
        </label>
      </div>

      {categories.length > 0 && (
        <nav className={styles.categoryFilters} aria-label="Filter articles by category">
          <button
            type="button"
            aria-pressed={category === "all"}
            className={`${styles.filter} ${category === "all" ? styles.filterActive : ""}`}
            onClick={() => setCategory("all")}
          >
            All topics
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
          <h2>Articles coming soon</h2>
          <p>
            We are preparing practical guides on websites, software, networks and IT support for
            businesses in Oman. The first articles will appear here as soon as they are published.
          </p>
          <p>Have a question in the meantime? Ask us directly — we reply on WhatsApp.</p>
          <a
            className={styles.emptyCta}
            href={whatsappLink("Hello Amity Node, I have a question about your services.")}
            target="_blank"
            rel="noreferrer noopener"
          >
            Chat on WhatsApp
          </a>
        </div>
      ) : filtered.length === 0 ? (
        <p className={styles.empty}>
          No articles match your search yet.{" "}
          <button
            type="button"
            className={styles.resetButton}
            onClick={() => {
              setSection("all");
              setCategory("all");
              setSearch("");
            }}
          >
            Clear filters
          </button>
        </p>
      ) : (
        <>
          {featured && (
            <Link
              className={styles.featured}
              href={`/blog/${featured.slug}`}
              aria-label={`Read ${featured.title}`}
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
                <Meta post={featured} />
                <h2>{featured.title}</h2>
                <p>{featured.excerpt}</p>
                <span className={styles.readMore}>Read article →</span>
              </div>
            </Link>
          )}
          {remaining.length > 0 && (
            <section className={styles.grid} aria-label="More articles">
              {remaining.map((post) => (
                <Link className={styles.card} href={`/blog/${post.slug}`} key={post._id}>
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
                    <Meta post={post} />
                    <h2>{post.title}</h2>
                    <p>{post.excerpt}</p>
                    <span className={styles.readMore}>Read article →</span>
                  </div>
                </Link>
              ))}
            </section>
          )}
        </>
      )}
    </>
  );
}

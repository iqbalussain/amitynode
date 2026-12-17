import type { Metadata } from "next";
import Link from "next/link";
import { getPosts, type PostSection } from "../../lib/posts";
import styles from "./blog.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog, News & Updates",
  description: "Ideas, company news, and updates from Amity Node on technology and digital growth.",
};

const sections: { label: string; value: PostSection | undefined }[] = [
  { label: "All", value: undefined },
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

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string }>;
}) {
  const { section: requestedSection } = await searchParams;
  const section = sections.find((item) => item.value === requestedSection)?.value;
  const posts = await getPosts(section);
  const featured = posts.find((post) => post.featured) ?? posts[0];
  const remainingPosts = posts.filter((post) => post._id !== featured?._id);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/">
          amitynode
        </Link>
        <nav className={styles.nav} aria-label="Main navigation">
          <Link href="/">Home</Link>
          <Link href="/blog">Insights</Link>
          <a href="mailto:seyed@amitynode.com">Contact</a>
        </nav>
      </header>

      <main className={styles.container}>
        <section className={styles.hero}>
          <span className={styles.eyebrow}>Amity Node Journal</span>
          <h1>Ideas that move business forward.</h1>
          <p>Practical thinking, company news, and product updates from our team.</p>
        </section>

        <nav className={styles.filters} aria-label="Filter articles">
          {sections.map((item) => {
            const href = item.value ? `/blog?section=${item.value}` : "/blog";
            const active = item.value === section;

            return (
              <Link
                key={item.label}
                aria-current={active ? "page" : undefined}
                className={`${styles.filter} ${active ? styles.filterActive : ""}`}
                href={href}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {featured ? (
          <>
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
                <div className={styles.meta}>
                  <span className={styles.sectionLabel}>{sectionLabels[featured.section]}</span>
                  <span>{formatDate(featured.publishedAt)}</span>
                  <span>{featured.author}</span>
                </div>
                <h2>{featured.title}</h2>
                <p>{featured.excerpt}</p>
                <span className={styles.readMore}>Read article →</span>
              </div>
            </Link>

            {remainingPosts.length > 0 && (
              <section className={styles.grid} aria-label="More articles">
                {remainingPosts.map((post) => (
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
                      <div className={styles.meta}>
                        <span className={styles.sectionLabel}>{sectionLabels[post.section]}</span>
                        <span>{formatDate(post.publishedAt)}</span>
                      </div>
                      <h2>{post.title}</h2>
                      <p>{post.excerpt}</p>
                      <span className={styles.readMore}>Read article →</span>
                    </div>
                  </Link>
                ))}
              </section>
            )}
          </>
        ) : (
          <p className={styles.empty}>
            No published {section ? sectionLabels[section].toLowerCase() : "articles"} yet. New
            stories will appear here when they are published.
          </p>
        )}
      </main>

      <footer className={styles.footer}>
        <span>© {new Date().getFullYear()} Amity Node</span>
        <Link href="/">Back to Amity Node</Link>
      </footer>
    </div>
  );
}

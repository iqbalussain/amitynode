import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import BlogPortableText, { extractHeadings } from "../../../components/BlogPortableText";
import { ArticleActions, ArticleBar } from "../../../components/ArticleChrome";
import {
  getAdjacentPosts,
  getPost,
  getPostSlugs,
  getRelatedPosts,
  type PostSection,
} from "../../../lib/posts";
import { ogImage, site } from "../../../lib/site";
import styles from "../blog.module.css";

// ISR: edits in Sanity appear within a minute, no redeploy needed.
export const revalidate = 60;

const sectionLabels: Record<PostSection, string> = {
  blog: "Blog",
  news: "News",
  update: "Update",
};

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
      <ArticleBar category={sectionLabels[post.section]} readingMinutes={post.readingMinutes} />
      <main className={styles.article}>
        <Link className={styles.backBtn} href="/blog">
          ← Back to blog
        </Link>
        <h1>{post.title}</h1>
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
        <div className={styles.authorRow}>
          {post.authorImage && (
            <img src={post.authorImage.url} alt={post.authorImage.alt} width={40} height={40} />
          )}
          <span>
            By <strong>{post.author}</strong>
          </span>
        </div>
        <p className={styles.articleExcerpt}>{post.excerpt}</p>
        {post.coverImage && (
          <img className={styles.articleImage} src={post.coverImage.url} alt={post.coverImage.alt} />
        )}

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

        {post.body?.length > 0 && (
          <div className={styles.body}>
            <BlogPortableText value={post.body} />
          </div>
        )}

        <ArticleActions title={post.title} url={url} slug={post.slug} />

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

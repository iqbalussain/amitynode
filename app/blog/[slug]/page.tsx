import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { getPost, type PostSection } from "../../../lib/posts";
import styles from "../blog.module.css";

export const dynamic = "force-dynamic";

const sectionLabels: Record<PostSection, string> = {
  blog: "Blog",
  news: "News",
  update: "Update",
};

const portableTextComponents: PortableTextComponents = {
  types: {
    image: ({ value }) => {
      const image = value as {
        assetUrl?: string;
        alt?: string;
        caption?: string;
      };

      if (!image.assetUrl) return null;

      return (
        <figure>
          <img src={image.assetUrl} alt={image.alt ?? ""} loading="lazy" />
          {image.caption && <figcaption>{image.caption}</figcaption>}
        </figure>
      );
    },
  },
  marks: {
    link: ({ children, value }) => {
      const href = typeof value?.href === "string" ? value.href : undefined;
      const external = href?.startsWith("http");

      return (
        <a
          href={href}
          rel={external ? "noreferrer noopener" : undefined}
          target={external ? "_blank" : undefined}
        >
          {children}
        </a>
      );
    },
  },
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) return { title: "Article not found" };

  return {
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    openGraph: {
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt,
      ...(post.coverImage ? { images: [post.coverImage.url] } : {}),
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) notFound();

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

      <main className={styles.article}>
        <Link className={styles.backLink} href="/blog">
          ← All articles
        </Link>
        <h1>{post.title}</h1>
        <div className={styles.meta}>
          <span className={styles.sectionLabel}>{sectionLabels[post.section]}</span>
          <span>{formatDate(post.publishedAt)}</span>
          <span>{post.author}</span>
        </div>
        <p className={styles.articleExcerpt}>{post.excerpt}</p>
        {post.coverImage && (
          <img
            className={styles.articleImage}
            src={post.coverImage.url}
            alt={post.coverImage.alt}
          />
        )}
        {post.body?.length > 0 && (
          <div className={styles.body}>
            <PortableText value={post.body} components={portableTextComponents} />
          </div>
        )}
      </main>

      <footer className={styles.footer}>
        <span>© {new Date().getFullYear()} Amity Node</span>
        <Link href="/">Back to Amity Node</Link>
      </footer>
    </div>
  );
}

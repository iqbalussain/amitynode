import type { Metadata } from "next";
import BlogExplorer from "../../components/BlogExplorer";
import { getCategories, getPosts } from "../../lib/posts";
import { ogImage } from "../../lib/site";
import styles from "./blog.module.css";

// ISR: published Sanity posts appear within a minute, no redeploy needed.
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Blog, News & Updates",
  description:
    "Practical guides, company news and updates from Amity Node on websites, software, networks and IT support for businesses in Oman.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Amity Node Blog, News & Updates",
    description:
      "Practical guides on websites, software, networks and IT support for businesses in Oman.",
    url: "/blog",
    type: "website",
    images: [ogImage],
  },
  twitter: { card: "summary_large_image", images: [ogImage.url] },
};

export default async function BlogPage() {
  const [posts, categories] = await Promise.all([getPosts(), getCategories()]);

  return (
    <div className={styles.page}>
      <main className={styles.container}>
        <section className={styles.hero}>
          <span className={styles.eyebrow}>Amity Node Journal</span>
          <h1>Ideas that move business forward.</h1>
          <p>Practical thinking, company news, and product updates from our team.</p>
        </section>
        <BlogExplorer posts={posts} categories={categories} />
      </main>
    </div>
  );
}

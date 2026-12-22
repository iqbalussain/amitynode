import type { Metadata } from "next";
import BlogExplorer, { BlogHero } from "../../components/BlogExplorer";
import { BlogLanguageProvider } from "../../components/BlogLanguage";
import { getCategories, getPosts } from "../../lib/posts";
import {
  blogLanguageAlternates,
  breadcrumbSchema,
  jsonLdScript,
  publisherSchema,
} from "../../lib/seo";
import { ogImage, site } from "../../lib/site";
import styles from "./blog.module.css";

// ISR: published Sanity posts appear within a minute, no redeploy needed.
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Blog, News & Updates",
  description:
    "Practical guides, company news and updates from Amity Node on websites, software, networks and IT support for businesses in Oman.",
  alternates: {
    canonical: "/blog",
    languages: blogLanguageAlternates(),
    types: { "application/rss+xml": [{ url: "/feed.xml", title: "Amity Node Blog" }] },
  },
  openGraph: {
    title: "Amity Node Blog, News & Updates",
    description:
      "Practical guides on websites, software, networks and IT support for businesses in Oman.",
    url: "/blog",
    siteName: site.name,
    locale: "en_OM",
    alternateLocale: ["ta_IN", "ml_IN", "ar_OM"],
    type: "website",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Amity Node Blog, News & Updates",
    description:
      "Practical guides on websites, software, networks and IT support for businesses in Oman.",
    images: [{ url: ogImage.url, alt: ogImage.alt }],
  },
};

export default async function BlogPage() {
  const [posts, categories] = await Promise.all([getPosts(), getCategories()]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": `${site.url}/blog#blog`,
        name: `${site.name} Blog`,
        url: `${site.url}/blog`,
        description:
          "Practical guides, company news and updates from Amity Node on websites, software, networks and IT support for businesses in Oman.",
        inLanguage: ["en", "ta", "ml", "ar"],
        publisher: publisherSchema,
        blogPost: posts.map((post) => ({
          "@type": "BlogPosting",
          headline: post.title,
          url: `${site.url}/blog/${post.slug}`,
          datePublished: post.publishedAt,
          dateModified: post.updatedAt ?? post.publishedAt,
          author: { "@type": "Person", name: post.author },
        })),
      },
      breadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Blog", path: "/blog" },
      ]),
    ],
  };

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
      />
      <main className={styles.container}>
        <BlogLanguageProvider>
          <BlogHero />
          <BlogExplorer posts={posts} categories={categories} />
        </BlogLanguageProvider>
      </main>
    </div>
  );
}

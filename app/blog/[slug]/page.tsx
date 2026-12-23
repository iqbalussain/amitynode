import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleView from "../../../components/ArticleView";
import { BlogLanguageProvider } from "../../../components/BlogLanguage";
import { isBlogLang, localizeSummary, type BlogLang } from "../../../lib/blog-i18n";
import {
  getAdjacentPosts,
  getPost,
  getPostSlugs,
  getRelatedPosts,
} from "../../../lib/posts";
import {
  blogLanguageAlternates,
  blogPath,
  breadcrumbSchema,
  jsonLdScript,
  metaDescription,
  OG_LOCALES,
  pageTitle,
  publisherSchema,
} from "../../../lib/seo";
import { ogImage, site } from "../../../lib/site";
import styles from "../blog.module.css";

// ISR: edits in Sanity appear within a minute, no redeploy needed.
export const revalidate = 60;

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  return slugs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string | string[]; choose?: string | string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { lang: langParam } = await searchParams;
  const lang: BlogLang = isBlogLang(langParam) ? langParam : "en";
  const post = await getPost(slug);
  if (!post) return { title: "Article not found", robots: { index: false, follow: false } };

  // Localized title/description for ?lang= variants so each hreflang URL is
  // self-canonical with matching metadata; English uses the Sanity SEO fields.
  const localized = localizeSummary(post, lang);
  const title = lang === "en" ? post.seoTitle || post.title : localized.title;
  const description = metaDescription(
    lang === "en" ? post.seoDescription || post.excerpt : localized.excerpt,
  );
  const canonical = blogPath(post.slug, lang);
  const image = post.ogImage ?? ogImage;

  return {
    title: pageTitle(title),
    description,
    keywords: [...(post.tags ?? []), ...post.categories.map((c) => c.title)],
    authors: [{ name: post.author }],
    creator: post.author,
    publisher: site.name,
    category: post.categories[0]?.title,
    alternates: {
      canonical,
      languages: blogLanguageAlternates(post.slug),
      types: { "application/rss+xml": [{ url: "/feed.xml", title: `${site.name} Blog` }] },
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: site.name,
      locale: OG_LOCALES[lang],
      alternateLocale: (Object.keys(OG_LOCALES) as BlogLang[])
        .filter((l) => l !== lang)
        .map((l) => OG_LOCALES[l]),
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt ?? undefined,
      authors: [post.author],
      section: post.categories[0]?.title,
      tags: post.tags ?? undefined,
      images: [{ url: image.url, width: image.width, height: image.height, alt: image.alt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: image.url, alt: image.alt }],
    },
  };
}

export default async function ArticlePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ choose?: string | string[] }>;
}) {
  const { slug } = await params;
  const { choose } = await searchParams;
  // One share link for every reader: ?choose=1 opens the language-choose
  // screen first (banner + description preview comes from the OG tags
  // above); the plain article URL keeps auto-language behaviour.
  const chooseLanguage = choose === "1" || choose === "true";
  const post = await getPost(slug);
  if (!post) notFound();

  const [related, adjacent] = await Promise.all([
    getRelatedPosts(post),
    getAdjacentPosts(post),
  ]);
  const url = `${site.url}/blog/${post.slug}`;
  const image = post.ogImage ?? ogImage;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: post.title,
        description: metaDescription(post.seoDescription || post.excerpt),
        url,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        datePublished: post.publishedAt,
        dateModified: post.updatedAt ?? post.publishedAt,
        author:
          post.author === site.name
            ? publisherSchema
            : { "@type": "Person", name: post.author },
        publisher: publisherSchema,
        image: {
          "@type": "ImageObject",
          url: image.url,
          width: image.width,
          height: image.height,
          caption: image.alt,
        },
        articleSection: post.categories.map((c) => c.title),
        keywords: (post.tags ?? []).join(", ") || undefined,
        wordCount: post.wordCount || undefined,
        inLanguage: ["en", "ta", "ml", "ar"],
        isPartOf: { "@type": "Blog", "@id": `${site.url}/blog#blog`, name: `${site.name} Blog` },
      },
      breadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Blog", path: "/blog" },
        { name: post.title, path: `/blog/${post.slug}` },
      ]),
    ],
  };

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
      />
      <main className={styles.article}>
        <BlogLanguageProvider>
          <ArticleView post={post} related={related} adjacent={adjacent} chooseLanguage={chooseLanguage} />
        </BlogLanguageProvider>
      </main>
    </div>
  );
}

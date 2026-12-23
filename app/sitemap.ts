import type { MetadataRoute } from "next";
import { getPostSlugs } from "../lib/posts";
import { blogSitemapAlternates } from "../lib/seo";
import { services, site } from "../lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPostSlugs();
  const newestPost = posts
    .map((p) => p.updatedAt)
    .sort()
    .at(-1);

  const paths = [
    "",
    "/about",
    "/faq",
    "/resources",
    "/blog",
    "/quote",
    "/privacy",
    "/terms",
    "/node-desk-privacy",
    "/nodedesk",
    "/nodedesk/documentation",
    "/nodedesk/terms",
    ...services.map((s) => `/services/${s.slug}`),
  ];
  const pages: MetadataRoute.Sitemap = paths.map((path) => ({
    url: `${site.url}${path}`,
    ...(path === "/blog" && newestPost ? { lastModified: newestPost } : {}),
    changeFrequency: path === "/blog" ? "weekly" : "monthly",
    priority: path === "" ? 1 : path === "/blog" ? 0.8 : 0.7,
    ...(path === "/blog"
      ? { alternates: { languages: blogSitemapAlternates() } }
      : {}),
  }));
  const articles: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${site.url}/blog/${post.slug}`,
    lastModified: post.updatedAt,
    changeFrequency: "monthly",
    priority: 0.6,
    alternates: { languages: blogSitemapAlternates(post.slug) },
  }));
  return [...pages, ...articles];
}

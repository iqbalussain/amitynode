import type { MetadataRoute } from "next";
import { getPostSlugs } from "../lib/posts";
import { services, site } from "../lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = [
    "",
    "/about",
    "/faq",
    "/resources",
    "/blog",
    "/quote",
    "/privacy",
    "/terms",
    ...services.map((s) => `/services/${s.slug}`),
  ];
  const pages: MetadataRoute.Sitemap = paths.map((path) => ({
    url: `${site.url}${path}`,
    changeFrequency: path === "/blog" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
  const posts = await getPostSlugs();
  const articles: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${site.url}/blog/${post.slug}`,
    lastModified: post.updatedAt,
    changeFrequency: "monthly",
    priority: 0.6,
  }));
  return [...pages, ...articles];
}

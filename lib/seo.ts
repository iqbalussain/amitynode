import type { PostSummary } from "./posts";
import { getService, services, site, type Service } from "./site";

/** Blog languages served from one URL with ?lang= (see lib/blog-i18n.ts).
 *  English is the canonical, query-free URL; the others are self-canonical
 *  ?lang= variants, which is what makes the hreflang set valid. */
export const BLOG_HREFLANGS = ["en", "ta", "ml", "ar"] as const;
export type BlogHreflang = (typeof BLOG_HREFLANGS)[number];

export const OG_LOCALES: Record<BlogHreflang, string> = {
  en: "en_OM",
  ta: "ta_IN",
  ml: "ml_IN",
  ar: "ar_OM",
};

export function blogPath(slug?: string, lang?: BlogHreflang): string {
  const base = slug ? `/blog/${slug}` : "/blog";
  return lang && lang !== "en" ? `${base}?lang=${lang}` : base;
}

/** hreflang alternates for a blog index/post path (Next `alternates.languages`). */
export function blogLanguageAlternates(slug?: string): Record<string, string> {
  return {
    en: blogPath(slug, "en"),
    ta: blogPath(slug, "ta"),
    ml: blogPath(slug, "ml"),
    ar: blogPath(slug, "ar"),
    "x-default": blogPath(slug, "en"),
  };
}

/** Sitemap `alternates.languages` needs absolute URLs. */
export function blogSitemapAlternates(slug?: string): Record<string, string> {
  return Object.fromEntries(
    Object.entries(blogLanguageAlternates(slug)).map(([lang, path]) => [
      lang,
      `${site.url}${path}`,
    ]),
  );
}

/** Trim a meta description to a search-friendly length on a word boundary. */
export function metaDescription(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).replace(/[,;:.\s]+$/, "")}…`;
}

/** Sanity seoTitles already end in "| Amity Node"; the layout title template
 *  would append it again, so those titles must be marked absolute. */
export function pageTitle(title: string): string | { absolute: string } {
  return /\|\s*Amity Node\s*$/i.test(title.trim()) ? { absolute: title.trim() } : title;
}

/** JSON-LD safe to inline in a <script> tag. */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export const publisherSchema = {
  "@type": "Organization",
  "@id": `${site.url}/#organization`,
  name: site.name,
  url: site.url,
  logo: {
    "@type": "ImageObject",
    url: `${site.url}/logo-full.png`,
    width: 491,
    height: 512,
  },
} as const;

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${site.url}${item.path}`,
    })),
  };
}

/** Keyword hints mapping post topics to service pages, used when the post's
 *  Sanity category slug does not already match a service slug. */
const SERVICE_KEYWORDS: [RegExp, string[]][] = [
  [/\b(cctv|camera|surveillance)\b/i, ["networks-cctv", "maintenance"]],
  [/\b(wi-?fi|network|router|lan|access point|dead zone)\b/i, ["networks-cctv", "repairs-support"]],
  [/\b(website|web ?site|seo|google|instagram|whatsapp)\b/i, ["websites", "hosting"]],
  [/\b(android|mobile app)\b/i, ["android-apps", "web-apps"]],
  [/\b(web app|portal|dashboard)\b/i, ["web-apps", "business-software"]],
  [/\b(hosting|domain|ssl|email)\b/i, ["hosting", "maintenance"]],
  [/\b(vps|cloud|server)\b/i, ["vps-cloud", "maintenance"]],
  [/\b(accounting|inventory|invoic|erp|pos)\b/i, ["business-software", "automation"]],
  [/\b(automat|workflow)\b/i, ["automation", "business-software"]],
  [/\b(repair|laptop|computer|virus|malware)\b/i, ["repairs-support", "maintenance"]],
  [/\b(maintenance|backup|update|security)\b/i, ["maintenance", "repairs-support"]],
];

/** Services a post should link to: exact category-slug match first, then
 *  keyword matches from title/tags/categories. Max 3, never invented. */
export function relatedServicesForPost(
  post: Pick<PostSummary, "title" | "slug" | "categories" | "tags">,
  limit = 3,
): Service[] {
  const slugs: string[] = [];
  const add = (slug: string) => {
    if (getService(slug) && !slugs.includes(slug)) slugs.push(slug);
  };
  for (const category of post.categories) add(category.slug);
  const haystack = [
    post.title,
    post.slug.replace(/-/g, " "),
    ...(post.tags ?? []),
    ...post.categories.map((c) => c.title),
  ].join(" ");
  for (const [pattern, serviceSlugs] of SERVICE_KEYWORDS) {
    if (pattern.test(haystack)) serviceSlugs.forEach(add);
  }
  return slugs.slice(0, limit).map((slug) => getService(slug)!);
}

/** Published posts relevant to a service page (the reverse internal link). */
export function relatedPostsForService(posts: PostSummary[], serviceSlug: string, limit = 3) {
  return posts
    .filter((post) => relatedServicesForPost(post, services.length).some((s) => s.slug === serviceSlug))
    .slice(0, limit);
}

import type { PortableTextBlock } from "@portabletext/types";
import { sanityClient } from "./sanity";

export type PostSection = "blog" | "news" | "update";

export type PostCategory = { title: string; slug: string };

export type PostSummary = {
  _id: string;
  title: string;
  slug: string;
  section: PostSection;
  excerpt: string;
  author: string;
  authorImage: { url: string; alt: string } | null;
  categories: PostCategory[];
  publishedAt: string;
  updatedAt: string | null;
  tags: string[] | null;
  featured: boolean;
  readingMinutes: number;
  coverImage: { url: string; alt: string } | null;
};

export type Post = PostSummary & {
  body: PortableTextBlock[];
  seoTitle: string | null;
  seoDescription: string | null;
};

type RawSummary = Omit<PostSummary, "readingMinutes"> & { wordCount?: number };

const PUBLISHED = `_type == "post" && defined(slug.current) && defined(publishedAt) && publishedAt <= now()`;

const POST_FIELDS = /* groq */ `{
  _id,
  title,
  "slug": slug.current,
  "section": coalesce(section, "blog"),
  excerpt,
  "author": coalesce(author->name, author, "Amity Node"),
  "authorImage": select(
    defined(author->image.asset) => {
      "url": author->image.asset->url + "?w=96&h=96&fit=crop&auto=format",
      "alt": coalesce(author->image.alt, author->name, "")
    },
    null
  ),
  "categories": coalesce(categories[]->{title, "slug": slug.current}, []),
  publishedAt,
  "updatedAt": _updatedAt,
  tags,
  "featured": coalesce(featured, false),
  "wordCount": length(string::split(coalesce(pt::text(body), ""), " ")),
  "coverImage": select(
    defined(mainImage.asset) => {
      "url": mainImage.asset->url + "?w=1200&auto=format",
      "alt": coalesce(mainImage.alt, title, "")
    },
    defined(coverImage.asset) => {
      "url": coverImage.asset->url + "?w=1200&auto=format",
      "alt": coalesce(coverImage.alt, title, "")
    },
    null
  )
}`;

function withReadingTime(post: RawSummary): PostSummary {
  const words = post.wordCount ?? 0;
  const { wordCount: _ignored, ...rest } = post;
  return { ...rest, readingMinutes: Math.max(1, Math.round(words / 200)) };
}

async function fetchSafe<T>(query: string, params: Record<string, unknown> = {}): Promise<T | null> {
  try {
    return await sanityClient.fetch<T>(query, params);
  } catch {
    return null;
  }
}

export async function getPosts(section?: PostSection): Promise<PostSummary[]> {
  const query = section
    ? `*[${PUBLISHED} && section == $section] | order(featured desc, publishedAt desc) ${POST_FIELDS}`
    : `*[${PUBLISHED}] | order(featured desc, publishedAt desc) ${POST_FIELDS}`;
  const posts = await fetchSafe<RawSummary[]>(query, section ? { section } : {});
  return (posts ?? []).map(withReadingTime);
}

export async function getFeaturedPost(): Promise<PostSummary | null> {
  const post = await fetchSafe<RawSummary | null>(
    `*[${PUBLISHED} && featured == true] | order(publishedAt desc)[0] ${POST_FIELDS}`,
  );
  return post ? withReadingTime(post) : null;
}

export async function getCategories(): Promise<PostCategory[]> {
  const categories = await fetchSafe<PostCategory[]>(
    `*[_type == "category" && defined(slug.current)] | order(title asc){title, "slug": slug.current}`,
  );
  return categories ?? [];
}

export async function searchPosts(term: string): Promise<PostSummary[]> {
  const query = `*[${PUBLISHED} && (title match $term || excerpt match $term || pt::text(body) match $term)] | order(publishedAt desc) ${POST_FIELDS}`;
  const posts = await fetchSafe<RawSummary[]>(query, { term: `${term}*` });
  return (posts ?? []).map(withReadingTime);
}

const POST_QUERY = /* groq */ `*[${PUBLISHED} && slug.current == $slug][0]{
  ...,
  "slug": slug.current,
  "section": coalesce(section, "blog"),
  "author": coalesce(author->name, author, "Amity Node"),
  "authorImage": select(
    defined(author->image.asset) => {
      "url": author->image.asset->url + "?w=96&h=96&fit=crop&auto=format",
      "alt": coalesce(author->image.alt, author->name, "")
    },
    null
  ),
  "categories": coalesce(categories[]->{title, "slug": slug.current}, []),
  "updatedAt": _updatedAt,
  "featured": coalesce(featured, false),
  "wordCount": length(string::split(coalesce(pt::text(body), ""), " ")),
  "coverImage": select(
    defined(mainImage.asset) => {
      "url": mainImage.asset->url + "?w=1600&auto=format",
      "alt": coalesce(mainImage.alt, title, "")
    },
    defined(coverImage.asset) => {
      "url": coverImage.asset->url + "?w=1600&auto=format",
      "alt": coalesce(coverImage.alt, title, "")
    },
    null
  ),
  body[]{
    ...,
    _type == "image" => {
      "assetUrl": asset->url + "?w=1400&auto=format"
    }
  }
}`;

export async function getPost(slug: string): Promise<Post | null> {
  const post = await fetchSafe<RawSummary & Omit<Post, keyof PostSummary>>(POST_QUERY, { slug });
  if (!post) return null;
  return { ...withReadingTime(post), body: post.body ?? [], seoTitle: post.seoTitle ?? null, seoDescription: post.seoDescription ?? null };
}

export async function getRelatedPosts(post: PostSummary, limit = 3): Promise<PostSummary[]> {
  const categorySlugs = post.categories.map((c) => c.slug);
  const query = `*[${PUBLISHED} && _id != $id && (count(categories[@->slug.current in $categorySlugs]) > 0 || section == $section)] | order(publishedAt desc)[0...$limit] ${POST_FIELDS}`;
  const posts = await fetchSafe<RawSummary[]>(query, {
    id: post._id,
    categorySlugs,
    section: post.section,
    limit,
  });
  return (posts ?? []).map(withReadingTime);
}

export async function getAdjacentPosts(
  post: PostSummary,
): Promise<{ previous: PostSummary | null; next: PostSummary | null }> {
  const [previous, next] = await Promise.all([
    fetchSafe<RawSummary | null>(
      `*[${PUBLISHED} && publishedAt < $publishedAt] | order(publishedAt desc)[0] ${POST_FIELDS}`,
      { publishedAt: post.publishedAt },
    ),
    fetchSafe<RawSummary | null>(
      `*[${PUBLISHED} && publishedAt > $publishedAt] | order(publishedAt asc)[0] ${POST_FIELDS}`,
      { publishedAt: post.publishedAt },
    ),
  ]);
  return {
    previous: previous ? withReadingTime(previous) : null,
    next: next ? withReadingTime(next) : null,
  };
}

export async function getPostSlugs(): Promise<{ slug: string; updatedAt: string }[]> {
  const slugs = await fetchSafe<{ slug: string; updatedAt: string }[]>(
    `*[${PUBLISHED}]{ "slug": slug.current, "updatedAt": _updatedAt }`,
  );
  return slugs ?? [];
}

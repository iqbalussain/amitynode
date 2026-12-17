import type { PortableTextBlock } from "@portabletext/types";
import { sanityClient } from "./sanity";

export type PostSection = "blog" | "news" | "update";

export type PostSummary = {
  _id: string;
  title: string;
  slug: string;
  section: PostSection;
  excerpt: string;
  author: string;
  publishedAt: string;
  tags: string[] | null;
  featured: boolean;
  coverImage: {
    url: string;
    alt: string;
  } | null;
};

export type Post = PostSummary & {
  body: PortableTextBlock[];
  seoTitle: string | null;
  seoDescription: string | null;
};

const POST_FIELDS = /* groq */ `{
  _id,
  title,
  "slug": slug.current,
  section,
  excerpt,
  author,
  publishedAt,
  tags,
  "featured": coalesce(featured, false),
  "coverImage": select(
    defined(coverImage.asset) => {
      "url": coverImage.asset->url,
      "alt": coverImage.alt
    },
    null
  )
}`;

const POSTS_QUERY = /* groq */ `*[
  _type == "post" &&
  defined(slug.current) &&
  defined(publishedAt)
] | order(featured desc, publishedAt desc) ${POST_FIELDS}`;

const POSTS_BY_SECTION_QUERY = /* groq */ `*[
  _type == "post" &&
  section == $section &&
  defined(slug.current) &&
  defined(publishedAt)
] | order(featured desc, publishedAt desc) ${POST_FIELDS}`;

const POST_QUERY = /* groq */ `*[
  _type == "post" &&
  slug.current == $slug &&
  defined(publishedAt)
][0]{
  ...,
  "slug": slug.current,
  "coverImage": select(
    defined(coverImage.asset) => {
      "url": coverImage.asset->url,
      "alt": coverImage.alt
    },
    null
  ),
  body[]{
    ...,
    _type == "image" => {
      "assetUrl": asset->url
    }
  }
}`;

export async function getPosts(section?: PostSection): Promise<PostSummary[]> {
  if (section) {
    return sanityClient.fetch<PostSummary[]>(POSTS_BY_SECTION_QUERY, { section });
  }

  return sanityClient.fetch<PostSummary[]>(POSTS_QUERY);
}

export async function getPost(slug: string): Promise<Post | null> {
  return sanityClient.fetch<Post | null>(POST_QUERY, { slug });
}

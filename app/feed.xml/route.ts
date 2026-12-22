import { getPosts } from "../../lib/posts";
import { site } from "../../lib/site";

// RSS 2.0 feed of published blog posts; refreshed with the blog ISR window.
export const revalidate = 3600;

const escapeXml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

export async function GET() {
  const posts = (await getPosts()).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const lastBuild = posts[0]?.updatedAt ?? posts[0]?.publishedAt ?? new Date().toISOString();

  const items = posts
    .map((post) => {
      const url = `${site.url}/blog/${post.slug}`;
      const categories = post.categories
        .map((c) => `      <category>${escapeXml(c.title)}</category>`)
        .join("\n");
      const mime = post.coverImage?.url.includes(".png")
        ? "image/png"
        : post.coverImage?.url.includes(".webp")
          ? "image/webp"
          : "image/jpeg";
      const enclosure = post.coverImage
        ? `\n      <enclosure url="${escapeXml(post.coverImage.url)}" type="${mime}" />` +
          `\n      <media:content url="${escapeXml(post.coverImage.url)}" medium="image" />`
        : "";
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>
      <dc:creator>${escapeXml(post.author)}</dc:creator>
${categories ? `${categories}\n` : ""}      <description>${escapeXml(post.excerpt)}</description>${enclosure}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${site.name} Blog</title>
    <link>${site.url}/blog</link>
    <atom:link href="${site.url}/feed.xml" rel="self" type="application/rss+xml" />
    <description>Practical guides, company news and updates from Amity Node on websites, software, networks and IT support for businesses in Oman.</description>
    <language>en</language>
    <lastBuildDate>${new Date(lastBuild).toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}

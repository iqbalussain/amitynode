import { PortableText, type PortableTextComponents } from "@portabletext/react";
import type { PortableTextBlock } from "@portabletext/types";
import styles from "../app/blog/blog.module.css";

export type Heading = { id: string; text: string; level: 2 | 3 };

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "") || "section";
}

function blockText(block: PortableTextBlock): string {
  const children = (block as { children?: { text?: string }[] }).children ?? [];
  return children.map((child) => child.text ?? "").join("");
}

export function headingId(block: PortableTextBlock): string {
  const key = (block as { _key?: string })._key;
  return key ? `${slugify(blockText(block))}-${key}` : slugify(blockText(block));
}

export function extractHeadings(body: PortableTextBlock[] | undefined): Heading[] {
  if (!body) return [];
  return body
    .filter((block) => block.style === "h2" || block.style === "h3")
    .map((block) => ({
      id: headingId(block),
      text: blockText(block),
      level: block.style === "h3" ? (3 as const) : (2 as const),
    }))
    .filter((heading) => heading.text.length > 0);
}

/** Defensive image URL: expanded assetUrl first, then a raw asset url, then
 *  build the Sanity CDN URL from the asset reference (image-<id>-<WxH>-<ext>).
 *  Translated bodies copied between languages may carry any of these shapes. */
function imageSrc(image: {
  assetUrl?: string;
  asset?: { url?: string; _ref?: string };
}): string | null {
  if (typeof image.assetUrl === "string" && image.assetUrl) return image.assetUrl;
  if (typeof image.asset?.url === "string" && image.asset.url) return image.asset.url;
  const ref = image.asset?._ref;
  const match = typeof ref === "string" && ref.match(/^image-([A-Za-z0-9]+)-(\d+x\d+)-([A-Za-z0-9]+)$/);
  if (match) {
    return `https://cdn.sanity.io/images/fnw958vd/production/${match[1]}-${match[2]}.${match[3]}?w=1400&auto=format`;
  }
  return null;
}

const components: PortableTextComponents = {
  block: {
    // A stray h1 in Sanity must not compete with the article title h1.
    h1: ({ children, value }) => <h2 id={headingId(value as PortableTextBlock)}>{children}</h2>,
    h2: ({ children, value }) => <h2 id={headingId(value as PortableTextBlock)}>{children}</h2>,
    h3: ({ children, value }) => <h3 id={headingId(value as PortableTextBlock)}>{children}</h3>,
    h4: ({ children }) => <h4>{children}</h4>,
    blockquote: ({ children }) => <blockquote>{children}</blockquote>,
    normal: ({ children }) => <p>{children}</p>,
  },
  list: {
    bullet: ({ children }) => <ul>{children}</ul>,
    number: ({ children }) => <ol>{children}</ol>,
  },
  marks: {
    link: ({ children, value }) => {
      const href = typeof value?.href === "string" ? value.href : undefined;
      if (!href) return <>{children}</>;
      const external = /^https?:\/\//.test(href) && !href.startsWith("https://amitynode.com");
      const newTab = external || value?.openInNewTab === true;
      return (
        <a href={href} rel={newTab ? "noreferrer noopener" : undefined} target={newTab ? "_blank" : undefined}>
          {children}
        </a>
      );
    },
    code: ({ children }) => <code className={styles.inlineCode}>{children}</code>,
  },
  types: {
    image: ({ value }) => {
      const image = value as {
        assetUrl?: string;
        alt?: string;
        caption?: string;
        asset?: { url?: string; _ref?: string };
      };
      const src = imageSrc(image);
      if (!src) return null;
      return (
        <figure>
          <img src={src} alt={image.alt?.trim() || image.caption?.trim() || ""} loading="lazy" />
          {image.caption && <figcaption>{image.caption}</figcaption>}
        </figure>
      );
    },
    codeBlock: ({ value }) => {
      const code = value as { code?: string; language?: string; filename?: string };
      if (!code.code) return null;
      return (
        <figure className={styles.codeBlock}>
          {(code.filename || code.language) && (
            <figcaption>{code.filename || code.language}</figcaption>
          )}
          <pre>
            <code>{code.code}</code>
          </pre>
        </figure>
      );
    },
    callout: ({ value }) => {
      const callout = value as { tone?: string; title?: string; text?: string };
      if (!callout.text) return null;
      const toneClass =
        callout.tone === "warning"
          ? styles.calloutWarning
          : callout.tone === "note"
            ? styles.calloutNote
            : styles.calloutTip;
      return (
        <aside className={`${styles.callout} ${toneClass}`}>
          {callout.title && <strong>{callout.title}</strong>}
          <p>{callout.text}</p>
        </aside>
      );
    },
  },
};

export default function BlogPortableText({ value }: { value: PortableTextBlock[] }) {
  return <PortableText value={value} components={components} />;
}

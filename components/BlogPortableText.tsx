import { PortableText, type PortableTextComponents } from "@portabletext/react";
import type { PortableTextBlock } from "@portabletext/types";
import styles from "../app/blog/blog.module.css";

export type Heading = { id: string; text: string; level: 2 | 3 };

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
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

const components: PortableTextComponents = {
  block: {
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
      const external = href.startsWith("http");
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
      const image = value as { assetUrl?: string; alt?: string; caption?: string };
      if (!image.assetUrl) return null;
      return (
        <figure>
          <img src={image.assetUrl} alt={image.alt ?? ""} loading="lazy" />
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

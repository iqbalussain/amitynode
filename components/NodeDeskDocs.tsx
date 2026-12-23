"use client";
import { useMemo, useState } from "react";
import styles from "../app/nodedesk/nodedesk.module.css";
import { DOCS } from "../lib/nodedesk-docs";

export default function NodeDeskDocs() {
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const chapters = useMemo(() => DOCS.map((c) => ({
    ...c,
    sections: c.sections.filter((s) => !query || JSON.stringify(s).toLowerCase().includes(query) || c.title.toLowerCase().includes(query)),
  })).filter((c) => c.sections.length), [query]);

  return (
    <div className={styles.docsLayout}>
      <aside className={styles.sidebar} aria-label="Documentation index">
        <input className={styles.search} type="search" placeholder="Search documentation…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search documentation" />
        {chapters.map((c) => (
          <div key={c.id}>
            <div className={styles.sideChapter}><a href={`#${c.id}`} style={{ padding: 0, color: "var(--ink)", fontWeight: 850 }}>{c.title}</a></div>
            {c.sections.map((s) => <a key={s.id} href={`#${s.id}`}>{s.title}</a>)}
          </div>
        ))}
        {!chapters.length && <p>No matching topics. Try “VAT”, “backup” or “balance sheet”.</p>}
      </aside>
      <div>
        {chapters.map((c) => (
          <section className={styles.docChapter} id={c.id} key={c.id}>
            <h2 className={styles.h2}>{c.title}</h2>
            {c.sections.map((s) => (
              <article className={styles.docSection} id={s.id} key={s.id}>
                <h3>{s.title}</h3>
                {s.intro && <p style={{ color: "var(--muted)", lineHeight: 1.65 }}>{s.intro}</p>}
                {s.steps && <ol>{s.steps.map((x, i) => <li key={i}>{x}</li>)}</ol>}
                {s.bullets && <ul>{s.bullets.map((x, i) => <li key={i}>{x}</li>)}</ul>}
                {s.tip && <div className={styles.callout}>💡 <strong>Tip:</strong> {s.tip}</div>}
                {s.warn && <div className={`${styles.callout} ${styles.warn}`}>⚠️ <strong>Careful:</strong> {s.warn}</div>}
                {s.image && <figure className={styles.docShot}><img src={s.image} alt={s.imageAlt ?? s.title} loading="lazy" /><figcaption>{s.imageAlt}</figcaption></figure>}
              </article>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}

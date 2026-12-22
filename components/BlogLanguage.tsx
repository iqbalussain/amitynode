"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  BLOG_LANGS,
  BLOG_LANG_STORAGE_KEY,
  blogLabels,
  isBlogLang,
  resolveBlogLang,
  type BlogLabels,
  type BlogLang,
} from "../lib/blog-i18n";
import styles from "../app/blog/blog.module.css";

type BlogLanguageContextValue = {
  lang: BlogLang;
  labels: BlogLabels;
  setLang: (lang: BlogLang) => void;
  /** Path with the current language attached, e.g. /blog/my-post?lang=ta */
  langHref: (path: string) => string;
};

const BlogLanguageContext = createContext<BlogLanguageContextValue>({
  lang: "en",
  labels: blogLabels.en,
  setLang: () => {},
  langHref: (path) => path,
});

export function useBlogLanguage() {
  return useContext(BlogLanguageContext);
}

function writeLangToUrl(lang: BlogLang) {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.get("lang") === lang) return;
    url.searchParams.set("lang", lang);
    window.history.replaceState(window.history.state, "", url.toString());
  } catch {
    /* URL update is best-effort */
  }
}

function saveLang(lang: BlogLang) {
  try {
    localStorage.setItem(BLOG_LANG_STORAGE_KEY, lang);
  } catch {
    /* private mode etc. */
  }
}

/**
 * Blog language state. Server/first render is English; on mount the language
 * resolves as ?lang= > saved choice > browser languages > Gulf timezone
 * (Arabic) > English, then the URL is updated so the link is shareable.
 */
export function BlogLanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<BlogLang>("en");
  const resolved = useRef(false);

  useEffect(() => {
    if (resolved.current) return;
    resolved.current = true;
    let queryLang: string | null = null;
    let savedLang: string | null = null;
    try {
      queryLang = new URLSearchParams(window.location.search).get("lang");
    } catch {}
    try {
      savedLang = localStorage.getItem(BLOG_LANG_STORAGE_KEY);
    } catch {}
    let timeZone: string | null = null;
    try {
      timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? null;
    } catch {}
    const initial = resolveBlogLang({
      queryLang,
      savedLang,
      browserLanguages: navigator.languages?.length ? navigator.languages : [navigator.language],
      timeZone,
    });
    setLangState(initial);
    // A shared ?lang= link counts as an explicit choice worth remembering.
    if (isBlogLang(queryLang)) saveLang(initial);
    writeLangToUrl(initial);
  }, []);

  const setLang = useCallback((next: BlogLang) => {
    setLangState(next);
    saveLang(next);
    writeLangToUrl(next);
  }, []);

  const value = useMemo<BlogLanguageContextValue>(
    () => ({
      lang,
      labels: blogLabels[lang],
      setLang,
      // English is the canonical query-free URL; only other languages carry ?lang=.
      langHref: (path: string) =>
        lang === "en" ? path : `${path}${path.includes("?") ? "&" : "?"}lang=${lang}`,
    }),
    [lang, setLang],
  );

  return (
    <BlogLanguageContext.Provider value={value}>
      <div dir={lang === "ar" ? "rtl" : "ltr"} lang={lang} className={styles.langScope}>
        {children}
      </div>
    </BlogLanguageContext.Provider>
  );
}

/** English / தமிழ் / മലയാളം / العربية pill selector. */
export function BlogLanguageSelector({ className }: { className?: string }) {
  const { lang, labels, setLang } = useBlogLanguage();
  return (
    <div
      className={`${styles.langSelector} ${className ?? ""}`}
      role="group"
      aria-label={labels.language}
    >
      <span className={styles.langGlobe} aria-hidden="true">
        ◎
      </span>
      {BLOG_LANGS.map((item) => (
        <button
          key={item.code}
          type="button"
          lang={item.code}
          aria-pressed={lang === item.code}
          className={`${styles.langBtn} ${lang === item.code ? styles.langBtnActive : ""}`}
          onClick={() => setLang(item.code)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

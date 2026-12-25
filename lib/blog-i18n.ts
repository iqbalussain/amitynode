import type { PortableTextBlock } from "@portabletext/types";
import type { Post, PostSection, PostSummary, PostTranslation } from "./posts";

/** Blog languages. English is the base content in Sanity; the others live in
 *  the post's translationTa / translationMl / translationAr object fields. */
export type BlogLang = "en" | "ta" | "ml" | "ar";

export const BLOG_LANGS: { code: BlogLang; label: string }[] = [
  { code: "en", label: "English" },
  { code: "ta", label: "தமிழ்" },
  { code: "ml", label: "മലയാളം" },
  { code: "ar", label: "العربية" },
];

export const BLOG_LANG_STORAGE_KEY = "amity-blog-lang";

export function isBlogLang(value: unknown): value is BlogLang {
  return value === "en" || value === "ta" || value === "ml" || value === "ar";
}

/** Gulf timezones used as a location hint for Arabic when the browser gives
 *  no usable language match. */
const GULF_TIMEZONES = new Set(["Asia/Muscat", "Asia/Dubai"]);

/**
 * First-visit language resolution, in priority order:
 * 1. ?lang= in the URL (shareable links)
 * 2. saved choice in localStorage
 * 3. browser languages (navigator.languages), first ta/ml/ar/en match
 * 4. location hint: Gulf timezone -> Arabic
 * 5. English
 */
export function resolveBlogLang(input: {
  queryLang?: string | null;
  savedLang?: string | null;
  browserLanguages?: readonly string[];
  timeZone?: string | null;
}): BlogLang {
  if (isBlogLang(input.queryLang)) return input.queryLang;
  if (isBlogLang(input.savedLang)) return input.savedLang;
  for (const tag of input.browserLanguages ?? []) {
    const primary = tag.toLowerCase().split("-")[0];
    if (isBlogLang(primary)) return primary;
  }
  if (input.timeZone && GULF_TIMEZONES.has(input.timeZone)) return "ar";
  return "en";
}

export function translationFor(
  post: Pick<PostSummary, "translationTa" | "translationMl" | "translationAr">,
  lang: BlogLang,
): PostTranslation | null {
  switch (lang) {
    case "ta":
      return post.translationTa ?? null;
    case "ml":
      return post.translationMl ?? null;
    case "ar":
      return post.translationAr ?? null;
    default:
      return null;
  }
}

const clean = (value?: string | null) => {
  const text = value?.trim();
  return text ? text : null;
};

/** Title/excerpt in the chosen language, falling back to English per field. */
export function localizeSummary<T extends PostSummary>(post: T, lang: BlogLang) {
  const translation = translationFor(post, lang);
  return {
    title: clean(translation?.title) ?? post.title,
    excerpt: clean(translation?.excerpt) ?? post.excerpt,
    translated: Boolean(clean(translation?.title) || clean(translation?.excerpt)),
  };
}

function bodyWordCount(body: PortableTextBlock[] | null | undefined): number {
  if (!Array.isArray(body)) return 0;
  let words = 0;
  for (const block of body as { children?: { text?: string }[] }[]) {
    for (const child of block.children ?? []) {
      const text = child.text?.trim();
      if (text) words += text.split(/\s+/).length;
    }
  }
  return words;
}

/** Full article content in the chosen language; each field falls back to
 *  English independently so a partial translation still renders. */
export function localizePost(post: Post, lang: BlogLang) {
  const translation = translationFor(post, lang);
  const translatedBody =
    Array.isArray(translation?.body) && translation.body.length > 0 ? translation.body : null;
  const body = translatedBody ?? post.body ?? [];
  const words = bodyWordCount(body);
  return {
    ...localizeSummary(post, lang),
    body,
    readingMinutes: words > 0 ? Math.max(1, Math.round(words / 200)) : post.readingMinutes,
    bodyTranslated: Boolean(translatedBody),
  };
}

export function formatBlogDate(value: string, lang: BlogLang, style: "long" | "short" = "long") {
  // Western numerals for Arabic (the Gulf convention) via the latn numbering system.
  const locale = lang === "ar" ? "ar-u-nu-latn" : lang;
  try {
    return new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: style === "long" ? "long" : "short",
      year: "numeric",
    }).format(new Date(value));
  } catch {
    return new Intl.DateTimeFormat("en", {
      day: "numeric",
      month: style === "long" ? "long" : "short",
      year: "numeric",
    }).format(new Date(value));
  }
}

export type BlogLabels = {
  language: string;
  chooseLanguage: string;
  chooseLanguageSub: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSub: string;
  all: string;
  sections: Record<PostSection, string>;
  updates: string;
  allTopics: string;
  searchPlaceholder: string;
  searchArticles: string;
  filterBySection: string;
  filterByCategory: string;
  moreArticles: string;
  readArticle: string;
  minRead: (minutes: number) => string;
  articlesComingSoon: string;
  comingSoonText: string;
  comingSoonQuestion: string;
  chatWhatsApp: string;
  noMatch: string;
  clearFilters: string;
  backToBlog: string;
  onThisPage: string;
  mostPopular: string;
  tableOfContents: string;
  by: string;
  like: string;
  liked: string;
  likeArticle: string;
  unlikeArticle: string;
  thanksLove: string;
  share: string;
  shareArticle: string;
  copyLink: string;
  linkCopied: string;
  linkCopiedInstagram: string;
  opening: (name: string) => string;
  shared: string;
  more: string;
  close: string;
  previous: string;
  next: string;
  relatedArticles: string;
  relatedServices: string;
  relatedServicesSub: string;
  viewService: string;
  home: string;
  platformComparison: string;
  website: string;
  beforeAfterTitle: string;
  beforeAfterSub: string;
  before: string;
  after: string;
  beforeMsg: string;
  beforeNote: string;
  afterMsg: (category?: string) => string;
  afterNote: string;
  journeyTitle: string;
  journeySteps: [string, string][];
  journeyFoot: string;
  bannerTitle: string;
  bannerSub: string;
  whatsappHello: (title: string) => string;
};

export const blogLabels: Record<BlogLang, BlogLabels> = {
  en: {
    language: "Language",
    chooseLanguage: "Choose your language",
    chooseLanguageSub: "Tap your language to read this article",
    heroEyebrow: "Amity Node Journal",
    heroTitle: "Ideas that move business forward.",
    heroSub: "Practical thinking, company news, and product updates from our team.",
    all: "All",
    sections: { blog: "Blog", news: "News", update: "Update" },
    updates: "Updates",
    allTopics: "All topics",
    searchPlaceholder: "Search articles…",
    searchArticles: "Search articles",
    filterBySection: "Filter articles by section",
    filterByCategory: "Filter articles by category",
    moreArticles: "More articles",
    readArticle: "Read article",
    minRead: (m) => `${m} min read`,
    articlesComingSoon: "Articles coming soon",
    comingSoonText:
      "We are preparing practical guides on websites, software, networks and IT support for businesses in Oman. The first articles will appear here as soon as they are published.",
    comingSoonQuestion: "Have a question in the meantime? Ask us directly — we reply on WhatsApp.",
    chatWhatsApp: "Chat on WhatsApp",
    noMatch: "No articles match your search yet.",
    clearFilters: "Clear filters",
    backToBlog: "Back to blog",
    onThisPage: "On this page",
    mostPopular: "Most popular",
    tableOfContents: "Table of contents",
    by: "By",
    like: "Like",
    liked: "Liked",
    likeArticle: "Like this article",
    unlikeArticle: "Unlike this article",
    thanksLove: "Thanks for the love ❤",
    share: "Share",
    shareArticle: "Share this article",
    copyLink: "Copy link",
    linkCopied: "Link copied ✓ Paste it anywhere",
    linkCopiedInstagram: "Link copied ✓ Paste it in Instagram",
    opening: (name) => `Opening ${name}…`,
    shared: "Shared ✓",
    more: "More…",
    close: "Close",
    previous: "Previous",
    next: "Next",
    relatedArticles: "Related articles",
    relatedServices: "Related services",
    relatedServicesSub: "Need help with this? These Amity Node services cover it.",
    viewService: "View service",
    home: "Home",
    platformComparison: "Platform comparison",
    website: "Website",
    beforeAfterTitle: "Before vs after a clear page",
    beforeAfterSub: "Same customer, better first message",
    before: "Before",
    after: "After",
    beforeMsg: "Hi, what do you do?",
    beforeNote: "No detail — the conversation starts from zero.",
    afterMsg: (category) =>
      `Hi! I read your article${category ? ` about ${category}` : ""} — can you help my business?`,
    afterNote: "Specific from the first message — straight to a quote.",
    journeyTitle: "How a new customer finds you",
    journeySteps: [
      ["Search", "Finds you on Google"],
      ["Website", "Checks services & contact"],
      ["WhatsApp", "Sends a clear message"],
      ["You reply", "Quote & next step"],
    ],
    journeyFoot: "The website explains. WhatsApp closes.",
    bannerTitle: "Clear websites. Strong networks. Smart CCTV.",
    bannerSub: "Local in Oman · Plain answers · Practical results",
    whatsappHello: (title) => `Hello Amity Node, I read "${title}" and would like to talk.`,
  },
  ta: {
    language: "மொழி",
    chooseLanguage: "உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்",
    chooseLanguageSub: "இந்தக் கட்டுரையைப் படிக்க உங்கள் மொழியைத் தட்டவும்",
    heroEyebrow: "Amity Node இதழ்",
    heroTitle: "வணிகத்தை முன்னேற்றும் யோசனைகள்.",
    heroSub: "எங்கள் குழுவின் நடைமுறைச் சிந்தனைகள், நிறுவனச் செய்திகள் மற்றும் தயாரிப்பு மேம்படுத்தல்கள்.",
    all: "அனைத்தும்",
    sections: { blog: "வலைப்பதிவு", news: "செய்திகள்", update: "மேம்படுத்தல்" },
    updates: "மேம்படுத்தல்கள்",
    allTopics: "அனைத்துத் தலைப்புகளும்",
    searchPlaceholder: "கட்டுரைகளைத் தேடுங்கள்…",
    searchArticles: "கட்டுரைகளைத் தேடுங்கள்",
    filterBySection: "பிரிவின்படி கட்டுரைகளை வடிகட்டுங்கள்",
    filterByCategory: "வகையின்படி கட்டுரைகளை வடிகட்டுங்கள்",
    moreArticles: "மேலும் கட்டுரைகள்",
    readArticle: "கட்டுரையைப் படியுங்கள்",
    minRead: (m) => `${m} நிமிட வாசிப்பு`,
    articlesComingSoon: "கட்டுரைகள் விரைவில் வருகின்றன",
    comingSoonText:
      "ஓமானில் உள்ள வணிகங்களுக்காக இணையதளங்கள், மென்பொருள், நெட்வொர்க்குகள் மற்றும் IT ஆதரவு குறித்த நடைமுறை வழிகாட்டிகளைத் தயாரித்து வருகிறோம். முதல் கட்டுரைகள் வெளியிடப்பட்டவுடன் இங்கே தோன்றும்.",
    comingSoonQuestion: "அதற்குள் கேள்வி உள்ளதா? நேரடியாக எங்களிடம் கேளுங்கள் — WhatsApp-இல் பதிலளிப்போம்.",
    chatWhatsApp: "WhatsApp-இல் உரையாடுங்கள்",
    noMatch: "உங்கள் தேடலுக்குப் பொருந்தும் கட்டுரைகள் இன்னும் இல்லை.",
    clearFilters: "வடிகட்டிகளை நீக்குங்கள்",
    backToBlog: "வலைப்பதிவுக்குத் திரும்புங்கள்",
    onThisPage: "இந்தப் பக்கத்தில்",
    mostPopular: "மிகவும் பிரபலமானவை",
    tableOfContents: "உள்ளடக்க அட்டவணை",
    by: "எழுதியவர்",
    like: "பிடிக்கும்",
    liked: "பிடித்தது",
    likeArticle: "இந்தக் கட்டுரையை விரும்புங்கள்",
    unlikeArticle: "விருப்பத்தை நீக்குங்கள்",
    thanksLove: "அன்புக்கு நன்றி ❤",
    share: "பகிருங்கள்",
    shareArticle: "இந்தக் கட்டுரையைப் பகிருங்கள்",
    copyLink: "இணைப்பை நகலெடுங்கள்",
    linkCopied: "இணைப்பு நகலெடுக்கப்பட்டது ✓ எங்கும் ஒட்டுங்கள்",
    linkCopiedInstagram: "இணைப்பு நகலெடுக்கப்பட்டது ✓ Instagram-இல் ஒட்டுங்கள்",
    opening: (name) => `${name} திறக்கப்படுகிறது…`,
    shared: "பகிரப்பட்டது ✓",
    more: "மேலும்…",
    close: "மூடுங்கள்",
    previous: "முந்தையது",
    next: "அடுத்தது",
    relatedArticles: "தொடர்புடைய கட்டுரைகள்",
    relatedServices: "தொடர்புடைய சேவைகள்",
    relatedServicesSub: "இதற்கு உதவி வேண்டுமா? இந்த Amity Node சேவைகள் இதை உள்ளடக்கும்.",
    viewService: "சேவையைப் பாருங்கள்",
    home: "முகப்பு",
    platformComparison: "தள ஒப்பீடு",
    website: "இணையதளம்",
    beforeAfterTitle: "தெளிவான பக்கத்திற்கு முன் / பின்",
    beforeAfterSub: "அதே வாடிக்கையாளர், சிறந்த முதல் செய்தி",
    before: "முன்",
    after: "பின்",
    beforeMsg: "வணக்கம், நீங்கள் என்ன செய்கிறீர்கள்?",
    beforeNote: "விவரம் இல்லை — உரையாடல் பூஜ்ஜியத்திலிருந்து தொடங்குகிறது.",
    afterMsg: (category) =>
      `வணக்கம்! ${category ? `${category} பற்றிய ` : ""}உங்கள் கட்டுரையைப் படித்தேன் — என் வணிகத்திற்கு உதவ முடியுமா?`,
    afterNote: "முதல் செய்தியிலிருந்தே தெளிவாக — நேரடியாக விலைப்புள்ளிக்கு.",
    journeyTitle: "புதிய வாடிக்கையாளர் உங்களை எப்படிக் கண்டறிகிறார்",
    journeySteps: [
      ["தேடல்", "Google-இல் உங்களைக் கண்டறிகிறார்"],
      ["இணையதளம்", "சேவைகள் & தொடர்பைச் சரிபார்க்கிறார்"],
      ["WhatsApp", "தெளிவான செய்தியை அனுப்புகிறார்"],
      ["உங்கள் பதில்", "விலைப்புள்ளி & அடுத்த படி"],
    ],
    journeyFoot: "இணையதளம் விளக்குகிறது. WhatsApp முடிக்கிறது.",
    bannerTitle: "தெளிவான இணையதளங்கள். வலுவான நெட்வொர்க்குகள். ஸ்மார்ட் CCTV.",
    bannerSub: "ஓமானில் உள்ளூர் · எளிய பதில்கள் · நடைமுறை முடிவுகள்",
    whatsappHello: (title) => `வணக்கம் Amity Node, "${title}" படித்தேன், பேச விரும்புகிறேன்.`,
  },
  ml: {
    language: "ഭാഷ",
    chooseLanguage: "നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക",
    chooseLanguageSub: "ഈ ലേഖനം വായിക്കാൻ നിങ്ങളുടെ ഭാഷയിൽ തൊടുക",
    heroEyebrow: "Amity Node ജേണൽ",
    heroTitle: "ബിസിനസിനെ മുന്നോട്ട് നയിക്കുന്ന ആശയങ്ങൾ.",
    heroSub: "ഞങ്ങളുടെ ടീമിൽ നിന്നുള്ള പ്രായോഗിക ചിന്തകൾ, കമ്പനി വാർത്തകൾ, ഉൽപ്പന്ന അപ്‌ഡേറ്റുകൾ.",
    all: "എല്ലാം",
    sections: { blog: "ബ്ലോഗ്", news: "വാർത്തകൾ", update: "അപ്‌ഡേറ്റ്" },
    updates: "അപ്‌ഡേറ്റുകൾ",
    allTopics: "എല്ലാ വിഷയങ്ങളും",
    searchPlaceholder: "ലേഖനങ്ങൾ തിരയുക…",
    searchArticles: "ലേഖനങ്ങൾ തിരയുക",
    filterBySection: "വിഭാഗം അനുസരിച്ച് ലേഖനങ്ങൾ ഫിൽട്ടർ ചെയ്യുക",
    filterByCategory: "വർഗം അനുസരിച്ച് ലേഖനങ്ങൾ ഫിൽട്ടർ ചെയ്യുക",
    moreArticles: "കൂടുതൽ ലേഖനങ്ങൾ",
    readArticle: "ലേഖനം വായിക്കുക",
    minRead: (m) => `${m} മിനിറ്റ് വായന`,
    articlesComingSoon: "ലേഖനങ്ങൾ ഉടൻ വരുന്നു",
    comingSoonText:
      "ഒമാനിലെ ബിസിനസുകൾക്കായി വെബ്‌സൈറ്റുകൾ, സോഫ്റ്റ്‌വെയർ, നെറ്റ്‌വർക്കുകൾ, IT പിന്തുണ എന്നിവയെക്കുറിച്ചുള്ള പ്രായോഗിക ഗൈഡുകൾ ഞങ്ങൾ തയ്യാറാക്കുന്നു. ആദ്യ ലേഖനങ്ങൾ പ്രസിദ്ധീകരിച്ചാലുടൻ ഇവിടെ കാണാം.",
    comingSoonQuestion: "അതിനിടയിൽ ചോദ്യമുണ്ടോ? നേരിട്ട് ഞങ്ങളോട് ചോദിക്കൂ — WhatsApp-ൽ മറുപടി നൽകും.",
    chatWhatsApp: "WhatsApp-ൽ ചാറ്റ് ചെയ്യുക",
    noMatch: "നിങ്ങളുടെ തിരയലിന് ചേരുന്ന ലേഖനങ്ങൾ ഇതുവരെ ഇല്ല.",
    clearFilters: "ഫിൽട്ടറുകൾ മായ്‌ക്കുക",
    backToBlog: "ബ്ലോഗിലേക്ക് മടങ്ങുക",
    onThisPage: "ഈ പേജിൽ",
    mostPopular: "ഏറ്റവും ജനപ്രിയം",
    tableOfContents: "ഉള്ളടക്ക പട്ടിക",
    by: "എഴുതിയത്",
    like: "ഇഷ്ടം",
    liked: "ഇഷ്ടപ്പെട്ടു",
    likeArticle: "ഈ ലേഖനം ഇഷ്ടപ്പെടുക",
    unlikeArticle: "ഇഷ്ടം നീക്കുക",
    thanksLove: "സ്നേഹത്തിന് നന്ദി ❤",
    share: "പങ്കിടുക",
    shareArticle: "ഈ ലേഖനം പങ്കിടുക",
    copyLink: "ലിങ്ക് പകർത്തുക",
    linkCopied: "ലിങ്ക് പകർത്തി ✓ എവിടെയും ഒട്ടിക്കാം",
    linkCopiedInstagram: "ലിങ്ക് പകർത്തി ✓ Instagram-ൽ ഒട്ടിക്കാം",
    opening: (name) => `${name} തുറക്കുന്നു…`,
    shared: "പങ്കിട്ടു ✓",
    more: "കൂടുതൽ…",
    close: "അടയ്ക്കുക",
    previous: "മുമ്പത്തേത്",
    next: "അടുത്തത്",
    relatedArticles: "അനുബന്ധ ലേഖനങ്ങൾ",
    relatedServices: "അനുബന്ധ സേവനങ്ങൾ",
    relatedServicesSub: "ഇതിന് സഹായം വേണോ? ഈ Amity Node സേവനങ്ങൾ ഇത് ഉൾക്കൊള്ളുന്നു.",
    viewService: "സേവനം കാണുക",
    home: "ഹോം",
    platformComparison: "പ്ലാറ്റ്‌ഫോം താരതമ്യം",
    website: "വെബ്‌സൈറ്റ്",
    beforeAfterTitle: "വ്യക്തമായ പേജിന് മുമ്പും ശേഷവും",
    beforeAfterSub: "അതേ ഉപഭോക്താവ്, മികച്ച ആദ്യ സന്ദേശം",
    before: "മുമ്പ്",
    after: "ശേഷം",
    beforeMsg: "ഹായ്, നിങ്ങൾ എന്താണ് ചെയ്യുന്നത്?",
    beforeNote: "വിവരമില്ല — സംഭാഷണം പൂജ്യത്തിൽ നിന്ന് തുടങ്ങുന്നു.",
    afterMsg: (category) =>
      `ഹായ്! ${category ? `${category} കുറിച്ചുള്ള ` : ""}നിങ്ങളുടെ ലേഖനം വായിച്ചു — എന്റെ ബിസിനസിനെ സഹായിക്കാമോ?`,
    afterNote: "ആദ്യ സന്ദേശം മുതൽ വ്യക്തം — നേരെ ക്വോട്ടിലേക്ക്.",
    journeyTitle: "ഒരു പുതിയ ഉപഭോക്താവ് നിങ്ങളെ എങ്ങനെ കണ്ടെത്തുന്നു",
    journeySteps: [
      ["തിരയൽ", "Google-ൽ നിങ്ങളെ കണ്ടെത്തുന്നു"],
      ["വെബ്‌സൈറ്റ്", "സേവനങ്ങളും ബന്ധപ്പെടാനുള്ള വഴിയും പരിശോധിക്കുന്നു"],
      ["WhatsApp", "വ്യക്തമായ സന്ദേശം അയയ്ക്കുന്നു"],
      ["നിങ്ങളുടെ മറുപടി", "ക്വോട്ടും അടുത്ത ഘട്ടവും"],
    ],
    journeyFoot: "വെബ്‌സൈറ്റ് വിശദീകരിക്കുന്നു. WhatsApp പൂർത്തിയാക്കുന്നു.",
    bannerTitle: "വ്യക്തമായ വെബ്‌സൈറ്റുകൾ. ശക്തമായ നെറ്റ്‌വർക്കുകൾ. സ്മാർട്ട് CCTV.",
    bannerSub: "ഒമാനിൽ പ്രാദേശികം · ലളിതമായ ഉത്തരങ്ങൾ · പ്രായോഗിക ഫലങ്ങൾ",
    whatsappHello: (title) => `ഹലോ Amity Node, "${title}" വായിച്ചു, സംസാരിക്കാൻ ആഗ്രഹിക്കുന്നു.`,
  },
  ar: {
    language: "اللغة",
    chooseLanguage: "اختر لغتك",
    chooseLanguageSub: "اضغط لغتك لقراءة هذا المقال",
    heroEyebrow: "مجلة Amity Node",
    heroTitle: "أفكار تدفع عملك إلى الأمام.",
    heroSub: "أفكار عملية وأخبار الشركة وتحديثات المنتجات من فريقنا.",
    all: "الكل",
    sections: { blog: "المدونة", news: "الأخبار", update: "تحديث" },
    updates: "التحديثات",
    allTopics: "كل المواضيع",
    searchPlaceholder: "ابحث في المقالات…",
    searchArticles: "ابحث في المقالات",
    filterBySection: "تصفية المقالات حسب القسم",
    filterByCategory: "تصفية المقالات حسب الفئة",
    moreArticles: "مزيد من المقالات",
    readArticle: "اقرأ المقال",
    minRead: (m) => `قراءة ${m} دقائق`,
    articlesComingSoon: "مقالات قادمة قريباً",
    comingSoonText:
      "نُعدّ أدلة عملية حول المواقع والبرمجيات والشبكات ودعم تقنية المعلومات للشركات في عُمان. ستظهر المقالات الأولى هنا فور نشرها.",
    comingSoonQuestion: "لديك سؤال في هذه الأثناء؟ اسألنا مباشرة — نرد على واتساب.",
    chatWhatsApp: "تحدث عبر واتساب",
    noMatch: "لا توجد مقالات مطابقة لبحثك بعد.",
    clearFilters: "مسح عوامل التصفية",
    backToBlog: "العودة إلى المدونة",
    onThisPage: "في هذه الصفحة",
    mostPopular: "الأكثر قراءة",
    tableOfContents: "جدول المحتويات",
    by: "بقلم",
    like: "إعجاب",
    liked: "أعجبني",
    likeArticle: "الإعجاب بهذا المقال",
    unlikeArticle: "إلغاء الإعجاب",
    thanksLove: "شكراً على المحبة ❤",
    share: "مشاركة",
    shareArticle: "شارك هذا المقال",
    copyLink: "نسخ الرابط",
    linkCopied: "تم نسخ الرابط ✓ الصقه في أي مكان",
    linkCopiedInstagram: "تم نسخ الرابط ✓ الصقه في إنستغرام",
    opening: (name) => `جارٍ فتح ${name}…`,
    shared: "تمت المشاركة ✓",
    more: "المزيد…",
    close: "إغلاق",
    previous: "السابق",
    next: "التالي",
    relatedArticles: "مقالات ذات صلة",
    relatedServices: "خدمات ذات صلة",
    relatedServicesSub: "تحتاج مساعدة في هذا؟ هذه الخدمات من Amity Node تغطيه.",
    viewService: "عرض الخدمة",
    home: "الرئيسية",
    platformComparison: "مقارنة المنصات",
    website: "الموقع الإلكتروني",
    beforeAfterTitle: "قبل وبعد صفحة واضحة",
    beforeAfterSub: "نفس العميل، رسالة أولى أفضل",
    before: "قبل",
    after: "بعد",
    beforeMsg: "مرحباً، ماذا تقدمون؟",
    beforeNote: "بدون تفاصيل — تبدأ المحادثة من الصفر.",
    afterMsg: (category) =>
      `مرحباً! قرأت مقالكم${category ? ` عن ${category}` : ""} — هل يمكنكم مساعدة عملي؟`,
    afterNote: "واضحة من أول رسالة — مباشرة إلى عرض السعر.",
    journeyTitle: "كيف يجدك عميل جديد",
    journeySteps: [
      ["البحث", "يجدك على Google"],
      ["الموقع", "يتحقق من الخدمات ووسائل التواصل"],
      ["واتساب", "يرسل رسالة واضحة"],
      ["ردّك", "عرض السعر والخطوة التالية"],
    ],
    journeyFoot: "الموقع يشرح. وواتساب يُتمّ الصفقة.",
    bannerTitle: "مواقع واضحة. شبكات قوية. كاميرات ذكية.",
    bannerSub: "محليون في عُمان · إجابات بسيطة · نتائج عملية",
    whatsappHello: (title) => `مرحباً Amity Node، قرأت "${title}" وأود التحدث معكم.`,
  },
};

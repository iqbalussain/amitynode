/**
 * Amity Guide flow data — a local, rule-based guided assistant.
 *
 * No paid API and no keys: the conversation is driven entirely by the
 * data in this file. The engine in components/AmityGuide.tsx only reads
 * this structure, so a future AI provider could replace the engine
 * (server-side, with its own cost/privacy review) without changing the
 * panel UI. Until then the guide is transparently scripted.
 *
 * Copy rules: never invent prices, clients, reviews, statistics or
 * delivery promises. Unpriced quotes are "price to be confirmed".
 */

export type GuideQuestion = {
  id: string;
  prompt: string;
  options: string[];
  /** Also accept a typed answer for this question. */
  allowText?: boolean;
};

export type GuidePath = {
  slug: string;
  /** Short intro shown when the path starts; explains similar services. */
  intro: string;
  questions: GuideQuestion[];
};

export const guidePaths: GuidePath[] = [
  {
    slug: "websites",
    intro:
      "A website is best for presenting your business and turning visitors into enquiries. If people need to log in, book, or use a dashboard, that's a web app instead — I can switch you if needed.",
    questions: [
      {
        id: "type",
        prompt: "What kind of website do you have in mind?",
        options: ["Business / company site", "Online shop", "Portfolio", "Landing page", "Not sure yet"],
      },
      {
        id: "pages",
        prompt: "Roughly how many pages?",
        options: ["1–5 pages", "6–10 pages", "More than 10", "Not sure yet"],
      },
      {
        id: "content",
        prompt: "Do you already have text and photos ready?",
        options: ["Yes, ready", "Partly", "No, need help"],
      },
    ],
  },
  {
    slug: "web-apps",
    intro:
      "A web app is for doing work in the browser — logins, bookings, dashboards, portals. A normal website mainly shows information; a web app lets people interact and manage data.",
    questions: [
      {
        id: "type",
        prompt: "What should the web app do?",
        options: ["Bookings / appointments", "Customer portal", "Staff dashboard", "Internal tool", "Something else"],
        allowText: true,
      },
      {
        id: "users",
        prompt: "Who will use it?",
        options: ["Just my team", "My customers", "Both team and customers"],
      },
      {
        id: "existing",
        prompt: "Is this brand new, or replacing something?",
        options: ["Brand new", "Replacing spreadsheets / manual work", "Replacing old software"],
      },
    ],
  },
  {
    slug: "android-apps",
    intro:
      "An Android app puts your service on your customers' or team's phones, with things like notifications and offline use. If it only needs to run in a browser, a web app may be simpler.",
    questions: [
      {
        id: "audience",
        prompt: "Who is the app for?",
        options: ["My customers", "My staff / field team", "Both"],
      },
      {
        id: "features",
        prompt: "What's the most important feature?",
        options: ["Orders / bookings", "Notifications", "Works offline", "Payments", "Tracking / delivery"],
        allowText: true,
      },
      {
        id: "existing",
        prompt: "New app, or improving an existing one?",
        options: ["New app", "Existing app needs work"],
      },
    ],
  },
  {
    slug: "hosting",
    intro:
      "Hosting is where your website and business email live — domain, SSL and backups handled for you. If you need full control of a server for custom software, that's VPS & Cloud instead.",
    questions: [
      {
        id: "what",
        prompt: "What do you need hosted?",
        options: ["A website", "Business email", "Website + email", "Not sure yet"],
      },
      {
        id: "domain",
        prompt: "Do you already have a domain name?",
        options: ["Yes", "No, need one", "Not sure"],
      },
      {
        id: "move",
        prompt: "Is this a new setup or moving from somewhere?",
        options: ["New setup", "Moving from another host"],
      },
    ],
  },
  {
    slug: "vps-cloud",
    intro:
      "A VPS/cloud server gives you your own machine in the cloud — full control for apps, databases or multiple sites. Simple website hosting is cheaper and easier if that's all you need.",
    questions: [
      {
        id: "run",
        prompt: "What will run on the server?",
        options: ["A web app / software", "Several websites", "Database / API", "Not sure yet"],
        allowText: true,
      },
      {
        id: "managed",
        prompt: "Do you want us to manage it for you?",
        options: ["Yes, fully managed", "Setup only, I'll manage", "Not sure yet"],
      },
      {
        id: "current",
        prompt: "Do you have a server already?",
        options: ["No, first server", "Yes, need to move / upgrade"],
      },
    ],
  },
  {
    slug: "repairs-support",
    intro:
      "Sorry something's misbehaving — let's note the basics so we can help faster. Please don't share passwords here; we'll never ask for them in chat.",
    questions: [
      {
        id: "device",
        prompt: "What device needs help?",
        options: ["Desktop PC", "Laptop", "Printer / scanner", "Other device"],
        allowText: true,
      },
      {
        id: "problem",
        prompt: "What's happening?",
        options: ["Won't start / very slow", "Virus or pop-ups", "Broken part / screen", "Software problem", "Something else"],
        allowText: true,
      },
      {
        id: "urgency",
        prompt: "How urgent is it?",
        options: ["Urgent — work stopped", "Soon, but coping", "No rush"],
      },
    ],
  },
  {
    slug: "networks-cctv",
    intro:
      "Networks & CCTV covers office Wi-Fi, cabling, switches and cameras with remote viewing on your phone. A few quick questions so the quote fits your space.",
    questions: [
      {
        id: "need",
        prompt: "What do you need most?",
        options: ["Wi-Fi / network points", "CCTV cameras", "Both network + CCTV", "Fix existing setup"],
      },
      {
        id: "size",
        prompt: "How big is the place?",
        options: ["Small office / shop", "Medium — several rooms", "Large / warehouse", "Home"],
      },
      {
        id: "cameras",
        prompt: "Roughly how many cameras or network points?",
        options: ["1–4", "5–10", "More than 10", "Not sure — need advice"],
      },
      {
        id: "viewing",
        prompt: "Do you want to view cameras on your phone?",
        options: ["Yes, remote viewing", "On-site screen only", "Not applicable"],
      },
    ],
  },
  {
    slug: "business-software",
    intro:
      "Business software covers accounting, inventory, invoicing and custom tools that replace spreadsheets and manual work.",
    questions: [
      {
        id: "type",
        prompt: "What do you need most?",
        options: ["Accounting / invoicing", "Inventory / stock", "Custom software", "Not sure yet"],
      },
      {
        id: "users",
        prompt: "How many people will use it?",
        options: ["Just me", "2–5 people", "More than 5"],
      },
      {
        id: "data",
        prompt: "Do you have existing data to bring in?",
        options: ["Yes, spreadsheets / old system", "No, starting fresh", "Not sure"],
      },
    ],
  },
  {
    slug: "automation",
    intro:
      "Automation connects your tools so routine work happens by itself — notifications, follow-ups, data entry and reports.",
    questions: [
      {
        id: "process",
        prompt: "What repetitive task eats your time?",
        options: ["Customer follow-ups", "Data entry between tools", "Reports", "Notifications / reminders", "Something else"],
        allowText: true,
      },
      {
        id: "tools",
        prompt: "Which tools do you use now?",
        options: ["WhatsApp + spreadsheets", "Accounting software", "A website / online shop", "A mix of tools"],
        allowText: true,
      },
      {
        id: "frequency",
        prompt: "How often does this task happen?",
        options: ["Many times a day", "Daily", "Weekly"],
      },
    ],
  },
  {
    slug: "maintenance",
    intro:
      "Maintenance keeps your website and systems updated, backed up and secure — so small issues never become big ones.",
    questions: [
      {
        id: "what",
        prompt: "What needs maintaining?",
        options: ["A website", "Software / app", "Office IT / computers", "Several things"],
      },
      {
        id: "cover",
        prompt: "What should it cover?",
        options: ["Updates + backups", "Security checks", "Small changes & fixes", "Everything above"],
      },
      {
        id: "plan",
        prompt: "One-time check, or ongoing care?",
        options: ["One-time check-up", "Ongoing monthly care", "Not sure yet"],
      },
    ],
  },
  {
    slug: "other",
    intro:
      "No problem — describe your goal and we'll advise on the best approach. A free initial discussion, no obligation.",
    questions: [
      {
        id: "goal",
        prompt: "In a sentence, what are you trying to achieve?",
        options: ["Grow my business online", "Save time on manual work", "Fix a technical problem", "Something else"],
        allowText: true,
      },
      {
        id: "timeline",
        prompt: "When would you like to start?",
        options: ["As soon as possible", "In the next few weeks", "Just exploring"],
      },
    ],
  },
];

export function getGuidePath(slug: string): GuidePath | undefined {
  return guidePaths.find((p) => p.slug === slug);
}

/** Quick-reply chips shown at the start. `slug: null` opens the chooser. */
export const startChips: { label: string; slug: string | null }[] = [
  { label: "I need a website", slug: "websites" },
  { label: "Wi-Fi / CCTV for my office", slug: "networks-cctv" },
  { label: "App for my business", slug: "android-apps" },
  { label: "Hosting / server", slug: null },
  { label: "Something is broken", slug: "repairs-support" },
  { label: "Not sure — help me choose", slug: null },
];

/** "Help me choose" questions; answers point at a service slug. */
export const chooserQuestions: {
  prompt: string;
  options: { label: string; slug: string }[];
}[] = [
  {
    prompt: "What best describes your goal?",
    options: [
      { label: "Get found online / more enquiries", slug: "websites" },
      { label: "Run my business better day-to-day", slug: "business-software" },
      { label: "Connect & secure my office", slug: "networks-cctv" },
      { label: "Fix or maintain what I have", slug: "repairs-support" },
    ],
  },
  {
    prompt: "And which of these sounds closest?",
    options: [
      { label: "A website people visit", slug: "websites" },
      { label: "A system my team/customers log into", slug: "web-apps" },
      { label: "An app on Android phones", slug: "android-apps" },
      { label: "Save time on repetitive tasks", slug: "automation" },
    ],
  },
];

/** Hosting vs VPS disambiguation when the visitor picks "Hosting / server". */
export const hostingChooser = {
  prompt:
    "Quick difference: hosting is the easy option for a website + email. A VPS/cloud server is your own machine for apps and full control. Which sounds like you?",
  options: [
    { label: "Website + email hosting", slug: "hosting" },
    { label: "My own cloud server", slug: "vps-cloud" },
    { label: "Not sure — advise me", slug: "hosting" },
  ],
};

/** Simple keyword routing for typed messages at the start. */
export const keywordRoutes: { words: string[]; slug: string }[] = [
  { words: ["cctv", "camera", "wifi", "wi-fi", "network", "router", "cabling"], slug: "networks-cctv" },
  { words: ["android", "mobile app", "phone app"], slug: "android-apps" },
  { words: ["web app", "portal", "dashboard", "booking system"], slug: "web-apps" },
  { words: ["website", "web site", "online shop", "ecommerce", "e-commerce"], slug: "websites" },
  { words: ["vps", "cloud server", "server"], slug: "vps-cloud" },
  { words: ["hosting", "domain", "business email"], slug: "hosting" },
  { words: ["broken", "repair", "slow", "virus", "laptop", "computer"], slug: "repairs-support" },
  { words: ["accounting", "inventory", "invoicing", "stock"], slug: "business-software" },
  { words: ["automat", "workflow", "follow-up", "follow up"], slug: "automation" },
  { words: ["maintenance", "updates", "backup"], slug: "maintenance" },
];

export function routeFreeText(text: string): string | null {
  const t = text.toLowerCase();
  for (const route of keywordRoutes) {
    if (route.words.some((w) => t.includes(w))) return route.slug;
  }
  return null;
}

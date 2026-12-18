/**
 * Quote configurator configuration.
 *
 * Everything the /quote page asks lives here so options can be edited
 * without touching the component. Question ids must stay unique within a
 * service. No prices are defined anywhere in this file: the visitor picks
 * a budget range (their preference) and Amity Node confirms the price
 * after reviewing the request.
 */

export type QuestionType = "single" | "multi" | "slider" | "text" | "textarea";

export type QuoteQuestion = {
  id: string;
  label: string;
  type: QuestionType;
  /** Choices for single/multi questions. */
  options?: string[];
  /** Slider bounds. */
  min?: number;
  max?: number;
  step?: number;
  /** Slider starting value (defaults to min). */
  defaultValue?: number;
  /** Unit shown next to a slider value, e.g. "pages". */
  unit?: string;
  /** Shown when the slider is at its maximum, e.g. "50+". */
  maxLabel?: string;
  help?: string;
  placeholder?: string;
  required?: boolean;
};

export type AnswerValue = string | string[] | number;
export type Answers = Record<string, AnswerValue>;

/** Questions per service slug (slugs come from lib/site.ts). */
export const serviceQuestions: Record<string, QuoteQuestion[]> = {
  websites: [
    {
      id: "type",
      label: "What type of website do you need?",
      type: "single",
      required: true,
      options: ["Business website", "Portfolio", "Landing page", "Blog", "E-commerce", "Other"],
    },
    {
      id: "pages",
      label: "How many pages, roughly?",
      type: "slider",
      min: 1,
      max: 50,
      step: 1,
      defaultValue: 5,
      unit: "pages",
      maxLabel: "50+ pages",
    },
    {
      id: "design",
      label: "How custom should the design be?",
      type: "single",
      options: [
        "Clean & simple",
        "Custom branded design",
        "Premium / highly custom",
        "Not sure yet",
      ],
    },
    {
      id: "features",
      label: "Which features do you need?",
      type: "multi",
      options: [
        "Contact forms",
        "Blog",
        "Online booking",
        "Multilingual",
        "Animations",
        "SEO setup",
        "Integrations (payments, CRM, etc.)",
        "Other",
      ],
    },
    {
      id: "content",
      label: "Content and images",
      type: "single",
      options: ["I will supply content & images", "I need help with content/images", "Undecided"],
    },
    {
      id: "domain-hosting",
      label: "Domain and hosting",
      type: "single",
      options: ["I already have domain & hosting", "I need domain & hosting", "Undecided"],
    },
  ],
  "web-apps": [
    {
      id: "type",
      label: "What type of web app is it?",
      type: "single",
      required: true,
      options: [
        "Customer portal",
        "Booking / scheduling system",
        "Dashboard / reporting",
        "Internal business tool",
        "E-commerce platform",
        "Other",
      ],
    },
    {
      id: "users",
      label: "Who will use it?",
      type: "multi",
      options: [
        "Customers",
        "Staff / employees",
        "Managers / admins",
        "Partners / vendors",
        "Public visitors",
      ],
    },
    {
      id: "modules",
      label: "How many major modules or sections?",
      type: "slider",
      min: 1,
      max: 20,
      step: 1,
      defaultValue: 3,
      unit: "modules",
      maxLabel: "20+ modules",
      help: "For example: bookings, invoicing and reports would be 3 modules.",
    },
    {
      id: "functionality",
      label: "Functionality and integrations",
      type: "multi",
      options: [
        "Online payments",
        "Email / WhatsApp notifications",
        "File uploads",
        "Reports & exports",
        "Third-party API integrations",
        "Maps / location",
        "Other",
      ],
    },
    {
      id: "ui",
      label: "Interface complexity",
      type: "single",
      options: [
        "Simple & functional",
        "Polished custom UI",
        "Complex / data-heavy screens",
        "Not sure yet",
      ],
    },
    {
      id: "auth-database",
      label: "Logins and database needs",
      type: "single",
      options: [
        "No login needed",
        "Simple user login",
        "Multiple roles & permissions",
        "Not sure — advise me",
      ],
    },
    {
      id: "existing",
      label: "Is this a new app or an existing one?",
      type: "single",
      options: ["New build", "Improve / extend existing app", "Rebuild existing app"],
    },
  ],
  "android-apps": [
    {
      id: "type",
      label: "What type of Android app is it?",
      type: "single",
      required: true,
      options: [
        "Customer app",
        "Staff / field team app",
        "Delivery / logistics",
        "Booking app",
        "E-commerce app",
        "Other",
      ],
    },
    {
      id: "screens",
      label: "How many screens, roughly?",
      type: "slider",
      min: 1,
      max: 50,
      step: 1,
      defaultValue: 8,
      unit: "screens",
      maxLabel: "50+ screens",
    },
    {
      id: "features",
      label: "Core features and integrations",
      type: "multi",
      options: [
        "User login",
        "Push notifications",
        "Online payments",
        "Maps / GPS",
        "Camera / barcode scanning",
        "Offline mode",
        "API / backend integration",
        "Other",
      ],
    },
    {
      id: "platform",
      label: "Native or cross-platform?",
      type: "single",
      options: ["Native Android", "Cross-platform (Android + iOS later)", "Not sure — advise me"],
    },
    {
      id: "backend",
      label: "Do you need a backend / server?",
      type: "single",
      options: [
        "Yes, new backend needed",
        "I already have a backend/API",
        "No backend needed",
        "Not sure",
      ],
    },
    {
      id: "existing",
      label: "Is this a new app or an existing one?",
      type: "single",
      options: ["New app", "Update / extend existing app", "Rebuild existing app"],
    },
  ],
  hosting: [
    {
      id: "type",
      label: "What will you host?",
      type: "single",
      required: true,
      options: ["Business website", "E-commerce store", "Web application", "Blog", "Other"],
    },
    {
      id: "sites",
      label: "How many websites / domains?",
      type: "slider",
      min: 1,
      max: 20,
      step: 1,
      defaultValue: 1,
      unit: "websites",
      maxLabel: "20+ websites",
    },
    {
      id: "storage-traffic",
      label: "Expected storage and traffic",
      type: "single",
      options: [
        "Small site, low traffic",
        "Growing site, moderate traffic",
        "Busy site, high traffic",
        "Not sure — advise me",
      ],
    },
    {
      id: "email",
      label: "Business email hosting",
      type: "single",
      options: [
        "Yes, I need business email",
        "No, website hosting only",
        "I already have email set up",
      ],
    },
    {
      id: "backup-support",
      label: "Backup and support preferences",
      type: "multi",
      options: [
        "Automatic backups",
        "SSL certificate",
        "Security monitoring",
        "Managed updates",
        "Migration from current host",
      ],
    },
  ],
  "vps-cloud": [
    {
      id: "vcpu",
      label: "CPU (vCPU cores)",
      type: "slider",
      min: 1,
      max: 16,
      step: 1,
      defaultValue: 2,
      unit: "vCPU",
      maxLabel: "16+ vCPU",
    },
    {
      id: "ram",
      label: "Memory (RAM)",
      type: "slider",
      min: 1,
      max: 64,
      step: 1,
      defaultValue: 4,
      unit: "GB RAM",
      maxLabel: "64+ GB RAM",
    },
    {
      id: "storage",
      label: "Storage size",
      type: "slider",
      min: 20,
      max: 1000,
      step: 10,
      defaultValue: 80,
      unit: "GB",
      maxLabel: "1000+ GB",
    },
    {
      id: "storage-type",
      label: "Storage type",
      type: "single",
      options: ["SSD", "NVMe (fastest)", "Not sure — advise me"],
    },
    {
      id: "os",
      label: "Operating system",
      type: "single",
      options: ["Ubuntu / Debian Linux", "Other Linux", "Windows Server", "Not sure — advise me"],
    },
    {
      id: "workload",
      label: "What will run on the server?",
      type: "single",
      required: true,
      options: [
        "Website / web app",
        "Business software / database",
        "Email server",
        "Development / testing",
        "Other",
      ],
    },
    {
      id: "management",
      label: "Backup, monitoring and management",
      type: "multi",
      options: [
        "Automated backups",
        "Uptime monitoring",
        "Fully managed by Amity Node",
        "Security hardening",
        "Migration from current server",
      ],
    },
    {
      id: "region",
      label: "Preferred server region",
      type: "single",
      options: ["Closest to Oman / Middle East", "Europe", "Asia", "No preference — advise me"],
    },
  ],
  "repairs-support": [
    {
      id: "device",
      label: "What device needs help?",
      type: "single",
      required: true,
      options: ["Laptop", "Desktop PC", "All-in-one PC", "Printer / peripheral", "Other"],
    },
    {
      id: "brand-model",
      label: "Brand and model (if known)",
      type: "text",
      placeholder: "e.g. Dell Inspiron 15, HP ProDesk…",
    },
    {
      id: "problem",
      label: "Describe the problem",
      type: "textarea",
      required: true,
      placeholder: "What happens, when did it start, any error messages…",
    },
    {
      id: "urgency",
      label: "How urgent is it?",
      type: "single",
      options: ["Urgent — device unusable", "Soon — affecting my work", "Not urgent"],
    },
    {
      id: "remote-onsite",
      label: "Remote or on-site support?",
      type: "single",
      options: ["Remote support preferred", "On-site visit preferred", "Either — advise me"],
    },
    {
      id: "warranty",
      label: "Warranty / diagnostic",
      type: "single",
      options: [
        "Device is under warranty",
        "Out of warranty",
        "Please diagnose first, then quote",
        "Not sure",
      ],
    },
  ],
  "networks-cctv": [
    {
      id: "work-type",
      label: "Installation or troubleshooting?",
      type: "single",
      required: true,
      options: [
        "New installation",
        "Expand existing setup",
        "Troubleshoot / repair existing setup",
      ],
    },
    {
      id: "points",
      label: "Network points / devices, roughly",
      type: "slider",
      min: 1,
      max: 100,
      step: 1,
      defaultValue: 10,
      unit: "points",
      maxLabel: "100+ points",
      help: "Computers, printers, access points and other wired/wireless devices.",
    },
    {
      id: "cameras",
      label: "CCTV cameras, roughly",
      type: "slider",
      min: 0,
      max: 64,
      step: 1,
      defaultValue: 4,
      unit: "cameras",
      maxLabel: "64+ cameras",
      help: "Set to 0 if you only need networking, no CCTV.",
    },
    {
      id: "wired-wireless",
      label: "Wired, wireless, or both?",
      type: "single",
      options: [
        "Wired network (cabling)",
        "Wi-Fi coverage",
        "Both wired and Wi-Fi",
        "Not sure — advise me",
      ],
    },
    {
      id: "cctv-location",
      label: "CCTV location",
      type: "single",
      options: ["Indoor", "Outdoor", "Indoor and outdoor", "No CCTV needed"],
    },
    {
      id: "recording",
      label: "Recording and storage",
      type: "single",
      options: [
        "Standard recording (about 2 weeks)",
        "Longer recording history",
        "Cloud recording",
        "Not sure — advise me",
        "No CCTV needed",
      ],
    },
    {
      id: "remote-viewing",
      label: "Remote viewing on phone / computer?",
      type: "single",
      options: ["Yes, remote viewing needed", "No, on-site viewing only", "Not sure"],
    },
    {
      id: "site-survey",
      label: "Site survey",
      type: "single",
      options: [
        "Please survey the site first",
        "I can share photos / floor plan",
        "No survey needed",
      ],
    },
  ],
  "business-software": [
    {
      id: "business-type",
      label: "What type of business is it for?",
      type: "single",
      required: true,
      options: [
        "Retail / shop",
        "Trading / distribution",
        "Services",
        "Restaurant / café",
        "Manufacturing",
        "Other",
      ],
    },
    {
      id: "modules",
      label: "Which modules do you need?",
      type: "multi",
      options: [
        "Invoicing",
        "Accounting",
        "Inventory / stock",
        "Payroll / HR",
        "CRM",
        "POS (point of sale)",
        "Other",
      ],
    },
    {
      id: "users",
      label: "How many users?",
      type: "slider",
      min: 1,
      max: 50,
      step: 1,
      defaultValue: 3,
      unit: "users",
      maxLabel: "50+ users",
    },
    {
      id: "data-import",
      label: "Existing data to import?",
      type: "single",
      options: [
        "Yes — from Excel / spreadsheets",
        "Yes — from another software",
        "No, starting fresh",
        "Not sure",
      ],
    },
    {
      id: "reporting",
      label: "Reporting and integrations",
      type: "multi",
      options: [
        "Custom reports",
        "VAT / tax reports",
        "Bank / payment integration",
        "E-commerce integration",
        "WhatsApp / email alerts",
        "Other",
      ],
    },
    {
      id: "existing",
      label: "New software or customizing existing?",
      type: "single",
      options: ["New setup", "Customize / extend existing software", "Replace current software"],
    },
  ],
  automation: [
    {
      id: "process",
      label: "What process do you want to automate?",
      type: "textarea",
      required: true,
      placeholder: "e.g. Sending invoice reminders, copying orders into a spreadsheet…",
    },
    {
      id: "current-tools",
      label: "Tools you currently use",
      type: "multi",
      options: [
        "WhatsApp",
        "Email",
        "Excel / Google Sheets",
        "Accounting software",
        "CRM",
        "Website / online store",
        "Other",
      ],
    },
    {
      id: "volume",
      label: "How often does this task happen?",
      type: "single",
      options: ["Many times a day", "Daily", "Weekly", "Monthly", "It varies"],
    },
    {
      id: "integrations",
      label: "Systems it should connect with",
      type: "text",
      placeholder: "e.g. our website, Tally, Google Sheets… (optional)",
    },
    {
      id: "outcome",
      label: "Desired outcome",
      type: "textarea",
      placeholder: "What should happen automatically, and what would success look like?",
    },
    {
      id: "complexity",
      label: "How complex is the process?",
      type: "single",
      options: [
        "Simple — a few steps",
        "Moderate — several steps / approvals",
        "Complex — many systems involved",
        "Not sure",
      ],
    },
  ],
  maintenance: [
    {
      id: "what",
      label: "What needs maintaining?",
      type: "single",
      required: true,
      options: [
        "Website",
        "Web / Android app",
        "Computers / office IT",
        "Server / VPS",
        "Network / CCTV",
        "A mix of these",
      ],
    },
    {
      id: "frequency-type",
      label: "One-time or recurring?",
      type: "single",
      options: ["One-time service", "Recurring maintenance plan", "Not sure — advise me"],
    },
    {
      id: "frequency",
      label: "If recurring, how often?",
      type: "single",
      options: ["Weekly", "Monthly", "Quarterly", "Only when needed"],
    },
    {
      id: "existing-system",
      label: "Tell us about the existing system",
      type: "textarea",
      placeholder: "Platform, age, who built it, current issues… (optional)",
    },
    {
      id: "scope",
      label: "What should maintenance cover?",
      type: "multi",
      options: [
        "Updates & security patches",
        "Backups",
        "Performance checks",
        "Content / small changes",
        "Priority support",
        "Other",
      ],
    },
  ],
  other: [
    {
      id: "title",
      label: "What do you need? (short title)",
      type: "text",
      required: true,
      placeholder: "e.g. Office IT setup for a new branch",
    },
    {
      id: "description",
      label: "Describe your requirement",
      type: "textarea",
      required: true,
      placeholder: "What are you trying to achieve, and any details that matter…",
    },
    {
      id: "outcome",
      label: "Desired outcome",
      type: "textarea",
      placeholder: "What would a good result look like for you? (optional)",
    },
  ],
};

/** Step 3 — customer preferences (never a price or a delivery promise). */
export const preferenceQuestions: QuoteQuestion[] = [
  {
    id: "delivery",
    label: "Preferred delivery timeframe",
    type: "single",
    help: "This is your preference only — the actual timeline is confirmed after we review your request.",
    options: [
      "As soon as possible",
      "3–7 days",
      "1–2 weeks",
      "3–4 weeks",
      "Flexible",
      "Discuss with me",
    ],
  },
  {
    id: "budget",
    label: "Your budget range (OMR)",
    type: "single",
    help: "This is your budget preference, not a price quote. The confirmed price is shared after review.",
    options: [
      "Under OMR 100",
      "OMR 100–300",
      "OMR 300–700",
      "OMR 700–1,500",
      "OMR 1,500+",
      "Discuss with me",
    ],
  },
  {
    id: "complexity",
    label: "How would you describe the complexity?",
    type: "single",
    options: ["Straightforward", "Moderate", "Complex", "Not sure"],
  },
  {
    id: "priority",
    label: "What matters most to you?",
    type: "single",
    options: ["Best quality", "Fastest delivery", "Lowest cost", "Ongoing support", "Balanced"],
  },
  {
    id: "support",
    label: "Support preference after delivery",
    type: "single",
    options: [
      "No ongoing support needed",
      "Occasional help when needed",
      "Regular maintenance plan",
      "Discuss with me",
    ],
  },
];

export function formatAnswer(question: QuoteQuestion, value: AnswerValue | undefined): string {
  if (value === undefined || value === "" || (Array.isArray(value) && value.length === 0))
    return "";
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "number") {
    if (question.max !== undefined && value >= question.max && question.maxLabel)
      return question.maxLabel;
    return question.unit ? `${value} ${question.unit}` : String(value);
  }
  return value;
}

/** Answered questions as label/value pairs, in config order. */
export function answeredPairs(
  questions: QuoteQuestion[],
  answers: Answers,
): { label: string; value: string }[] {
  const pairs: { label: string; value: string }[] = [];
  for (const q of questions) {
    const value = formatAnswer(q, answers[q.id]);
    if (value) pairs.push({ label: q.label, value });
  }
  return pairs;
}

export type CustomerDetails = {
  name: string;
  phone: string;
  email: string;
  company: string;
  country: string;
  contactMethod: string;
  notes: string;
};

/** Plain-text summary used for the WhatsApp handoff and copy button. */
export function buildQuoteMessage(input: {
  mainServiceName: string;
  additionalServiceNames: string[];
  detailPairs: { label: string; value: string }[];
  preferencePairs: { label: string; value: string }[];
  details: CustomerDetails;
}): string {
  const lines: string[] = [
    "Hello Amity Node, I would like to request a quote.",
    "",
    `Main service: ${input.mainServiceName}`,
  ];
  if (input.additionalServiceNames.length > 0) {
    lines.push(`Additional services: ${input.additionalServiceNames.join(", ")}`);
  }
  if (input.detailPairs.length > 0) {
    lines.push("", "Project details:");
    for (const p of input.detailPairs) lines.push(`• ${p.label} ${p.value}`);
  }
  if (input.preferencePairs.length > 0) {
    lines.push("", "My preferences (price and timeline to be confirmed):");
    for (const p of input.preferencePairs) lines.push(`• ${p.label} ${p.value}`);
  }
  const d = input.details;
  lines.push("", "My details:");
  lines.push(`Name: ${d.name}`);
  lines.push(`Phone/WhatsApp: ${d.phone}`);
  if (d.email) lines.push(`Email: ${d.email}`);
  if (d.company) lines.push(`Company: ${d.company}`);
  if (d.country) lines.push(`Country: ${d.country}`);
  if (d.contactMethod) lines.push(`Preferred contact: ${d.contactMethod}`);
  if (d.notes) lines.push(`Notes: ${d.notes}`);
  lines.push("", "Please confirm the price and next steps. Thank you.");
  return lines.join("\n");
}

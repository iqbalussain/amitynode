export const site = {
  name: "Amity Node",
  tagline: "Websites, software & IT support for businesses in Oman — and beyond.",
  url: "https://amitynode.com",
  email: "seyed@amitynode.com",
  whatsappDisplay: "+968 78301334",
  whatsappNumber: "96878301334",
} as const;

// Default share image (1200x630) for WhatsApp/Instagram/X link previews.
export const ogImage = {
  url: "https://amitynode.com/og-image.png",
  width: 1200,
  height: 630,
  alt: "Amity Node — Websites, apps, networks, CCTV & IT support in Oman",
} as const;

export function whatsappLink(message: string): string {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const quoteLink = whatsappLink(
  "Hello Amity Node, I would like a quote for my project. Please share the next steps.",
);

export type Service = {
  slug: string;
  image: string;
  cutout: string;
  imageAlt: string;
  name: string;
  short: string;
  description: string;
  highlights: string[];
};

export const services: Service[] = [
  {
    slug: "websites",
    cutout: "/images/cutouts/websites.webp",
    image: "/images/devices-dashboard.webp",
    imageAlt: "Laptop, tablet and phone showing a business website dashboard",
    name: "Websites",
    short: "Fast, premium business websites that turn visitors into enquiries.",
    description:
      "Design and development of modern business websites — clear structure, strong visuals, mobile-first layouts and search-friendly pages that make it easy for customers to contact you.",
    highlights: [
      "Custom design, no cookie-cutter templates",
      "Mobile-first, fast-loading pages",
      "SEO foundations and analytics setup",
      "Easy content updates with a CMS blog",
    ],
  },
  {
    slug: "web-apps",
    cutout: "/images/cutouts/web-apps.webp",
    image: "/images/devices-dashboard.webp",
    imageAlt: "Devices showing a web application dashboard",
    name: "Web Apps",
    short: "Custom web applications and portals built around your workflow.",
    description:
      "Browser-based applications for bookings, dashboards, internal tools and customer portals — designed around how your business actually works.",
    highlights: [
      "Dashboards and admin panels",
      "Customer and staff portals",
      "Secure logins and role-based access",
      "Built to scale with your business",
    ],
  },
  {
    slug: "android-apps",
    cutout: "/images/cutouts/android-apps.webp",
    image: "/images/services/android-apps.webp",
    imageAlt: "Hand holding an Android phone showing a colourful business app",
    name: "Android Apps",
    short: "Android applications for customers, staff and field teams.",
    description:
      "Practical Android apps — from customer-facing apps to internal tools for sales, delivery and field service teams.",
    highlights: [
      "Customer and staff apps",
      "Offline-friendly where needed",
      "Play Store publishing support",
      "Push notifications and updates",
    ],
  },
  {
    slug: "hosting",
    cutout: "/images/cutouts/hosting.webp",
    image: "/images/network-switch.webp",
    imageAlt: "Managed network switch with connected ethernet cables",
    name: "Hosting",
    short: "Reliable website hosting, domains and business email setup.",
    description:
      "Hosting setup and management for your website and email, with SSL, backups and performance tuning handled for you.",
    highlights: [
      "Domain and DNS setup",
      "SSL certificates",
      "Business email configuration",
      "Backups and monitoring",
    ],
  },
  {
    slug: "vps-cloud",
    cutout: "/images/cutouts/vps-cloud.webp",
    image: "/images/network-switch.webp",
    imageAlt: "Server network switch with plugged-in ethernet cables and status lights",
    name: "VPS & Cloud",
    short: "VPS and cloud servers configured, secured and maintained.",
    description:
      "Virtual private servers and cloud infrastructure set up properly — security hardening, updates, backups and ongoing management.",
    highlights: [
      "Server setup and hardening",
      "Automated backups",
      "Performance tuning",
      "Ongoing maintenance options",
    ],
  },
  {
    slug: "repairs-support",
    cutout: "/images/cutouts/repairs-support.webp",
    image: "/images/services/repairs-support.webp",
    imageAlt: "Technician repairing a laptop with a screwdriver",
    name: "Repairs & Support",
    short: "Computer repairs and dependable day-to-day IT support.",
    description:
      "Diagnosis and repair for desktops and laptops, plus friendly technical support when something stops working.",
    highlights: [
      "Hardware and software diagnosis",
      "Upgrades and data recovery help",
      "Virus and malware cleanup",
      "Remote and on-site support options",
    ],
  },
  {
    slug: "networks-cctv",
    cutout: "/images/cutouts/networks-cctv.webp",
    image: "/images/cctv-camera.webp",
    imageAlt: "CCTV security camera mounted and connected",
    name: "Networks & CCTV",
    short: "Office networks, Wi-Fi and CCTV camera systems.",
    description:
      "Structured networking, reliable Wi-Fi coverage and CCTV installation for offices, shops and warehouses.",
    highlights: [
      "LAN and Wi-Fi design",
      "CCTV cameras and recorders",
      "Remote viewing setup",
      "Cabling and rack organisation",
    ],
  },
  {
    slug: "business-software",
    cutout: "/images/cutouts/business-software.webp",
    image: "/images/services/business-software.webp",
    imageAlt: "Laptop showing business software charts and reports",
    name: "Business Software",
    short: "Accounting, inventory and custom business software.",
    description:
      "Software that fits your operations — accounting, inventory, invoicing and custom tools that replace spreadsheets and manual work.",
    highlights: [
      "Accounting and invoicing",
      "Inventory and stock control",
      "Reports that matter",
      "Training for your team",
    ],
  },
  {
    slug: "automation",
    cutout: "/images/cutouts/automation.webp",
    image: "/images/services/automation.webp",
    imageAlt: "Laptop, phone and smart devices connected by blue and orange light trails",
    name: "Automation",
    short: "Automate repetitive work with smart digital workflows.",
    description:
      "Connect your tools and automate routine tasks — notifications, data entry, follow-ups and reporting — so your team saves hours every week.",
    highlights: [
      "Workflow automation",
      "WhatsApp and email notifications",
      "Data sync between tools",
      "Less manual, repetitive work",
    ],
  },
  {
    slug: "maintenance",
    cutout: "/images/cutouts/maintenance.webp",
    image: "/images/access-point.webp",
    imageAlt: "Ceiling Wi-Fi access point professionally installed",
    name: "Maintenance",
    short: "Ongoing website, software and IT maintenance plans.",
    description:
      "Regular updates, security checks, backups and small improvements that keep your website and systems running smoothly.",
    highlights: [
      "Updates and security patches",
      "Regular backups",
      "Uptime and performance checks",
      "Priority support",
    ],
  },
  {
    slug: "other",
    cutout: "/images/cutouts/other.webp",
    image: "/images/access-point.webp",
    imageAlt: "Connected office technology with a Wi-Fi access point",
    name: "Other",
    short: "Something else in mind? Tell us what you need.",
    description:
      "Not sure which service fits, or have a unique requirement? Describe your goal and we will advise on the best approach.",
    highlights: [
      "Free initial discussion",
      "Honest advice on options",
      "Custom scope and quote",
      "No obligation",
    ],
  },
];

export function getService(slug: string): Service | undefined {
  return services.find((s) => s.slug === slug);
}

export const processSteps = [
  { name: "Discover", text: "We listen first — your goals, customers and constraints." },
  { name: "Plan", text: "A clear scope, timeline and quote before work begins." },
  { name: "Build", text: "Design and development with regular progress updates." },
  { name: "Test", text: "Checked on real devices, browsers and screen sizes." },
  { name: "Deliver", text: "Launch, handover and training for your team." },
  { name: "Support", text: "Ongoing help, updates and improvements after launch." },
];

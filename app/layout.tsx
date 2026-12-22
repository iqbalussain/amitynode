import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import Header from "../components/Header";
import Footer from "../components/Footer";
import WhatsAppButton from "../components/WhatsAppButton";
import GuideMount from "../components/GuideMount";
import ScrollAnimations from "../components/ScrollAnimations";
import { jsonLdScript, publisherSchema } from "../lib/seo";
import { ogImage, site } from "../lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Amity Node — Websites, Software & IT Support in Oman",
    template: "%s | Amity Node",
  },
  description:
    "Amity Node is an independent digital technology studio delivering websites, web and Android apps, business software, automation, VPS/cloud, hosting, networks, CCTV and IT support for businesses in Oman and international clients.",
  alternates: {
    types: { "application/rss+xml": [{ url: "/feed.xml", title: "Amity Node Blog" }] },
  },
  openGraph: {
    type: "website",
    locale: "en_OM",
    siteName: site.name,
    title: "Amity Node — Websites, Software & IT Support in Oman",
    description: site.tagline,
    url: site.url,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Amity Node — Websites, Software & IT Support in Oman",
    description: site.tagline,
    images: [{ url: ogImage.url, alt: ogImage.alt }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
};

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('amity-theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t;}catch(e){}",
          }}
        />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdScript({
              "@context": "https://schema.org",
              "@graph": [
                {
                  ...publisherSchema,
                  description: site.tagline,
                  email: site.email,
                  telephone: site.whatsappDisplay,
                  areaServed: "OM",
                  sameAs: ["https://www.instagram.com/amitynode.om"],
                },
                {
                  "@type": "WebSite",
                  "@id": `${site.url}/#website`,
                  name: site.name,
                  url: site.url,
                  inLanguage: ["en", "ta", "ml", "ar"],
                  publisher: { "@id": `${site.url}/#organization` },
                },
              ],
            }),
          }}
        />
        <Header />
        {children}
        <Footer />
        <WhatsAppButton />
        <GuideMount />
        <ScrollAnimations />
      </body>
    </html>
  );
}

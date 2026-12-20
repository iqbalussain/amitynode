import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import Header from "../components/Header";
import Footer from "../components/Footer";
import WhatsAppButton from "../components/WhatsAppButton";
import GuideMount from "../components/GuideMount";
import ScrollAnimations from "../components/ScrollAnimations";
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
  openGraph: {
    type: "website",
    siteName: site.name,
    title: "Amity Node — Websites, Software & IT Support in Oman",
    description: site.tagline,
    url: site.url,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Amity Node",
    description: site.tagline,
    images: [ogImage.url],
  },
  robots: { index: true, follow: true },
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

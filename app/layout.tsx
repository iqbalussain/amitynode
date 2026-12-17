import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Amity Node",
    template: "%s | Amity Node",
  },
  description:
    "Amity Node delivers websites, custom software, automation, and IT infrastructure for businesses.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

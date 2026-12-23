/** @type {import("next").NextConfig} */
const nextConfig = {
  // Stage 1: the old Framer-export rewrites ("/" -> "/index.html") were removed
  // so the real Next.js homepage and routes are served.
  // Embedded-media fallback: Stages 3-11 images/videos could not be pushed
  // as binaries (text-only snapshot route), so they are embedded as base64
  // modules and served by app/media/[...path]/route.ts. afterFiles rewrites
  // run only when the real public file is absent, so uploading the real
  // binaries later takes over automatically.
  async rewrites() {
    return {
      afterFiles: [
        { source: "/images/cutouts/:file", destination: "/media/images/cutouts/:file" },
        { source: "/images/products/:file", destination: "/media/images/products/:file" },
        { source: "/images/services/:file", destination: "/media/images/services/:file" },
        { source: "/images/coverage-office-wifi.webp", destination: "/media/images/coverage-office-wifi.webp" },
        { source: "/images/everything-connected-desk.webp", destination: "/media/images/everything-connected-desk.webp" },
        { source: "/images/secured-supported-monitoring.webp", destination: "/media/images/secured-supported-monitoring.webp" },
        { source: "/videos/services/:file", destination: "/media/videos/services/:file" },
        { source: "/images/nodedesk/:file", destination: "/media/images/nodedesk/:file" },
        { source: "/og-image.png", destination: "/media/og-image.png" },
      ],
    };
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
  },
};

export default nextConfig;

/** @type {import("next").NextConfig} */
const nextConfig = {
  // Stage 1: the old Framer-export rewrites ("/" -> "/index.html") were removed
  // so the real Next.js homepage and routes are served.
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
  },
};

export default nextConfig;

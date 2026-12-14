/** @type {import("next").NextConfig} */
const nextConfig = {
  // The pages are files, not routes. beforeFiles runs ahead of Next's own
  // routing, so a request for /about is answered by the copy of /about
  // rather than by the placeholder page.
  async rewrites() {
    return {
      beforeFiles: [
              {
                      "source": "/",
                      "destination": "/index.html"
              },
              {
                      "source": "/blog",
                      "destination": "/blog/index.html"
              },
              {
                      "source": "/blog/",
                      "destination": "/blog/index.html"
              },
              {
                      "source": "/legal-pages/privacy-policy",
                      "destination": "/legal-pages/privacy-policy/index.html"
              },
              {
                      "source": "/legal-pages/privacy-policy/",
                      "destination": "/legal-pages/privacy-policy/index.html"
              }
      ],
    }
  },
}

export default nextConfig

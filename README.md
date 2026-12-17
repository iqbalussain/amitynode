# Amity Node

The Amity Node website, built with Next.js and deployed to Cloudflare Workers
using OpenNext.

## Development

```bash
npm ci
npm run dev
```

## Blog content

The `/blog` listing and `/blog/[slug]` articles read published posts from the
Sanity project configured in `lib/sanity.ts`. The standalone Sanity Studio is
in the sibling `amitynode-blog/` folder:

```bash
cd ..\amitynode-blog
npm run dev
```

Create a **Post** in the Studio, choose Blog, News, or Update, fill in its
required fields, then publish it. Published posts appear on the website without
a Sanity API token. Optional `NEXT_PUBLIC_SANITY_PROJECT_ID` and
`NEXT_PUBLIC_SANITY_DATASET` variables can override the project defaults.

## Build and deploy

```bash
npm run build
npm run deploy
```

The exported pages in `public/` are served through rewrites in
`next.config.mjs`. `npm run deploy` builds the OpenNext Worker before deploying
it with Wrangler.

## Formatting

Run `npm run format` to format project-owned source, HTML, and search metadata,
or `npm run format:check` to verify formatting. Vendored Framer runtime bundles
and the generated service worker are excluded.

## Ownership and third-party notices

Original Amity Node content and project-authored work are copyright © 2026
Amity Node. Authored, designed, and developed by Seyed Ussain Iqbal. See
`LICENSE` for the scope of this notice.

Third-party packages, fonts, media, and Framer-generated runtime code are not
covered by the Amity Node notice. Their respective owners retain their rights,
and their original license terms apply.

Contact: [seyed@amitynode.com](mailto:seyed@amitynode.com).

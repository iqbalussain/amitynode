# Amity Node

The Amity Node website, built with Next.js and deployed to Cloudflare Workers
using OpenNext.

## Development

```bash
npm ci
npm run dev
```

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

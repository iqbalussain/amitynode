# Amity Node Blog — Sanity Guide

Your blog is powered by **Sanity** (project `fnw958vd`, dataset `production`).
You write posts in the **Sanity Studio**, press **Publish**, and the article
appears on the website within about a minute — no code, no redeploy.

There are two folders, side by side:

| Folder | What it is |
|---|---|
| `amitynode-repo/` | The website (Next.js) — reads published posts from Sanity |
| `studio-amitynode-blog/` | The Studio (writing desk) — standalone, not inside the website |

## One-time setup (needs your Sanity login)

The Studio is already built and configured for your project. The only step
that needs you is logging in with the Sanity account that owns project
`fnw958vd`:

```bash
cd studio-amitynode-blog
npm install
npx sanity login
```

Choose the same login (Google / GitHub / email) you used when the project was
created. Nobody else can do this step for you, and you should never share
your password or a login token.

### CORS origins (one time, in Sanity Manage)

So the website and previews are allowed to read posts from the browser when
needed, add these origins:

1. Go to <https://www.sanity.io/manage> and open project **Amitynode blog**
   (`fnw958vd`).
2. **API → CORS Origins → Add CORS origin**, and add each of these
   (tick "Allow credentials" only if asked for preview/draft use):
   - `http://localhost:3000`
   - `http://localhost:3333`
   - `https://amitynode.com`
   - `https://www.amitynode.com`
   - your temporary preview domain, e.g. `https://amitynode.pitch-cress.workers.dev`
     (preview domains change — add the current one when you use a preview)
3. The same can be done from the Studio folder after login:
   `npx sanity cors add https://amitynode.com`

> Note: normal published-post reading on the live site happens on the server,
> so the blog works even before CORS is set. CORS matters for previews and
> any browser-side reading.

### Deploy the Studio (recommended, one time)

So you can write from any browser without running anything on your PC:

```bash
cd studio-amitynode-blog
npm run deploy
```

Pick a hostname when asked, for example `amitynode-blog` →
`https://amitynode-blog.sanity.studio`. Bookmark it. Only people you invite
to the Sanity project can log in and edit.

To invite someone later: Sanity Manage → project → **Members → Invite**.

## Writing your first post

1. Open the Studio (deployed URL above, or locally: `cd studio-amitynode-blog && npm run dev`, then <http://localhost:3333>).
2. First create yourself under **Authors** (name, photo, role, short bio) and
   any **Categories** you want (e.g. "Websites", "IT Support", "News").
3. Go to **Posts → Create new**:
   - **Title** and **Slug** (click *Generate* — this becomes
     `amitynode.com/blog/your-slug`)
   - **Section**: Blog / News / Update
   - **Excerpt**: 1–2 sentence summary shown on cards and Google
   - **Main image** + alternative text (describe the image)
   - **Author**, **Categories**, **Tags**
   - **Published at**: now, or a future date to schedule it
   - **Featured**: tick to pin it large at the top of the blog page
   - **Body**: write with headings (Heading 2/3 become the table of
     contents), images, code blocks and callouts from the **+** insert menu
   - **SEO tab** (optional): custom Google title/description
4. Press **Publish**. Within ~60 seconds it appears on `/blog`, on the
   homepage "Latest insights", and in the sitemap.

Drafts are never visible on the website. A future *Published at* date keeps a
published post hidden until that time.

### Sample draft (optional)

`studio-amitynode-blog/sample-draft-post.ndjson` is a clearly labelled sample
**draft** showing every field filled in. To import it after login:

```bash
cd studio-amitynode-blog
npx sanity dataset import sample-draft-post.ndjson production
```

Then edit it into a real article or delete it. It will not appear on the
website while it is a draft.

## How the website uses Sanity

- Blog index (`/blog`): search, section + category filters, featured post,
  reading time, honest "Articles coming soon" empty state when there are no
  posts yet.
- Article page (`/blog/<slug>`): table of contents from headings, author,
  share buttons (WhatsApp / LinkedIn / X / copy link), related articles,
  previous/next, SEO + Open Graph metadata and Article structured data.
- Pages refresh automatically (ISR, 60 seconds) after you publish.
- Environment variables (optional — defaults already point at your project):
  `NEXT_PUBLIC_SANITY_PROJECT_ID=fnw958vd`,
  `NEXT_PUBLIC_SANITY_DATASET=production`.

## Suggested next step

Add a **publish webhook** so new posts appear instantly instead of within a
minute: Sanity Manage → API → Webhooks → create a webhook on publish that
calls the website's revalidation endpoint (this needs a small endpoint added
to the site first — ask Muse and it can be set up). A Sanity Function that
sends you a WhatsApp/email notification when a post is published is another
option. Only if you want it — the blog works fully without either.

## Viewing a post before publishing

Open any post in Studio (studio.amitynode.com) and tap the **View blog** tab
(next to Edit). It shows the article exactly as readers will see it — cover
image, table of contents, headings, images and callouts — even while it is
still a draft. The black bar at the top also has **View on website** for
posts that are already published.

## Adding images, graphics and vectors

- **Cover image:** fill in **Main image** on the post (1200×630 works best).
  Drag the hotspot circle onto the important part, and always write the
  alternative text.
- **Inside the article:** click in the Body where the image should go, press
  **+** (insert) → **Image**, upload, then add alternative text and a caption.
  Diagrams and vector-style graphics (PNG/SVG-style artwork) work well at
  1200×800.
- **Callouts:** Body → **+** → **Callout** for tips/notes that should stand out.
- The first 3 drafts already include a cover plus two branded diagrams each
  as examples to copy.

## Languages — write once, Muse translates

Every blog post is readable in **English, Tamil, Malayalam and Arabic**.
Readers pick with the language selector on the blog pages; on a first visit
the site auto-selects from their browser language and location, and their
choice is remembered.

**You never write a post 4 times.** Write it once — in English or Tamil,
whichever is easier — save it as a draft in Studio (or send the text/topic
to Muse), and Muse translates it into the other three languages and fills
the **Tamil / Malayalam / Arabic** tabs on the post for you. Review all four
in the View blog tab, then publish once.

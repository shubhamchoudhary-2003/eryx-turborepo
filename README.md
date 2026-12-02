# Eryx Innovations Lab — Next.js + Sanity

A Next.js 15 (app router) site for **eryxinnovationslab.com**, with an embedded Sanity Studio at `/studio`.

## Stack

- **Next 15** (app router, RSC) + **React 19**
- **Sanity 4** — content lake + Studio embedded at `/studio`
- **Portable Text** for rich text (`@portabletext/react`)
- **Tailwind v4** with brand tokens as CSS variables — see [DESIGN.md](DESIGN.md)
- **Lenis** smooth scroll
- **Block-based pages** — Hero / ServicesGrid / WorkGrid / ProcessSteps / Stack / TrustedBy / Testimonial / PricingTable / CTA / RichText / Media / BlogList

## Quick start

```bash
cp .env.example .env.local   # fill in SANITY_API_WRITE_TOKEN
yarn install
yarn dev                     # site on :3000, Studio on :3000/studio
```

Sanity project `n274ftfu`, dataset `production`. Studio access is governed by your
Sanity account — invite editors at <https://sanity.io/manage>.

**The dataset starts empty.** `/` renders whichever `page` document has the slug
`home`; until one exists and is published, the site root shows a panel pointing
at the Studio. Create content there first.

## Environment

| Variable | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | client + server | `n274ftfu` |
| `NEXT_PUBLIC_SANITY_DATASET` | client + server | `production` |
| `NEXT_PUBLIC_SANITY_API_VERSION` | client + server | GROQ API date, defaults to `2024-10-01` |
| `SANITY_API_WRITE_TOKEN` | **server only** | Lets `/api/contact` create `submission` documents |
| `NEXT_PUBLIC_SERVER_URL` | client + server | Absolute URLs in sitemap, feed, OG |

## Routes

| Path | Source | Notes |
|---|---|---|
| `/` | `app/(frontend)/page.tsx` | Renders `page` with slug `home` via BlockRenderer |
| `/services` | `services/page.tsx` | Lists `service` documents, ordered by `number` |
| `/work` | `work/page.tsx` | Grid of case studies |
| `/work/[slug]` | `work/[slug]/page.tsx` | Individual case study |
| `/process` | `process/page.tsx` | Static 4-step timeline |
| `/about` | `about/page.tsx` | Stats + team grid |
| `/pricing` | `pricing/page.tsx` | `pricingPlan` documents |
| `/blog` | `blog/page.tsx` | Filterable by `?cat=` / `?tag=` |
| `/blog/[slug]` | `blog/[slug]/page.tsx` | Portable Text post |
| `/contact` | `contact/page.tsx` | Posts to `/api/contact` |
| `/[...slug]` | `[...slug]/page.tsx` | Catch-all for editor-created pages |
| `/sitemap.xml` `/robots.txt` `/feed.xml` | route handlers | Auto-generated |
| `/api/og` | route handler | Dynamic OG images |
| `/api/contact` | route handler | Writes a `submission` document |
| `/studio` | `(studio)` group | Embedded Sanity Studio |

## Content model

Documents live in `src/sanity/schema/documents/`, page blocks in
`src/sanity/schema/objects/blocks.ts`, and the three former globals
(`siteSettings`, `header`, `footer`) in `src/sanity/schema/singletons/`.
Singletons are pinned under **Settings** in `src/sanity/structure.ts`.

All GROQ lives in `src/sanity/queries.ts`. Two projection conventions keep the
React components simple: slugs are flattened with `"slug": slug.current`, and
references are dereferenced inline so block components stay synchronous.

## Caching

Pages read the **published** perspective and revalidate every 60 seconds
(`REVALIDATE` in `src/sanity/env.ts`). Drafts stay in the Studio and never reach
the site. For instant publishes, add a `/api/revalidate` webhook.

## Keyboard shortcuts (global)

`g h` Home · `g s` Services · `g w` Work · `g o` Process · `g a` About · `g p` Pricing · `g b` Blog · `g c` Contact · `/` jump to blog · `?` help · `esc` close

## Project structure

```
eryx-app/
├── sanity.config.ts       ← Studio config, basePath /studio
├── sanity.cli.ts
├── src/
│   ├── app/
│   │   ├── (frontend)/    ← public site (Tailwind)
│   │   └── (studio)/      ← embedded Studio, own root layout, no Tailwind
│   ├── sanity/
│   │   ├── schema/        ← documents, singletons, block + shared objects
│   │   ├── queries.ts     ← all GROQ
│   │   ├── client.ts      ← read client + sanityFetch
│   │   ├── writeClient.ts ← server-only, token-backed
│   │   ├── image.ts       ← urlFor helper
│   │   ├── portableText.tsx
│   │   └── structure.ts   ← Studio desk structure
│   └── components/        ← Nav, Footer, BrandMark, Keybinds, BlockRenderer + per-block React
└── package.json
```

## Deployment

Vercel. Set the four env vars above in the project settings — `SANITY_API_WRITE_TOKEN`
must be server-only (do not prefix it with `NEXT_PUBLIC_`). Media is served from
`cdn.sanity.io`, so there is nothing to persist on the host.

## Next steps

- `yarn typegen` to generate types from the schema and replace the `any` props.
- `/api/revalidate` webhook so publishing updates the site immediately.
- Bring the Tweaks panel over as a `<ThemeProvider>` driven by `siteSettings.theme`.

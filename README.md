# Eryx Innovations Lab — Next.js + Payload CMS

A production-ready Next.js 15 (app router) + Payload CMS 3 monorepo for **eryxinnovationslab.com**, ported from the HTML prototype.

## Stack

- **Next 15** (app router, RSC) + **React 19**
- **Payload 3** (Postgres, Lexical rich text)
- **Tailwind v4** with brand tokens as CSS variables
- **Lenis** smooth scroll + **Framer Motion** for transitions
- **Plugins:** SEO, Form Builder, Nested Docs
- **i18n:** EN + HI via Payload localization
- **Block-based pages** — Hero / ServicesGrid / WorkGrid / Testimonial / Pricing / CTA / RichText / Media / BlogList

## Quick start

```bash
cd eryx-app
cp .env.example .env       # fill in DATABASE_URI + PAYLOAD_SECRET
pnpm install
pnpm dev                   # frontend on :3000, admin on :3000/admin
pnpm seed                  # sample content + admin user
```

Default admin: `shubham@eryxinnovationslab.com` / `changeme123` — change immediately.

## Routes

| Path | Source | Notes |
|---|---|---|
| `/` | `app/(frontend)/page.tsx` | Renders Page slug=home via BlockRenderer |
| `/services` | `services/page.tsx` | Lists `services` collection |
| `/work` | `work/page.tsx` | Grid of case studies |
| `/work/[slug]` | `work/[slug]/page.tsx` | Individual case study |
| `/process` | `process/page.tsx` | Static 5-step timeline |
| `/about` | `about/page.tsx` | Story + team grid |
| `/pricing` | `pricing/page.tsx` | Plans + FAQ |
| `/blog` | `blog/page.tsx` | Filterable by `?cat=` / `?tag=` |
| `/blog/[slug]` | `blog/[slug]/page.tsx` | Lexical-rendered post |
| `/contact` | `contact/page.tsx` | Form Builder–backed intake |
| `/[...slug]` | `[...slug]/page.tsx` | Catch-all for editor-created pages |
| `/sitemap.xml` `/robots.txt` `/feed.xml` | API routes | Auto-generated |
| `/api/og` | API route | Dynamic OG images |
| `/admin` | `(payload)` group | Payload admin |

## Keyboard shortcuts (global)

`g h` Home · `g s` Services · `g w` Work · `g o` Process · `g a` About · `g p` Pricing · `g b` Blog · `g c` Contact · `/` jump to blog · `?` help · `esc` close

## Project structure

```
eryx-app/
├── src/
│   ├── app/
│   │   ├── (frontend)/   ← public site (Tailwind-only)
│   │   └── (payload)/    ← admin + REST + GraphQL
│   ├── collections/      ← Users, Media, Pages, Services, CaseStudies, Posts, Categories, Tags, Testimonials, PricingPlans, TeamMembers
│   ├── globals/          ← SiteSettings, Header, Footer
│   ├── blocks/           ← Payload block definitions
│   ├── components/       ← Nav, Footer, BrandMark, Keybinds, BlockRenderer + per-block React
│   ├── access/           ← role-based access helpers
│   ├── seed/             ← `pnpm seed`
│   └── payload.config.ts
└── package.json
```

## Roles

- **admin** — full access, manages users
- **editor** — creates/updates content, no user management
- **author** — creates posts; can only edit their own

## Deployment

Vercel (frontend) + Neon Postgres + Vercel Blob for media.

1. Push to GitHub, import into Vercel.
2. Env: `DATABASE_URI`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL`.
3. Add Neon Postgres.
4. Swap `Media` upload to `@payloadcms/storage-vercel-blob` — disk uploads do not persist on Vercel.

## Next steps

- Wire Form Builder afterChange hook to send submissions via Resend.
- `pnpm payload generate:types` for `payload-types.ts`.
- Localize content per-locale via admin (`?locale=hi`).
- Bring the Tweaks panel over as a `<ThemeProvider>` driven by `siteSettings.theme`.

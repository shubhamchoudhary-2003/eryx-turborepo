# Design system & SEO

The site follows the [designcraft](https://getartcraft.com/apps/designcraft) look: hairline grid, square corners, heavy Archivo headlines, and Geist Mono labels in uppercase with wide letter spacing. It sits on a light palette with navy ink and the logo's red, green and blue.

## Colours

Every colour is a token in the **Brand palette** block at the top of `src/app/(frontend)/globals.css`. Components only reference tokens, so changing a value there re-themes the whole site.

| Token | Value | Used for |
|---|---|---|
| `--color-paper` | `#f6f7fb` | Page background |
| `--color-paper-2` | `#eceff6` | Recessed bands |
| `--color-card` | `#ffffff` | Cards, inputs |
| `--color-ink` | `#0f1a3a` | Navy: primary buttons, feature bands, footer |
| `--color-body` | `#0f1a3a` | Body copy, headlines |
| `--color-muted` | `#5a6383` | Labels, meta |
| `--color-accent` | `#d71920` | Highlight words, links |
| `--color-accent-light` | `#ff6b70` | Accent on navy bands |
| `--color-red` / `-green` / `-blue` | `#ed1c24` / `#5aa83a` / `#3b5ba9` | Logo motif |

Rules:

- Keep text at 4.5:1 contrast or better. The comment above the tokens lists the measured ratios.
- Do not name colours `r`, `g`, `b`, `t`, `l`, `x` or `y`. Tailwind would read `border-r` as a red border colour.
- Text on `bg-ink` uses the `text-on-ink*` tokens.

## Type

| Class | Font | Use |
|---|---|---|
| `.t-display`, `.t-h1`, `.t-h2`, `.t-h3` | Archivo 600–700, tight tracking | Headlines |
| `.t-lead`, `.t-body`, `.t-small` | Inter | Copy |
| `.t-eyebrow`, `.t-meta` | Geist Mono, uppercase, 0.16–0.18em | Labels, `01 / SECTION` eyebrows |

The `t-*` classes set their colour at zero specificity, so any `text-*` utility overrides it.

## Components

- `.btn .btn-primary` is a navy button. `.btn-secondary` is outlined. `.btn-on-ink` is for use on navy bands. Buttons go full width below 640px.
- `.rule`, `.rule-t`, `.rule-b` and `.rule-interactive` are 1px hairlines.
- `.shell` is the page container. Its side padding is 48px, then 28px, then 16px on phones.
- Header (`Nav.tsx`): grid cells and a breadcrumb sub-bar. Below `lg`, `MobileMenu.tsx` shows a full-screen menu.

## SEO / structured data

All JSON-LD is built in `src/sanity/seo.tsx` and linked through stable `@id`s.

| Page | Graph |
|---|---|
| Every page (layout) | `Organization` + `ProfessionalService`, `WebSite` |
| `/` and CMS pages | `WebPage`, plus `FAQPage` from any FAQ blocks |
| `/services` | `WebPage`, `BreadcrumbList`, `OfferCatalog` of `Service` |
| `/work/[slug]` | `Article` (case study), `BreadcrumbList` |
| `/blog/[slug]` | `BlogPosting`, `BreadcrumbList`, `FAQPage` |
| `/about`, `/contact`, other static pages | `AboutPage` / `ContactPage` / `WebPage` + breadcrumbs |

The square logo for Google lives at `public/logo.png`. Only mark up content that is visible on the page; Google penalises structured data that isn't.

## AI discovery

- `robots.txt` explicitly allows the major AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended and others).
- `/llms.txt` is an index of every page, and `/llms-full.txt` is the full corpus in Markdown.
- Add `.md` to any URL, or send `Accept: text/markdown`, to get that page as Markdown.

## Checks after deploying

1. Run the [Rich Results Test](https://search.google.com/test/rich-results) on the homepage, `/services` and one case study.
2. Submit `/sitemap.xml` in Google Search Console.
3. Make sure the homepage's `seo.metaTitle` and `seo.metaDescription` in the Studio mention Medusa.

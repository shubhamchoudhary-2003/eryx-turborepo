/**
 * Seeds the Sanity dataset with the content that used to live in Payload's
 * `src/seed/index.ts`.
 *
 *   yarn seed              # idempotent upsert (createOrReplace)
 *   yarn seed --fresh      # delete every seeded type first, then upsert
 *
 * Every document gets a deterministic `_id`, and every array item a
 * deterministic `_key`, so re-running produces byte-identical documents rather
 * than duplicates. Documents are created without a `drafts.` prefix, which
 * means they are published immediately.
 *
 * Requires SANITY_API_WRITE_TOKEN — the npm script loads .env.local for you.
 */
import { createClient } from '@sanity/client';

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
const token = process.env.SANITY_API_WRITE_TOKEN;

if (!projectId || !dataset) {
  throw new Error('Missing NEXT_PUBLIC_SANITY_PROJECT_ID / NEXT_PUBLIC_SANITY_DATASET.');
}
if (!token && !process.argv.includes('--print')) {
  throw new Error('Missing SANITY_API_WRITE_TOKEN — needed to write documents.');
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2024-10-01',
  token,
  useCdn: false,
});

const FRESH = process.argv.includes('--fresh');
/**
 * Emit the mutation payload to stdout instead of writing. Useful for
 * inspecting a seed before it lands, and as an escape hatch in environments
 * where Node cannot resolve the API host but curl can:
 *
 *   yarn seed --print > seed.json
 *   curl -X POST -H "Authorization: Bearer $TOKEN" \
 *        -H 'Content-Type: application/json' -d @seed.json \
 *        "https://<project>.api.sanity.io/v2024-10-01/data/mutate/production"
 */
const PRINT = process.argv.includes('--print');

// ---------- Portable Text helpers (replacing the Lexical builders) ----------

/** Deterministic keys: same input order → same keys on every run. */
function keyer(prefix: string) {
  let n = 0;
  return () => `${prefix}${(n++).toString(36)}`;
}

function span(text: string, key: string) {
  return { _type: 'span', _key: key, text, marks: [] as string[] };
}

function body(parts: Array<{ style?: string; text: string; listItem?: 'bullet' }>) {
  const k = keyer('b');
  const s = keyer('s');
  return parts.map((part) => ({
    _type: 'block',
    _key: k(),
    style: part.style || 'normal',
    markDefs: [],
    ...(part.listItem ? { listItem: part.listItem, level: 1 } : {}),
    children: [span(part.text, s())],
  }));
}

const p = (text: string) => ({ text });

/** Standalone rich-text blocks that live alongside paragraphs. */
const callout = (tone: string, title: string, text: string, key: string) => ({
  _type: 'callout',
  _key: key,
  tone,
  title,
  body: body([p(text)]),
});
const codeBlock = (key: string, language: string, filename: string, code: string) => ({
  _type: 'codeBlock',
  _key: key,
  language,
  filename,
  code,
});
const pullQuote = (key: string, quote: string, attribution?: string) => ({
  _type: 'pullQuote',
  _key: key,
  quote,
  ...(attribution ? { attribution } : {}),
});
const divider = (key: string, style = 'asterisk') => ({ _type: 'divider', _key: key, style });
const h = (level: number, text: string) => ({ style: `h${level}`, text });
const ul = (items: string[]) => items.map((text) => ({ text, listItem: 'bullet' as const }));

// ---------- Small object builders ----------

const slug = (current: string) => ({ _type: 'slug', current });
const ref = (_ref: string) => ({ _type: 'reference', _ref });

function keyed<T extends Record<string, unknown>>(type: string, items: T[], prefix: string) {
  return items.map((item, i) => ({ _type: type, _key: `${prefix}${i}`, ...item }));
}

const labels = (values: string[], prefix: string) =>
  keyed('labelItem', values.map((label) => ({ label })), prefix);

// ---------- Content ----------

const AUTHORS = [
  {
    _id: 'author-shubham-verma',
    name: 'Shubham Verma',
    email: 'shubham@eryxinnovationslab.com',
    bio: 'Ex-agency. Builds the hard parts — payments, performance, infra.',
  },
  {
    _id: 'author-ananya-iyer',
    name: 'Ananya Iyer',
    email: 'ananya@eryxinnovationslab.com',
    bio: 'Type, motion, systems. Previously at a fintech you have heard of.',
  },
  {
    _id: 'author-rahul-mehta',
    name: 'Rahul Mehta',
    email: 'rahul@eryxinnovationslab.com',
    bio: 'Backend, queues, observability. Wrote half our internal libraries.',
  },
];

const CATEGORIES = [
  { _id: 'category-engineering', title: 'Engineering', slug: 'engineering' },
  { _id: 'category-design', title: 'Design', slug: 'design' },
  { _id: 'category-studio', title: 'Studio', slug: 'studio' },
];

const TAGS = [
  { _id: 'tag-hydrogen', title: 'Hydrogen', slug: 'hydrogen' },
  { _id: 'tag-payload', title: 'Payload', slug: 'payload' },
  { _id: 'tag-performance', title: 'Performance', slug: 'performance' },
  { _id: 'tag-process', title: 'Process', slug: 'process' },
  { _id: 'tag-design-systems', title: 'Design Systems', slug: 'design-systems' },
];

const TEAM = [
  {
    _id: 'team-shubham-verma',
    name: 'Shubham Verma',
    role: 'Founder, Engineering',
    bio: 'Ex-agency. Builds the hard parts — payments, performance, infra.',
    order: 0,
  },
  {
    _id: 'team-ananya-iyer',
    name: 'Ananya Iyer',
    role: 'Design Lead',
    bio: 'Type, motion, systems. Previously at a fintech you have heard of.',
    order: 1,
  },
  {
    _id: 'team-rahul-mehta',
    name: 'Rahul Mehta',
    role: 'Senior Engineer',
    bio: 'Backend, queues, observability. Wrote half our internal libraries.',
    order: 2,
  },
  {
    _id: 'team-priya-shah',
    name: 'Priya Shah',
    role: 'Product Engineer',
    bio: 'Full-stack TypeScript. Owns the design-to-prod pipeline.',
    order: 3,
  },
  {
    _id: 'team-devika-rao',
    name: 'Devika Rao',
    role: 'Operations',
    bio: 'Keeps projects on rails. Runs discovery sprints.',
    order: 4,
  },
];

const SERVICES = [
  {
    _id: 'service-e-commerce',
    number: '01',
    title: 'E-commerce',
    slug: 'e-commerce',
    description: 'Medusa.js storefronts, B2B portals, custom checkout, multi-region.',
    pattern: ['', 'R', 'G', '', '', 'B'],
    capabilities: ['Medusa.js', 'B2B portals', 'Custom checkout', 'Multi-region'],
  },
  {
    _id: 'service-web-applications',
    number: '02',
    title: 'Web applications',
    slug: 'web-applications',
    description: 'Next.js, React, TypeScript. SaaS dashboards, marketplaces, internal tools.',
    pattern: ['R', '', '', 'G', 'B', ''],
    capabilities: ['Next.js + React', 'TypeScript end-to-end', 'SaaS dashboards', 'Marketplaces'],
  },
  {
    _id: 'service-ai-systems',
    number: '03',
    title: 'AI systems',
    slug: 'ai-systems',
    description: 'Agents, RAG, OpenAI/Anthropic integrations, custom workflow tools.',
    pattern: ['', 'R', '', 'G', 'B', ''],
    capabilities: ['Agent orchestration', 'RAG pipelines', 'OpenAI / Anthropic', 'Custom workflow tools'],
  },
  {
    _id: 'service-admin-cms',
    number: '04',
    title: 'Admin & CMS',
    slug: 'admin-cms',
    description: 'Sanity, Payload, custom dashboards. Where ops teams actually want to live.',
    pattern: ['G', '', 'R', '', '', 'B'],
    capabilities: ['Sanity Studio', 'Payload CMS', 'Custom dashboards', 'Editor UX'],
  },
  {
    _id: 'service-plugins-modules',
    number: '05',
    title: 'Plugins & modules',
    slug: 'plugins-modules',
    description: 'Open-source Medusa modules, integrations, payment & shipping providers.',
    pattern: ['', 'B', 'R', '', 'G', ''],
    capabilities: ['Medusa modules', 'Payment providers', 'Shipping providers', 'Integrations'],
  },
  {
    _id: 'service-design-systems',
    number: '06',
    title: 'Design systems',
    slug: 'design-systems',
    description: 'Tokens, components, Figma libraries. Stop rebuilding the same button.',
    pattern: ['R', 'G', '', 'B', '', ''],
    capabilities: ['Design tokens', 'React components', 'Figma libraries', 'Storybook + a11y'],
  },
];

const CASE_STUDIES = [
  {
    _id: 'case-oemline',
    slug: 'oemline',
    title: 'Oemline',
    client: 'Oemline B.V.',
    year: 2025,
    url: 'https://oemline.eu',
    category: 'E-COMM',
    scope: 'Headless storefront',
    timeline: '14 weeks',
    tagline: 'FEATURED · 2025',
    summary: 'Headless commerce rebuild on Hydrogen — doubled time-to-market.',
    accentColor: '#3B5BA9',
    tags: ['Hydrogen', 'Commerce', 'Performance'],
    metrics: [
      { label: 'LCP improvement', value: '−68%' },
      { label: 'Time-to-market', value: '2× faster' },
      { label: 'Conversion lift', value: '+22%' },
    ],
    brief:
      "Oemline's legacy storefront ran on a stitched-together Magento + custom middleware stack. Page launches took weeks; LCP on PDP averaged 4.8s. They needed a rebuild that marketing could actually operate.",
    bodyParts: [
      h(2, 'The challenge'),
      p(
        "Oemline's legacy storefront ran on a stitched-together Magento + custom middleware stack. Page launches took weeks; LCP on PDP averaged 4.8s.",
      ),
      h(2, 'What we built'),
      p(
        'A Hydrogen-based storefront on Shopify, with a typed schema layer in between for catalog enrichment and B2B pricing.',
      ),
      ...ul([
        'Edge-rendered PDP and PLP',
        'Custom B2B checkout with NET-30 terms',
        'Catalog enrichment pipeline (Postgres + cron jobs)',
        'A11y audit + perf budget in CI',
      ]),
      h(2, 'Outcome'),
      p(
        'LCP under 1.6s on PDP. Marketing ships campaigns the same day. The team went from 6 → 2 engineers needed to keep the site live.',
      ),
    ],
  },
  {
    _id: 'case-fielder',
    slug: 'fielder',
    title: 'Fielder',
    client: 'Fielder Sports',
    year: 2025,
    url: 'https://fielder.app',
    category: 'B2B',
    scope: 'Fixtures platform',
    timeline: '10 weeks',
    tagline: '2025',
    summary: 'B2B fixtures platform for cricket academies.',
    accentColor: '#58B948',
    tags: ['B2B', 'Next.js', 'Realtime'],
    metrics: [
      { label: 'Academies onboarded', value: '40' },
      { label: 'Fixtures booked', value: '2,400+' },
      { label: 'NPS', value: '72' },
    ],
    brief:
      'Cricket academies were running fixtures over WhatsApp. Double-bookings, lost payments, no roster history. We replaced the spreadsheet with a calendar-first product.',
    bodyParts: [
      h(2, 'The challenge'),
      p(
        'Cricket academies were running fixtures over WhatsApp. Double-bookings, lost payments, no roster history.',
      ),
      h(2, 'Approach'),
      p(
        'We replaced the spreadsheet with a calendar-first Next.js app. Realtime via Pusher. Payments via Razorpay. Roster history via event sourcing.',
      ),
    ],
  },
  {
    _id: 'case-maple',
    slug: 'maple',
    title: 'Maple',
    client: 'Maple Health',
    year: 2024,
    url: 'https://maple.health',
    category: 'SAAS',
    scope: 'Patient intake',
    timeline: '8 weeks',
    tagline: '2024',
    summary: 'Patient intake redesigned end-to-end.',
    accentColor: '#E63946',
    tags: ['Health', 'Forms', 'A11y'],
    metrics: [
      { label: 'Form abandonment', value: '−54%' },
      { label: 'Avg completion', value: '3:20' },
      { label: 'A11y score', value: 'WCAG AA' },
    ],
    brief:
      'A 47-question intake form was killing conversion at the top of the funnel. Every question was mandated by someone, and no one owned the whole flow.',
    bodyParts: [
      h(2, 'The challenge'),
      p('A 47-question intake form was killing conversion at the top of the funnel.'),
      h(2, 'What we did'),
      p(
        'Redesigned as a conversational flow with conditional logic, autosave, and SMS-resume, built on a custom React renderer.',
      ),
    ],
  },
];

const TESTIMONIALS = [
  {
    _id: 'testimonial-oemline',
    quote:
      'Eryx ships like a senior in-house team. Transparent code, weekly demos, no surprises — we doubled our time-to-market on the rebuild.',
    authorName: 'Marketing & Tech Lead',
    company: 'Oemline B.V.',
    related: 'case-oemline',
  },
  {
    _id: 'testimonial-fielder',
    quote:
      'They told us to cut scope on week one. That conversation is why we shipped on time.',
    authorName: 'Founder',
    company: 'Fielder Sports',
    related: 'case-fielder',
  },
];

const PLANS = [
  {
    _id: 'plan-sprint',
    title: 'Sprint',
    subtitle: 'A focused 2-week burst',
    price: '$8k–18k',
    features: ['One clear deliverable', 'Daily Loom updates', 'Code in your repo', 'Async-first'],
    cta: { label: 'Book a sprint', href: '/contact' },
    featured: false,
    order: 0,
  },
  {
    _id: 'plan-build',
    title: 'Build',
    subtitle: '8–14 week engagement',
    price: '$60k–180k',
    priceNote: 'Most projects',
    features: ['Discovery + design + ship', 'Weekly demos', 'On-call after launch', 'Knowledge transfer'],
    cta: { label: 'Start a project', href: '/contact' },
    featured: true,
    order: 1,
  },
  {
    _id: 'plan-embed',
    title: 'Embed',
    subtitle: 'Senior team for 3+ months',
    price: 'From $24k/mo',
    features: ['Dedicated squad', 'Your tools, your standups', 'Roadmap ownership', 'Cancel any month'],
    cta: { label: 'Talk to us', href: '/contact' },
    featured: false,
    order: 2,
  },
];

const POSTS = [
  {
    _id: 'post-shipping-cadence-over-velocity',
    slug: 'shipping-cadence-over-velocity',
    title: 'Shipping cadence beats velocity',
    excerpt: 'Why we measure cadence — not story points — for every engagement.',
    publishedAt: '2026-03-12T09:00:00.000Z',
    categories: ['category-studio'],
    tags: ['tag-process'],
    authors: ['author-shubham-verma'],
    bodyParts: [
      p('Velocity measures how much you ship. Cadence measures how often.'),
      h(2, 'Why we shifted'),
      p(
        'On a 10-week build, a team shipping a small thing every two days outperforms a team shipping a big thing every two weeks — even when the second team’s "velocity" is higher on paper.',
      ),
      ...ul([
        'Smaller batches are reversible.',
        'Smaller batches keep stakeholders engaged.',
        'Smaller batches surface integration risk early.',
      ]),
      h(2, 'How we instrument it'),
      p(
        'We track time-since-last-merge per engineer per day. If it climbs past 36 hours, that is the standup topic.',
      ),
    ],
  },
  {
    _id: 'post-hydrogen-three-things',
    slug: 'hydrogen-three-things',
    title: 'Three things to fix before going live on Hydrogen',
    excerpt: 'Edge runtime gotchas, cart hydration, and the SEO trap most teams miss.',
    publishedAt: '2026-02-04T09:00:00.000Z',
    categories: ['category-engineering'],
    tags: ['tag-hydrogen', 'tag-performance'],
    authors: ['author-rahul-mehta'],
    extraBlocks: [
      callout(
        'warning',
        'Check this before you deploy',
        'All three of these only surface under production traffic. A local dev run will not catch any of them.',
        'hyd-callout',
      ),
      codeBlock(
        'hyd-code',
        'typescript',
        'app/root.tsx',
        `// Trim the cart cookie before it reaches the edge.\nexport function trimCart(cart: Cart): Cart {\n  return {\n    ...cart,\n    lines: cart.lines.map(({ attributes, ...line }) => line),\n  }\n}`,
      ),
      pullQuote(
        'hyd-quote',
        'Without a canonical sitemap, Google indexes your fallback shell.',
        'Rahul Mehta',
      ),
      divider('hyd-div'),
      callout(
        'sticky',
        'Rule of thumb',
        'If it only breaks in prod, put it in CI.',
        'hyd-sticky',
      ),
    ],
    bodyParts: [
      p('Hydrogen is fast — until you ship to prod and discover the three gotchas every team hits.'),
      h(2, '1. Cookie size on edge'),
      p(
        "Shopify's default cart cookie can balloon past Cloudflare's 4KB header limit when you add line-item attributes. Trim it before deploy.",
      ),
      h(2, '2. Cart hydration'),
      p('The default useCart hook re-fetches on every navigation. Pin it to a route segment, not the root layout.'),
      h(2, '3. The SEO trap'),
      p(
        'Hydrogen renders product pages on demand. Without a canonical sitemap.xml + Open Graph passthrough, Google indexes your fallback shell. We learned this once. Never again.',
      ),
    ],
  },
  {
    _id: 'post-block-based-pages',
    slug: 'block-based-pages-two-years-in',
    title: 'Block-based pages, two years in',
    excerpt: 'What works, what we changed, and what we would never do again.',
    publishedAt: '2025-12-18T09:00:00.000Z',
    categories: ['category-engineering'],
    tags: ['tag-payload'],
    authors: ['author-shubham-verma'],
    bodyParts: [
      p('We have shipped six sites on a block-based pages model. Here is what we got right and wrong.'),
      h(2, 'What works'),
      ...ul([
        'One Page document type. Many block types.',
        'Preview on every block.',
        'Every block is a vetted React component.',
      ]),
      h(2, 'What we changed'),
      p(
        'We stopped letting editors create blocks ad-hoc. Marketing has a menu, not a paintbox.',
      ),
    ],
  },
  {
    _id: 'post-design-tokens-not-themes',
    slug: 'design-tokens-not-themes',
    title: 'Design tokens, not themes',
    excerpt: 'A small rant about why "dark mode toggle" is the wrong abstraction.',
    publishedAt: '2025-11-02T09:00:00.000Z',
    categories: ['category-design'],
    tags: ['tag-design-systems'],
    authors: ['author-ananya-iyer'],
    bodyParts: [
      p(
        '"Dark mode" is a feature flag for a single token: the surface color. Everything downstream — borders, text, accents — should derive from that, not be re-themed.',
      ),
      h(2, 'A token is a contract'),
      p('A theme is a substitution. Tokens scale; theme substitutions break the moment you add a third surface.'),
    ],
  },
];

// ---------- Document builders ----------

function buildDocs() {
  const docs: any[] = [];

  for (const a of AUTHORS) {
    docs.push({ _id: a._id, _type: 'author', name: a.name, email: a.email, bio: a.bio });
  }

  for (const c of CATEGORIES) {
    docs.push({ _id: c._id, _type: 'category', title: c.title, slug: slug(c.slug) });
  }

  for (const t of TAGS) {
    docs.push({ _id: t._id, _type: 'tag', title: t.title, slug: slug(t.slug) });
  }

  for (const m of TEAM) {
    docs.push({
      _id: m._id,
      _type: 'teamMember',
      name: m.name,
      role: m.role,
      bio: m.bio,
      order: m.order,
    });
  }

  for (const s of SERVICES) {
    docs.push({
      _id: s._id,
      _type: 'service',
      number: s.number,
      title: s.title,
      slug: slug(s.slug),
      description: s.description,
      pattern: s.pattern,
      capabilities: labels(s.capabilities, `${s._id}-cap-`),
      deliverables: labels(s.capabilities, `${s._id}-del-`),
      seo: {
        _type: 'seo',
        metaTitle: s.title,
        metaDescription: s.description,
      },
    });
  }

  for (const cs of CASE_STUDIES) {
    docs.push({
      _id: cs._id,
      _type: 'caseStudy',
      title: cs.title,
      slug: slug(cs.slug),
      client: cs.client,
      year: cs.year,
      url: cs.url,
      category: cs.category,
      scope: cs.scope,
      timeline: cs.timeline,
      tagline: cs.tagline,
      summary: cs.summary,
      brief: cs.brief,
      accentColor: cs.accentColor,
      tags: labels(cs.tags, `${cs._id}-tag-`),
      metrics: keyed('metric', cs.metrics, `${cs._id}-m-`),
      body: [
        {
          _type: 'richText',
          _key: `${cs._id}-rt-0`,
          content: body(cs.bodyParts),
        },
      ],
      seo: {
        _type: 'seo',
        metaTitle: `${cs.title} — ${cs.client} case study`,
        metaDescription: cs.summary,
      },
    });
  }

  for (const t of TESTIMONIALS) {
    docs.push({
      _id: t._id,
      _type: 'testimonial',
      quote: t.quote,
      authorName: t.authorName,
      company: t.company,
      related: ref(t.related),
    });
  }

  for (const pl of PLANS) {
    docs.push({
      _id: pl._id,
      _type: 'pricingPlan',
      title: pl.title,
      subtitle: pl.subtitle,
      price: pl.price,
      ...(pl.priceNote ? { priceNote: pl.priceNote } : {}),
      features: labels(pl.features, `${pl._id}-f-`),
      cta: { _type: 'ctaGroup', ...pl.cta },
      featured: pl.featured,
      order: pl.order,
    });
  }

  for (const post of POSTS) {
    docs.push({
      _id: post._id,
      _type: 'post',
      title: post.title,
      slug: slug(post.slug),
      excerpt: post.excerpt,
      publishedAt: post.publishedAt,
      body: post.extraBlocks
        ? [...body(post.bodyParts), ...post.extraBlocks]
        : body(post.bodyParts),
      authors: post.authors.map((id, i) => ({ ...ref(id), _key: `${post._id}-a-${i}` })),
      categories: post.categories.map((id, i) => ({ ...ref(id), _key: `${post._id}-c-${i}` })),
      tags: post.tags.map((id, i) => ({ ...ref(id), _key: `${post._id}-t-${i}` })),
      seo: {
        _type: 'seo',
        metaTitle: post.title,
        metaDescription: post.excerpt,
      },
    });
  }

  // ---------- Singletons ----------

  docs.push({
    _id: 'siteSettings',
    _type: 'siteSettings',
    siteName: 'Eryx Innovations Lab',
    tagline: 'Commerce and software that ships.',
    contactEmail: 'shubham@eryxinnovationslab.com',
    location: 'Faridabad → Worldwide',
    bookingNote: 'Booking projects · Q3 2026',
    socials: keyed(
      'link',
      [
        { label: 'GitHub', href: 'https://github.com' },
        { label: 'LinkedIn', href: 'https://linkedin.com' },
        { label: 'Twitter / X', href: 'https://twitter.com' },
      ],
      'social-',
    ),
    theme: { accent: '#E63946', ink: '#0E0E0E', paper: '#F4F1EA' },
  });

  docs.push({
    _id: 'header',
    _type: 'header',
    links: keyed(
      'numberedLink',
      [
        { number: '01', label: 'Services', href: '/services' },
        { number: '02', label: 'Work', href: '/work' },
        { number: '03', label: 'Process', href: '/process' },
        { number: '04', label: 'About', href: '/about' },
        { number: '05', label: 'Blog', href: '/blog' },
        { number: '06', label: 'Pricing', href: '/pricing' },
        { number: '07', label: 'Careers', href: '/careers' },
      ],
      'nav-',
    ),
    cta: { _type: 'ctaGroup', label: 'Contact', href: '/contact' },
  });

  docs.push({
    _id: 'footer',
    _type: 'footer',
    tagline:
      'A small studio of engineers and designers building commerce and software that ships.',
    columns: [
      {
        _type: 'footerColumn',
        _key: 'col-0',
        title: 'Resources',
        links: keyed(
          'link',
          [
            { label: 'Services', href: '/services' },
            { label: 'Work', href: '/work' },
            { label: 'Plugins', href: '/services#plugins-modules' },
            { label: 'Pricing', href: '/pricing' },
          ],
          'col0-',
        ),
      },
      {
        _type: 'footerColumn',
        _key: 'col-1',
        title: 'Company',
        links: keyed(
          'link',
          [
            { label: 'About', href: '/about' },
            { label: 'Process', href: '/process' },
            { label: 'Careers', href: '/careers' },
            { label: 'Field notes', href: '/blog' },
          ],
          'col1-',
        ),
      },
      {
        _type: 'footerColumn',
        _key: 'col-2',
        title: 'Social',
        links: keyed(
          'link',
          [
            { label: 'GitHub', href: 'https://github.com' },
            { label: 'LinkedIn', href: 'https://linkedin.com' },
            { label: 'Twitter / X', href: 'https://twitter.com' },
            { label: 'Dribbble', href: 'https://dribbble.com' },
          ],
          'col2-',
        ),
      },
    ],
    copyright: '© 2026 Eryx Innovations Lab · All rights reserved',
  });

  // ---------- Pages ----------

  docs.push({
    _id: 'page-home',
    _type: 'page',
    title: 'Home',
    slug: slug('home'),
    excerpt:
      'A small studio of engineers and designers building commerce and software that ships.',
    seo: {
      _type: 'seo',
      metaTitle: 'Eryx Innovations Lab — commerce and software that ships',
      metaDescription:
        'Eryx is a small studio of engineers and designers building production software for commerce, content and ops teams. Faridabad → Worldwide.',
    },
    layout: [
      {
        _type: 'hero',
        _key: 'home-hero',
        eyebrowTags: labels(['DIGITAL_AGENCY', 'EST_2021', 'FARIDABAD / GLOBAL'], 'hero-tag-'),
        title: 'We build commerce',
        titleEm: 'that actually ships.',
        subtitle:
          'Eryx is a small studio of engineers and designers building production software for commerce, content, and ops teams.',
        cta: {
          _type: 'heroCta',
          primaryLabel: 'Start a project',
          primaryHref: '/contact',
          secondaryLabel: 'See our work',
          secondaryHref: '/work',
        },
      },
      {
        _type: 'trustedBy',
        _key: 'home-trusted',
        label: 'TRUSTED BY ↳',
        logos: labels(
          ['Oemline', 'Fielder', 'Maple', 'SaySo', 'MarketHaus', '360Training', 'Helio'],
          'logo-',
        ),
      },
      {
        _type: 'servicesGrid',
        _key: 'home-services',
        eyebrowNum: '01',
        eyebrowLabel: 'Services',
        heading: 'What we build',
        services: SERVICES.map((s, i) => ({ ...ref(s._id), _key: `home-svc-${i}` })),
      },
      {
        _type: 'workGrid',
        _key: 'home-work',
        anchor: { _type: 'slug', current: 'work' },
        eyebrowNum: '02',
        eyebrowLabel: 'Selected Work',
        heading: 'Recent shipped',
        caseStudies: CASE_STUDIES.map((c, i) => ({ ...ref(c._id), _key: `home-cs-${i}` })),
      },
      {
        _type: 'processSteps',
        _key: 'home-process',
        eyebrowNum: '03',
        eyebrowLabel: 'Process',
        heading: 'How we ship',
        steps: keyed(
          'processStep',
          [
            { number: '01', title: 'Discover', description: '1 week — scope, audit, plan' },
            { number: '02', title: 'Design', description: '2 wk — wireframes → hi-fi' },
            { number: '03', title: 'Build', description: '4–8 wk — sprints, weekly demos' },
            { number: '04', title: 'Ship + iterate', description: 'ongoing — measure, improve' },
          ],
          'step-',
        ),
      },
      {
        _type: 'stats',
        _key: 'home-stats',
        eyebrowNum: '',
        eyebrowLabel: 'By the numbers',
        heading: 'Five years, counting.',
        background: 'ink',
        spacing: 'normal',
        items: keyed(
          'metric',
          [
            { value: '80+', label: 'Projects shipped' },
            { value: '5 yrs', label: 'Since 2021' },
            { value: '24h', label: 'Average reply time' },
            { value: '92%', label: 'Clients who return' },
          ],
          'home-stat-',
        ),
      },
      {
        _type: 'faq',
        _key: 'home-faq',
        eyebrowNum: '',
        eyebrowLabel: 'FAQ',
        heading: 'The questions we always get.',
        background: 'paperAlt',
        spacing: 'normal',
        items: [
          {
            _type: 'faqItem',
            _key: 'faq-0',
            question: 'How quickly can you start?',
            answer: body([
              p('Usually within two weeks. Discovery can often start sooner — it is one week of scoping and does not need the full team.'),
            ]),
          },
          {
            _type: 'faqItem',
            _key: 'faq-1',
            question: 'Who owns the code?',
            answer: body([
              p('You do, from the first commit. We work in your repository, on your infrastructure, with your accounts.'),
            ]),
          },
          {
            _type: 'faqItem',
            _key: 'faq-2',
            question: 'Do you work with existing teams?',
            answer: body([
              p('Often. The Embed engagement exists for exactly that — a senior squad in your standups, your tools, your roadmap.'),
            ]),
          },
          {
            _type: 'faqItem',
            _key: 'faq-3',
            question: 'What happens after launch?',
            answer: body([
              p('Thirty days of on-call is bundled into every build. After that it is a retainer or a clean handover, your call.'),
            ]),
          },
        ],
      },
      {
        _type: 'stack',
        _key: 'home-stack',
        eyebrowNum: '04',
        eyebrowLabel: 'Stack',
        label: 'WE WORK WITH',
        items: labels(
          [
            'Medusa',
            'Next.js',
            'Sanity',
            'TypeScript',
            'React',
            'Postgres',
            'Tailwind',
            'Node',
            'Bun',
            'Docker',
          ],
          'stack-',
        ),
      },
      {
        _type: 'testimonialBlock',
        _key: 'home-testimonial',
        eyebrowNum: '05',
        eyebrowLabel: 'Testimonial',
        testimonial: ref('testimonial-oemline'),
      },
      {
        _type: 'pricingTable',
        _key: 'home-pricing',
        anchor: { _type: 'slug', current: 'pricing' },
        eyebrowNum: '06',
        eyebrowLabel: 'Pricing',
        heading: 'Engagement models',
        plans: PLANS.map((p2, i) => ({ ...ref(p2._id), _key: `home-plan-${i}` })),
      },
      {
        _type: 'blogList',
        _key: 'home-blog',
        eyebrowNum: '07',
        eyebrowLabel: 'Field notes',
        heading: 'From the team',
        mode: 'latest',
        limit: 3,
      },
      {
        _type: 'cta',
        _key: 'home-cta',
        title: 'Got a',
        titleEm: 'project?',
        subtitle: "Tell us what you're building. We reply within 24h.",
        primaryLabel: 'Start a project',
        primaryHref: '/contact',
      },
    ],
  });

  docs.push({
    _id: 'page-studio',
    _type: 'page',
    title: 'Studio',
    slug: slug('studio-notes'),
    excerpt: 'How the studio works, who is in it, and what we care about.',
    seo: {
      _type: 'seo',
      metaTitle: 'Inside the studio',
      metaDescription:
        'How Eryx works day to day — the team, the principles, and the way we run an engagement.',
    },
    layout: [
      {
        _type: 'hero',
        _key: 'studio-hero',
        eyebrowTags: labels(['STUDIO', 'FARIDABAD'], 'studio-tag-'),
        title: 'A small team that',
        titleEm: 'finishes things.',
        subtitle:
          'Five people, one room, and a strong preference for shipping over discussing shipping.',
        background: 'paper',
        spacing: 'normal',
      },
      {
        _type: 'imageText',
        _key: 'studio-imagetext',
        eyebrowNum: '',
        eyebrowLabel: 'How we work',
        heading: 'Weekly demos, always.',
        imageSide: 'end',
        background: 'paper',
        spacing: 'normal',
        body: body([
          p('Every Friday you see working software, not a status document. If a week produced nothing demonstrable, that is the conversation we have — not one we defer.'),
          p('It keeps scope honest. It also means a project can be stopped at any week boundary with something usable in your hands.'),
        ]),
        ctas: keyed('link', [{ label: 'See the process', href: '/process' }], 'studio-cta-'),
      },
      {
        _type: 'cards',
        _key: 'studio-cards',
        eyebrowNum: '',
        eyebrowLabel: 'Principles',
        heading: 'Four things we hold to.',
        columns: 4,
        background: 'paperAlt',
        spacing: 'normal',
        items: [
          {
            _type: 'card',
            _key: 'principle-0',
            label: '01',
            title: 'Cut scope early',
            body: 'The week-one conversation nobody enjoys is the one that gets you live on time.',
          },
          {
            _type: 'card',
            _key: 'principle-1',
            label: '02',
            title: 'Your repo, day one',
            body: 'No handover cliff. The code lives with you from the first commit.',
          },
          {
            _type: 'card',
            _key: 'principle-2',
            label: '03',
            title: 'Small batches',
            body: 'Reversible changes, shipped often, beat a big bang every fortnight.',
          },
          {
            _type: 'card',
            _key: 'principle-3',
            label: '04',
            title: 'Measure after launch',
            body: 'Thirty days of on-call is bundled, because launch is the midpoint.',
          },
        ],
      },
      {
        _type: 'teamGrid',
        _key: 'studio-team',
        eyebrowNum: '',
        eyebrowLabel: 'Team',
        heading: 'Who you actually work with.',
        background: 'paper',
        spacing: 'normal',
      },
      {
        _type: 'cta',
        _key: 'studio-cta-block',
        title: 'Want to',
        titleEm: 'work together?',
        subtitle: 'Tell us what you are building. We reply within 24h.',
        primaryLabel: 'Start a project',
        primaryHref: '/contact',
        secondaryLabel: 'See our work',
        secondaryHref: '/work',
        background: 'paper',
        spacing: 'normal',
      },
    ],
  });

  docs.push({
    _id: 'page-privacy',
    _type: 'page',
    title: 'Privacy',
    slug: slug('privacy'),
    excerpt: 'How we handle your data.',
    seo: {
      _type: 'seo',
      metaTitle: 'Privacy',
      metaDescription: 'How Eryx Innovations Lab collects, stores and handles your data.',
    },
    layout: [
      {
        _type: 'richText',
        _key: 'privacy-rt',
        eyebrow: '— Legal',
        content: body([
          h(1, 'Privacy'),
          p(
            'We collect the minimum necessary to run our business: contact form submissions, billing details, and standard analytics. We do not sell data.',
          ),
          h(2, 'Cookies'),
          p('We use first-party analytics only. No third-party trackers.'),
          h(2, 'Contact'),
          p('Questions? shubham@eryxinnovationslab.com'),
        ]),
      },
    ],
  });

  docs.push({
    _id: 'page-terms',
    _type: 'page',
    title: 'Terms',
    slug: slug('terms'),
    excerpt: 'Engagement terms.',
    seo: {
      _type: 'seo',
      metaTitle: 'Terms',
      metaDescription: 'Default engagement terms for Eryx Innovations Lab projects.',
    },
    layout: [
      {
        _type: 'richText',
        _key: 'terms-rt',
        eyebrow: '— Legal',
        content: body([
          h(1, 'Terms'),
          p(
            'Engagement-specific terms are governed by the Master Services Agreement signed at kickoff. This page outlines the defaults.',
          ),
          ...ul([
            'Code is yours from day one.',
            'Invoices net-15.',
            'Either party may terminate with 14 days notice.',
          ]),
        ]),
      },
    ],
  });

  return docs;
}

// ---------- Run ----------

const SEEDED_TYPES = [
  'page',
  'post',
  'caseStudy',
  'service',
  'pricingPlan',
  'testimonial',
  'teamMember',
  'category',
  'tag',
  'author',
];

async function run() {
  if (PRINT) {
    const docs = buildDocs();
    process.stdout.write(
      JSON.stringify({ mutations: docs.map((doc) => ({ createOrReplace: doc })) }),
    );
    return;
  }

  console.log(`— Seeding Sanity (${projectId}/${dataset}) ${FRESH ? '[FRESH]' : '[upsert]'} —`);

  if (FRESH) {
    for (const type of SEEDED_TYPES) {
      await client.delete({ query: `*[_type == $type]`, params: { type } });
      console.log(`  wiped ${type}`);
    }
  }

  const docs = buildDocs();
  const tx = docs.reduce((t, doc) => t.createOrReplace(doc), client.transaction());
  await tx.commit();

  const counts = docs.reduce<Record<string, number>>((acc, d) => {
    acc[d._type] = (acc[d._type] || 0) + 1;
    return acc;
  }, {});
  for (const [type, n] of Object.entries(counts).sort()) {
    console.log(`  ${type.padEnd(14)} ${n}`);
  }

  console.log(`— Seed complete: ${docs.length} documents —`);
  console.log('  Open http://localhost:3000/studio to edit.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

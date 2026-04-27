import 'dotenv/config';
import { getPayload } from 'payload';
import config from '../payload.config';

/**
 * End-to-end seed for Eryx Innovations Lab.
 *
 * Idempotent — re-running upserts. Pass `--fresh` to wipe all collections first
 * (preserves admin user). Pass `--skip-fresh-users` to also keep non-admin users.
 *
 * Run:
 *   pnpm seed
 *   pnpm seed --fresh
 */

const args = process.argv.slice(2);
const FRESH = args.includes('--fresh');
const KEEP_USERS = args.includes('--skip-fresh-users');

// ---------- Lexical helpers ----------------------------------------------------

const lexRoot = (children: any[]) => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children,
  },
});

const p = (text: string) => ({
  type: 'paragraph',
  version: 1,
  direction: 'ltr',
  format: '',
  indent: 0,
  textFormat: 0,
  children: [{ type: 'text', version: 1, text, format: 0, mode: 'normal', detail: 0, style: '' }],
});

const h = (level: number, text: string) => ({
  type: 'heading',
  tag: `h${level}`,
  version: 1,
  direction: 'ltr',
  format: '',
  indent: 0,
  children: [{ type: 'text', version: 1, text, format: 0, mode: 'normal', detail: 0, style: '' }],
});

const ul = (items: string[]) => ({
  type: 'list',
  version: 1,
  listType: 'bullet',
  start: 1,
  tag: 'ul',
  direction: 'ltr',
  format: '',
  indent: 0,
  children: items.map((t, i) => ({
    type: 'listitem',
    version: 1,
    value: i + 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    children: [{ type: 'text', version: 1, text: t, format: 0, mode: 'normal', detail: 0, style: '' }],
  })),
});

const body = (parts: any[]) => lexRoot(parts);

// ---------- Main --------------------------------------------------------------

async function seed() {
  const payload = await getPayload({ config });
  payload.logger.info(`— Seeding Eryx ${FRESH ? '(FRESH)' : '(idempotent)'} —`);

  // ============ FRESH WIPE ============
  if (FRESH) {
    const wipe = [
      'pages',
      'posts',
      'caseStudies',
      'services',
      'pricingPlans',
      'testimonials',
      'teamMembers',
      'categories',
      'tags',
      'media',
    ];
    for (const c of wipe) {
      try {
        const all = await payload.find({ collection: c as any, limit: 500, depth: 0 });
        for (const d of all.docs) {
          await payload.delete({ collection: c as any, id: (d as any).id });
        }
        payload.logger.info(`  wiped ${c} (${all.totalDocs})`);
      } catch (e) {
        payload.logger.warn(`  could not wipe ${c}: ${(e as any).message}`);
      }
    }
    if (!KEEP_USERS) {
      const users = await payload.find({ collection: 'users', limit: 500 });
      for (const u of users.docs) {
        if ((u as any).role !== 'admin') {
          await payload.delete({ collection: 'users', id: (u as any).id });
        }
      }
    }
    // Form Builder collections
    for (const c of ['forms', 'form-submissions']) {
      try {
        const all = await payload.find({ collection: c as any, limit: 500 });
        for (const d of all.docs) await payload.delete({ collection: c as any, id: (d as any).id });
      } catch {}
    }
  }

  // ============ USERS (all 3 roles) ============
  const upsertUser = async (data: any) => {
    const existing = await payload.find({ collection: 'users', where: { email: { equals: data.email } }, limit: 1 });
    if (existing.totalDocs === 0) {
      const u = await payload.create({ collection: 'users', data });
      payload.logger.info(`  user: ${data.email} (${data.role})`);
      return u;
    }
    return existing.docs[0];
  };

  const admin = await upsertUser({
    name: 'Shubham Verma',
    email: 'shubham@eryxinnovationslab.com',
    password: 'changeme123',
    role: 'admin',
  });
  const editor = await upsertUser({
    name: 'Ananya Iyer',
    email: 'ananya@eryxinnovationslab.com',
    password: 'changeme123',
    role: 'editor',
  });
  const author = await upsertUser({
    name: 'Rahul Mehta',
    email: 'rahul@eryxinnovationslab.com',
    password: 'changeme123',
    role: 'author',
  });

  // ============ TAXONOMY ============
  const upsert = async (collection: string, where: any, data: any) => {
    const e = await payload.find({ collection: collection as any, where, limit: 1 });
    if (e.totalDocs === 0) return payload.create({ collection: collection as any, data });
    return payload.update({ collection: collection as any, id: (e.docs[0] as any).id, data });
  };

  const catEng = await upsert('categories', { slug: { equals: 'engineering' } }, { title: 'Engineering', slug: 'engineering' });
  const catDes = await upsert('categories', { slug: { equals: 'design' } }, { title: 'Design', slug: 'design' });
  const catStu = await upsert('categories', { slug: { equals: 'studio' } }, { title: 'Studio', slug: 'studio' });

  const tagsList = [
    { title: 'Hydrogen', slug: 'hydrogen' },
    { title: 'Payload', slug: 'payload' },
    { title: 'Performance', slug: 'performance' },
    { title: 'Process', slug: 'process' },
    { title: 'Design Systems', slug: 'design-systems' },
  ];
  const tagDocs: any = {};
  for (const t of tagsList) {
    tagDocs[t.slug] = await upsert('tags', { slug: { equals: t.slug } }, t);
  }

  // ============ TEAM ============
  const team = [
    { name: 'Shubham Verma', role: 'Founder, Engineering', bio: 'Ex-agency. Builds the hard parts — payments, performance, infra.', order: 0 },
    { name: 'Ananya Iyer', role: 'Design Lead', bio: 'Type, motion, systems. Previously at a fintech you have heard of.', order: 1 },
    { name: 'Rahul Mehta', role: 'Senior Engineer', bio: 'Backend, queues, observability. Wrote half our internal libraries.', order: 2 },
    { name: 'Priya Shah', role: 'Product Engineer', bio: 'Full-stack TypeScript. Owns the design-to-prod pipeline.', order: 3 },
    { name: 'Devika Rao', role: 'Operations', bio: 'Keeps projects on rails. Runs discovery sprints.', order: 4 },
  ];
  for (const m of team) {
    await upsert('teamMembers', { name: { equals: m.name } }, m);
  }

  // ============ SERVICES (matches prototype: 6 services w/ pixel pattern) ============
  const pat = (cells: string[]) => cells.map((color) => ({ color }));
  const servicesData = [
    { number: '01', slug: 'e-commerce', title: 'E-commerce', description: 'Medusa.js storefronts, B2B portals, custom checkout, multi-region.', pattern: pat(['', 'R', 'G', '', '', 'B']), capabilities: ['Medusa.js', 'B2B portals', 'Custom checkout', 'Multi-region'].map((label) => ({ label })) },
    { number: '02', slug: 'web-applications', title: 'Web applications', description: 'Next.js, React, TypeScript. SaaS dashboards, marketplaces, internal tools.', pattern: pat(['R', '', '', 'G', 'B', '']), capabilities: ['Next.js + React', 'TypeScript end-to-end', 'SaaS dashboards', 'Marketplaces'].map((label) => ({ label })) },
    { number: '03', slug: 'ai-systems', title: 'AI systems', description: 'Agents, RAG, OpenAI/Anthropic integrations, custom workflow tools.', pattern: pat(['', 'R', '', 'G', 'B', '']), capabilities: ['Agent orchestration', 'RAG pipelines', 'OpenAI / Anthropic', 'Custom workflow tools'].map((label) => ({ label })) },
    { number: '04', slug: 'admin-cms', title: 'Admin & CMS', description: 'Payload, Sanity, custom dashboards. Where ops teams actually want to live.', pattern: pat(['G', '', 'R', '', '', 'B']), capabilities: ['Payload CMS', 'Sanity', 'Custom dashboards', 'Editor UX'].map((label) => ({ label })) },
    { number: '05', slug: 'plugins-modules', title: 'Plugins & modules', description: 'Open-source Medusa modules, integrations, payment & shipping providers.', pattern: pat(['', 'B', 'R', '', 'G', '']), capabilities: ['Medusa modules', 'Payment providers', 'Shipping providers', 'Integrations'].map((label) => ({ label })) },
    { number: '06', slug: 'design-systems', title: 'Design systems', description: 'Tokens, components, Figma libraries. Stop rebuilding the same button.', pattern: pat(['R', 'G', '', 'B', '', '']), capabilities: ['Design tokens', 'React components', 'Figma libraries', 'Storybook + a11y'].map((label) => ({ label })) },
  ];
  const serviceDocs: any[] = [];
  for (const s of servicesData) {
    serviceDocs.push(await upsert('services', { slug: { equals: s.slug } }, s));
  }

  // ============ CASE STUDIES (full body) ============
  const caseStudiesData = [
    {
      slug: 'oemline',
      title: 'Oemline',
      client: 'Oemline B.V.',
      year: 2025,
      url: 'https://oemline.eu',
      tagline: 'FEATURED · 2025',
      summary: 'Headless commerce rebuild on Hydrogen — doubled time-to-market.',
      accentColor: '#3B5BA9',
      tags: [{ label: 'Hydrogen' }, { label: 'Commerce' }, { label: 'Performance' }],
      metrics: [
        { label: 'LCP improvement', value: '−68%' },
        { label: 'Time-to-market', value: '2× faster' },
        { label: 'Conversion lift', value: '+22%' },
      ],
      body: [
        { blockType: 'richText', content: body([h(2, 'The challenge'), p('Oemline\'s legacy storefront ran on a stitched-together Magento + custom middleware stack. Page launches took weeks; LCP on PDP averaged 4.8s.')]) },
        { blockType: 'richText', content: body([h(2, 'What we built'), p('A Hydrogen-based storefront on Shopify, with a typed schema layer in between for catalog enrichment and B2B pricing.'), ul(['Edge-rendered PDP and PLP', 'Custom B2B checkout with NET-30 terms', 'Catalog enrichment pipeline (Postgres + cron jobs)', 'A11y audit + perf budget in CI'])]) },
        { blockType: 'richText', content: body([h(2, 'Outcome'), p('LCP under 1.6s on PDP. Marketing ships campaigns the same day. The team went from 6 → 2 engineers needed to keep the site live.')]) },
      ],
    },
    {
      slug: 'fielder',
      title: 'Fielder',
      client: 'Fielder Sports',
      year: 2025,
      url: 'https://fielder.app',
      tagline: '2025',
      summary: 'B2B fixtures platform for cricket academies.',
      accentColor: '#58B948',
      tags: [{ label: 'B2B' }, { label: 'Next.js' }, { label: 'Realtime' }],
      metrics: [
        { label: 'Academies onboarded', value: '40' },
        { label: 'Fixtures booked', value: '2,400+' },
        { label: 'NPS', value: '72' },
      ],
      body: [
        { blockType: 'richText', content: body([h(2, 'The challenge'), p('Cricket academies were running fixtures over WhatsApp. Double-bookings, lost payments, no roster history.')]) },
        { blockType: 'richText', content: body([h(2, 'Approach'), p('We replaced the spreadsheet with a calendar-first Next.js app. Realtime via Pusher. Payments via Razorpay. Roster history via event sourcing.')]) },
      ],
    },
    {
      slug: 'maple',
      title: 'Maple',
      client: 'Maple Health',
      year: 2024,
      url: 'https://maple.health',
      tagline: '2024',
      summary: 'Patient intake redesigned end-to-end.',
      accentColor: '#E63946',
      tags: [{ label: 'Health' }, { label: 'Forms' }, { label: 'A11y' }],
      metrics: [
        { label: 'Form abandonment', value: '−54%' },
        { label: 'Avg completion', value: '3:20' },
        { label: 'A11y score', value: 'WCAG AA' },
      ],
      body: [
        { blockType: 'richText', content: body([h(2, 'The challenge'), p('A 47-question intake form was killing conversion at the top of the funnel.')]) },
        { blockType: 'richText', content: body([h(2, 'What we did'), p('Redesigned as a conversational flow with conditional logic, autosave, and SMS-resume. Built on Payload\'s Form Builder + a custom React renderer.')]) },
      ],
    },
  ];
  const caseStudyDocs: any[] = [];
  for (const w of caseStudiesData) {
    caseStudyDocs.push(await upsert('caseStudies', { slug: { equals: w.slug } }, w));
  }

  // ============ TESTIMONIALS ============
  const testi1 = await upsert('testimonials', { authorName: { equals: 'Marketing & Tech Lead' } }, {
    quote: 'Eryx ships like a senior in-house team. Transparent code, weekly demos, no surprises — we doubled our time-to-market on the rebuild.',
    authorName: 'Marketing & Tech Lead',
    company: 'Oemline B.V.',
  });
  await upsert('testimonials', { authorName: { equals: 'Founder' } }, {
    quote: 'They told us to cut scope on week one. That conversation is why we shipped on time.',
    authorName: 'Founder',
    company: 'Fielder Sports',
  });

  // ============ PRICING ============
  const plans = [
    { title: 'Sprint', subtitle: 'A focused 2-week burst', price: '$8k–18k', features: ['One clear deliverable', 'Daily Loom updates', 'Code in your repo', 'Async-first'].map((label) => ({ label })), cta: { label: 'Book a sprint', href: '/contact' }, order: 0 },
    { title: 'Build', subtitle: '8–14 week engagement', price: '$60k–180k', priceNote: 'Most projects', features: ['Discovery + design + ship', 'Weekly demos', 'On-call after launch', 'Knowledge transfer'].map((label) => ({ label })), featured: true, cta: { label: 'Start a project', href: '/contact' }, order: 1 },
    { title: 'Embed', subtitle: 'Senior team for 3+ months', price: 'From $24k/mo', features: ['Dedicated squad', 'Your tools, your standups', 'Roadmap ownership', 'Cancel any month'].map((label) => ({ label })), cta: { label: 'Talk to us', href: '/contact' }, order: 2 },
  ];
  const planDocs: any[] = [];
  for (const pl of plans) {
    planDocs.push(await upsert('pricingPlans', { title: { equals: pl.title } }, pl));
  }

  // ============ POSTS (with full Lexical bodies) ============
  const posts = [
    {
      slug: 'shipping-cadence-over-velocity',
      title: 'Shipping cadence beats velocity',
      excerpt: 'Why we measure cadence — not story points — for every engagement.',
      readingTime: 6,
      publishedAt: new Date('2026-03-12').toISOString(),
      categories: [(catStu as any).id],
      tags: [(tagDocs.process as any).id],
      authors: [(admin as any).id],
      body: body([
        p('Velocity measures how much you ship. Cadence measures how often.'),
        h(2, 'Why we shifted'),
        p('On a 10-week build, a team shipping a small thing every two days outperforms a team shipping a big thing every two weeks — even when the second team\'s "velocity" is higher on paper.'),
        ul(['Smaller batches are reversible.', 'Smaller batches keep stakeholders engaged.', 'Smaller batches surface integration risk early.']),
        h(2, 'How we instrument it'),
        p('We track time-since-last-merge per engineer per day. If it climbs past 36 hours, that is the standup topic.'),
      ]),
    },
    {
      slug: 'hydrogen-three-things',
      title: 'Three things to fix before going live on Hydrogen',
      excerpt: 'Edge runtime gotchas, cart hydration, and the SEO trap most teams miss.',
      readingTime: 9,
      publishedAt: new Date('2026-02-04').toISOString(),
      categories: [(catEng as any).id],
      tags: [(tagDocs.hydrogen as any).id, (tagDocs.performance as any).id],
      authors: [(author as any).id],
      body: body([
        p('Hydrogen is fast — until you ship to prod and discover the three gotchas every team hits.'),
        h(2, '1. Cookie size on edge'),
        p('Shopify\'s default cart cookie can balloon past Cloudflare\'s 4KB header limit when you add line-item attributes. Trim it before deploy.'),
        h(2, '2. Cart hydration'),
        p('The default useCart hook re-fetches on every navigation. Pin it to a route segment, not the root layout.'),
        h(2, '3. The SEO trap'),
        p('Hydrogen renders product pages on demand. Without a canonical Sitemap.xml + Open Graph passthrough, Google indexes your fallback shell. We learned this once. Never again.'),
      ]),
    },
    {
      slug: 'payload-blocks-real-world',
      title: 'Payload block-based pages, two years in',
      excerpt: 'What works, what we changed, and what we would never do again.',
      readingTime: 11,
      publishedAt: new Date('2025-12-18').toISOString(),
      categories: [(catEng as any).id],
      tags: [(tagDocs.payload as any).id],
      authors: [(admin as any).id],
      body: body([
        p('We have shipped six sites on Payload\'s block-based pages model. Here is what we got right and wrong.'),
        h(2, 'What works'),
        ul(['One Page collection. Many block types.', 'Live preview on every block.', 'Localization is a flag, not a fork.']),
        h(2, 'What we changed'),
        p('We stopped letting editors create blocks ad-hoc. Every block is a vetted component. Marketing has a menu, not a paintbox.'),
      ]),
    },
    {
      slug: 'design-tokens-not-themes',
      title: 'Design tokens, not themes',
      excerpt: 'A small rant about why "dark mode toggle" is the wrong abstraction.',
      readingTime: 5,
      publishedAt: new Date('2025-11-02').toISOString(),
      categories: [(catDes as any).id],
      tags: [(tagDocs['design-systems'] as any).id],
      authors: [(editor as any).id],
      body: body([
        p('"Dark mode" is a feature flag for a single token: the surface color. Everything downstream — borders, text, accents — should derive from that, not be re-themed.'),
        h(2, 'A token is a contract'),
        p('A theme is a substitution. Tokens scale; theme substitutions break the moment you add a third surface.'),
      ]),
    },
  ];
  for (const post of posts) {
    await upsert('posts', { slug: { equals: post.slug } }, { ...post, _status: 'published' });
  }

  // ============ FORM BUILDER: project intake ============
  try {
    const formExists = await payload.find({ collection: 'forms' as any, where: { title: { equals: 'Project intake' } } as any, limit: 1 });
    if (formExists.totalDocs === 0) {
      await payload.create({
        collection: 'forms' as any,
        data: {
          title: 'Project intake',
          fields: [
            { blockType: 'text', name: 'name', label: 'Name', required: true, width: 50 },
            { blockType: 'email', name: 'email', label: 'Email', required: true, width: 50 },
            { blockType: 'text', name: 'company', label: 'Company', width: 50 },
            { blockType: 'select', name: 'budget', label: 'Budget', required: true, width: 50, options: [
              { label: 'Under $25k', value: '<25k' },
              { label: '$25k – $100k', value: '25-100k' },
              { label: '$100k+', value: '100k+' },
            ]},
            { blockType: 'textarea', name: 'message', label: 'What are you building?', required: true },
          ],
          submitButtonLabel: 'Send →',
          confirmationType: 'message',
          confirmationMessage: lexRoot([p('Got it. We will reply within a business day.')]),
          emails: [
            {
              emailTo: 'hello@eryxinnovationslab.com',
              emailFrom: 'no-reply@eryxinnovationslab.com',
              subject: 'New project intake — {{name}}',
              message: lexRoot([
                p('New intake from {{name}} ({{email}}) at {{company}}.'),
                p('Budget: {{budget}}'),
                p('Message: {{message}}'),
              ]),
            },
          ],
        } as any,
      });
      payload.logger.info('  form: Project intake');
    }
  } catch (e) {
    payload.logger.warn(`  form-builder skipped: ${(e as any).message}`);
  }

  // ============ GLOBALS ============
  await payload.updateGlobal({
    slug: 'header',
    data: {
      links: [
        { number: '01', label: 'Services', href: '/services' },
        { number: '02', label: 'Work', href: '/work' },
        { number: '03', label: 'Process', href: '/process' },
        { number: '04', label: 'About', href: '/about' },
        { number: '05', label: 'Blog', href: '/blog' },
        { number: '06', label: 'Pricing', href: '/pricing' },
        { number: '07', label: 'Careers', href: '/careers' },
      ],
      cta: { label: 'Contact', href: '/contact' },
    } as any,
  });

  await payload.updateGlobal({
    slug: 'footer',
    data: {
      tagline: 'A small studio of engineers and designers building commerce and software that ships.',
      columns: [
        { title: 'Resources', links: [{ label: 'Services', href: '/services' }, { label: 'Work', href: '/work' }, { label: 'Plugins', href: '/services#plugins-modules' }, { label: 'Pricing', href: '/pricing' }] },
        { title: 'Company', links: [{ label: 'About', href: '/about' }, { label: 'Process', href: '/process' }, { label: 'Careers', href: '/careers' }, { label: 'Field notes', href: '/blog' }] },
        { title: 'Social', links: [{ label: 'GitHub', href: 'https://github.com' }, { label: 'LinkedIn', href: 'https://linkedin.com' }, { label: 'Twitter / X', href: 'https://twitter.com' }, { label: 'Dribbble', href: 'https://dribbble.com' }] },
      ],
      copyright: `© ${new Date().getFullYear()} Eryx Innovations Lab · All rights reserved`,
    } as any,
  });

  await payload.updateGlobal({
    slug: 'siteSettings',
    data: {
      siteName: 'Eryx Innovations Lab',
      tagline: 'Commerce and software that ships.',
      contactEmail: 'hello@eryxinnovationslab.com',
      location: 'Faridabad → Worldwide',
      bookingNote: 'Booking projects · Q3 2026',
    } as any,
  });

  // ============ PAGES ============
  // Home
  const homePages = await payload.find({ collection: 'pages', where: { slug: { equals: 'home' } }, limit: 1 });
  const homeLayout = [
    {
      blockType: 'hero',
      eyebrowTags: [
        { label: 'DIGITAL_AGENCY' },
        { label: 'EST_2021' },
        { label: 'FARIDABAD / GLOBAL' },
      ],
      title: 'We build commerce',
      titleEm: 'that actually ships.',
      subtitle: 'Eryx is a small studio of engineers and designers building production software for commerce, content, and ops teams.',
      cta: { primaryLabel: 'Start a project', primaryHref: '/contact', secondaryLabel: 'See our work', secondaryHref: '/work' },
    },
    {
      blockType: 'trustedBy',
      label: 'TRUSTED BY ↳',
      logos: [
        { label: 'Oemline' },
        { label: 'Fielder' },
        { label: 'Maple' },
        { label: 'SaySo' },
        { label: 'MarketHaus' },
        { label: '360Training' },
        { label: 'Helio' },
      ],
    },
    { blockType: 'servicesGrid', eyebrowNum: '01', eyebrowLabel: 'Services', heading: 'What we build', services: serviceDocs.map((d: any) => d.id) },
    { blockType: 'workGrid', eyebrowNum: '02', eyebrowLabel: 'Selected Work', heading: 'Recent shipped', caseStudies: caseStudyDocs.map((d: any) => d.id) },
    {
      blockType: 'processSteps',
      eyebrowNum: '03',
      eyebrowLabel: 'Process',
      heading: 'How we ship',
      steps: [
        { number: '01', title: 'Discover', description: '1 week — scope, audit, plan' },
        { number: '02', title: 'Design', description: '2 wk — wireframes → hi-fi' },
        { number: '03', title: 'Build', description: '4–8 wk — sprints, weekly demos' },
        { number: '04', title: 'Ship + iterate', description: 'ongoing — measure, improve' },
      ],
    },
    {
      blockType: 'stack',
      eyebrowNum: '04',
      eyebrowLabel: 'Stack',
      label: 'WE WORK WITH',
      items: [
        { label: 'Medusa' },
        { label: 'Next.js' },
        { label: 'Payload' },
        { label: 'TypeScript' },
        { label: 'React' },
        { label: 'Postgres' },
        { label: 'Tailwind' },
        { label: 'Node' },
        { label: 'Bun' },
        { label: 'Docker' },
      ],
    },
    { blockType: 'testimonial', eyebrowNum: '05', eyebrowLabel: 'Testimonial', testimonial: (testi1 as any).id },
    { blockType: 'pricingTable', eyebrowNum: '06', eyebrowLabel: 'Pricing', heading: 'Engagement models', plans: planDocs.map((d: any) => d.id) },
    { blockType: 'blogList', eyebrowNum: '07', eyebrowLabel: 'Field notes', heading: 'From the team', mode: 'latest', limit: 3 },
    { blockType: 'cta', title: 'Got a', titleEm: 'project?', subtitle: 'Tell us what you\'re building. We reply within 24h.', primaryLabel: 'Start a project', primaryHref: '/contact' },
  ];
  const homeData = { title: 'Home', slug: 'home', _status: 'published', layout: homeLayout } as any;
  if (homePages.totalDocs === 0) await payload.create({ collection: 'pages', data: homeData });
  else await payload.update({ collection: 'pages', id: (homePages.docs[0] as any).id, data: homeData });

  // Privacy + Terms (catch-all [...slug] coverage)
  const legalPages = [
    {
      title: 'Privacy',
      slug: 'privacy',
      excerpt: 'How we handle your data.',
      layout: [
        { blockType: 'richText', eyebrow: '— Legal', content: body([
          h(1, 'Privacy'),
          p('We collect the minimum necessary to run our business: contact form submissions, billing details, and standard analytics. We do not sell data.'),
          h(2, 'Cookies'),
          p('We use first-party analytics only. No third-party trackers.'),
          h(2, 'Contact'),
          p('Questions? hello@eryxinnovationslab.com'),
        ]) },
      ],
    },
    {
      title: 'Terms',
      slug: 'terms',
      excerpt: 'Engagement terms.',
      layout: [
        { blockType: 'richText', eyebrow: '— Legal', content: body([
          h(1, 'Terms'),
          p('Engagement-specific terms are governed by the Master Services Agreement signed at kickoff. This page outlines the defaults.'),
          ul(['Code is yours from day one.', 'Invoices net-15.', 'Either party may terminate with 14 days notice.']),
        ]) },
      ],
    },
  ];
  for (const lp of legalPages) {
    await upsert('pages', { slug: { equals: lp.slug } }, { ...lp, _status: 'published' });
  }

  payload.logger.info('— Seed complete —');
  payload.logger.info('');
  payload.logger.info('Admin:  shubham@eryxinnovationslab.com / changeme123');
  payload.logger.info('Editor: ananya@eryxinnovationslab.com / changeme123');
  payload.logger.info('Author: rahul@eryxinnovationslab.com / changeme123');
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});

import type { Metadata } from 'next';
import { toPlainText, type PortableTextBlock } from '@portabletext/react';

import { urlFor } from './image';

export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'Eryx Innovations Lab';
export const SITE_URL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000';
export const TWITTER_HANDLE = '@eryxlab';

export const DEFAULT_DESCRIPTION =
  'Medusa (MedusaJS) development studio — headless commerce on Medusa and Next.js, Shopify-to-Medusa migrations, and custom software that ships.';

export const LOGO_URL = `${SITE_URL}/logo.png`;

export const absoluteUrl = (path = '/') => new URL(path, SITE_URL).toString();

/**
 * Stable `@id`s so every JSON-LD node on the site points at the same two
 * entities instead of re-declaring an anonymous Organization per page. This is
 * what lets Google merge the graph across URLs.
 */
export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/**
 * The root layout declares a `%s — Eryx Innovations Lab` title template, but it
 * does not apply to the root segment and it double-suffixes any editor-supplied
 * `seo.metaTitle` that already names the studio. Every page built here returns
 * an absolute title instead, suffixed exactly once.
 */
export function withSiteName(title: string) {
  return title.includes(SITE_NAME) ? title : `${title} — ${SITE_NAME}`;
}

/** Falls back to the dynamic OG route in `src/app/(frontend)/api/og/route.tsx`. */
export function ogImageUrl(title: string, subtitle?: string) {
  const qs = new URLSearchParams({ title });
  if (subtitle) qs.set('subtitle', subtitle);
  return absoluteUrl(`/api/og?${qs.toString()}`);
}

type SeoDoc = {
  metaTitle?: string;
  metaDescription?: string;
  metaImage?: { asset?: unknown; alt?: string };
  focusKeyword?: string;
  canonicalUrl?: string;
  noindex?: boolean;
};

export type BuildMetadataArgs = {
  /** Document title, used when `seo.metaTitle` is absent. */
  title?: string;
  description?: string;
  /** Site-relative path, e.g. `/blog/my-post`. Drives the canonical URL. */
  path: string;
  seo?: SeoDoc | null;
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  /** Article section — the post's primary category. */
  section?: string;
  keywords?: string[];
  /** Set false on pages that should not be indexed. */
  index?: boolean;
};

/**
 * One place that turns a document (plus its optional `seo` object) into Next
 * `Metadata`, including Open Graph, Twitter cards and canonical handling.
 */
export function buildMetadata({
  title,
  description,
  path,
  seo,
  type = 'website',
  publishedTime,
  modifiedTime,
  authors,
  section,
  keywords,
  index = true,
}: BuildMetadataArgs): Metadata {
  const resolvedTitle = seo?.metaTitle || title || SITE_NAME;
  const resolvedDescription = seo?.metaDescription || description || DEFAULT_DESCRIPTION;
  const url = seo?.canonicalUrl || absoluteUrl(path);
  const indexable = index && !seo?.noindex;

  const image = seo?.metaImage?.asset
    ? urlFor(seo.metaImage as never)
        .width(1200)
        .height(630)
        .url()
    : ogImageUrl(title || resolvedTitle, description);

  return {
    title: { absolute: withSiteName(resolvedTitle) },
    description: resolvedDescription,
    ...(keywords?.length ? { keywords } : {}),
    ...(authors?.length ? { authors: authors.map((name) => ({ name })) } : {}),
    alternates: { canonical: url },
    robots: indexable
      ? {
          index: true,
          follow: true,
          googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
        }
      : { index: false, follow: true },
    openGraph: {
      type,
      url,
      siteName: SITE_NAME,
      title: resolvedTitle,
      description: resolvedDescription,
      locale: 'en_US',
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: seo?.metaImage?.alt || resolvedTitle,
        },
      ],
      ...(type === 'article' && publishedTime ? { publishedTime } : {}),
      ...(type === 'article' && modifiedTime ? { modifiedTime } : {}),
      ...(type === 'article' && section ? { section } : {}),
      ...(type === 'article' && authors?.length ? { authors } : {}),
      ...(type === 'article' && keywords?.length ? { tags: keywords } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      site: TWITTER_HANDLE,
      creator: TWITTER_HANDLE,
      title: resolvedTitle,
      description: resolvedDescription,
      images: [image],
    },
  };
}

// ---------------------------------------------------------------------------
// JSON-LD
// ---------------------------------------------------------------------------

/** JSON-LD for the studio itself, rendered once in the root layout. */
export function organizationJsonLd(settings?: {
  siteName?: string;
  contactEmail?: string;
  socials?: { label?: string; url?: string }[];
}) {
  const email = settings?.contactEmail || 'shubham@eryxinnovationslab.com';
  return {
    '@type': ['Organization', 'ProfessionalService'],
    '@id': ORG_ID,
    name: settings?.siteName || SITE_NAME,
    url: SITE_URL,
    description: DEFAULT_DESCRIPTION,
    email,
    logo: { '@type': 'ImageObject', url: LOGO_URL, width: 512, height: 512 },
    image: LOGO_URL,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email,
      url: absoluteUrl('/contact'),
      availableLanguage: ['en', 'hi'],
    },
    areaServed: { '@type': 'Place', name: 'Worldwide' },
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'J 62',
      addressLocality: 'Faridabad',
      addressRegion: 'Haryana',
      addressCountry: 'IN',
    },
    knowsAbout: [
      'Medusa',
      'MedusaJS',
      'Medusa v2',
      'Medusa development',
      'Shopify to Medusa migration',
      'Headless commerce',
      'Composable commerce',
      'Next.js',
      'Sanity CMS',
      'Ecommerce engineering',
    ],
    sameAs: (settings?.socials || []).map((s) => s.url).filter(Boolean),
  };
}

/** The site entity every page belongs to. */
export function websiteJsonLd() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: SITE_URL,
    name: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    inLanguage: 'en',
    publisher: { '@id': ORG_ID },
  };
}

export type Crumb = { name: string; path: string };

export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${absoluteUrl(crumbs[crumbs.length - 1]?.path || '/')}#breadcrumb`,
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  };
}

export type FaqEntry = { question?: string; answer?: string };

export function faqJsonLd(items: FaqEntry[], path: string) {
  return {
    '@type': 'FAQPage',
    '@id': `${absoluteUrl(path)}#faq`,
    mainEntity: items
      .filter((i) => i.question && i.answer)
      .map((i) => ({
        '@type': 'Question',
        name: i.question,
        acceptedAnswer: { '@type': 'Answer', text: i.answer },
      })),
  };
}

export type PostForJsonLd = {
  title?: string;
  excerpt?: string;
  slug?: string;
  publishedAt?: string;
  updatedAt?: string;
  _updatedAt?: string;
  cover?: { asset?: unknown; alt?: string } | null;
  seo?: SeoDoc | null;
  authors?: { name?: string; bio?: string; _id?: string }[];
  categories?: { title?: string; slug?: string }[];
  tags?: { title?: string }[];
  faq?: FaqEntry[];
};

function postImage(post: PostForJsonLd) {
  if (post.seo?.metaImage?.asset) {
    return urlFor(post.seo.metaImage as never).width(1200).height(630).url();
  }
  if (post.cover?.asset) {
    return urlFor(post.cover as never).width(1200).height(630).url();
  }
  return ogImageUrl(post.title || '', post.excerpt);
}

/** The BlogPosting node. Composed into a graph by `postGraph` below. */
export function articleJsonLd(post: PostForJsonLd, meta?: { wordCount?: number; minutes?: number }) {
  const url = absoluteUrl(`/blog/${post.slug}`);
  return {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: post.title,
    name: post.title,
    description: post.seo?.metaDescription || post.excerpt,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    datePublished: post.publishedAt,
    // Freshness is a ranking input, so this must reflect real edits rather than
    // echoing the publish date the way it used to.
    dateModified: post.updatedAt || post._updatedAt || post.publishedAt,
    image: [postImage(post)],
    inLanguage: 'en',
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': ORG_ID },
    author: (post.authors || []).map((a) => ({
      '@type': 'Person',
      '@id': `${SITE_URL}/#person-${(a.name || '').toLowerCase().replace(/\s+/g, '-')}`,
      name: a.name,
      ...(a.bio ? { description: a.bio } : {}),
      worksFor: { '@id': ORG_ID },
    })),
    ...(post.categories?.[0]?.title ? { articleSection: post.categories[0].title } : {}),
    ...(post.tags?.length
      ? { keywords: post.tags.map((t) => t.title).filter(Boolean).join(', ') }
      : {}),
    ...(meta?.wordCount ? { wordCount: meta.wordCount } : {}),
    ...(meta?.minutes ? { timeRequired: `PT${meta.minutes}M` } : {}),
  };
}

/**
 * Everything a post page should declare, as a single `@graph`. One script tag
 * with cross-referenced `@id`s beats four disconnected ones.
 */
export function postGraph(
  post: PostForJsonLd,
  meta?: { wordCount?: number; minutes?: number },
) {
  const path = `/blog/${post.slug}`;
  const crumbs: Crumb[] = [
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    ...(post.categories?.[0]?.slug
      ? [{ name: post.categories[0].title || '', path: `/blog/category/${post.categories[0].slug}` }]
      : []),
    { name: post.title || '', path },
  ];

  return {
    '@context': 'https://schema.org',
    '@graph': [
      articleJsonLd(post, meta),
      breadcrumbJsonLd(crumbs),
      ...(post.faq?.length ? [faqJsonLd(post.faq, path)] : []),
    ],
  };
}

export type CollectionItem = { title?: string; slug?: string; excerpt?: string };

/** Archive pages — /blog, /blog/page/N, /blog/category/x, /blog/tag/x. */
export function collectionPageJsonLd({
  title,
  description,
  path,
  items,
  crumbs,
}: {
  title: string;
  description: string;
  path: string;
  items: CollectionItem[];
  crumbs: Crumb[];
}) {
  const url = absoluteUrl(path);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${url}#collection`,
        url,
        name: title,
        description,
        inLanguage: 'en',
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': ORG_ID },
        mainEntity: {
          '@type': 'ItemList',
          itemListOrder: 'https://schema.org/ItemListOrderDescending',
          numberOfItems: items.length,
          itemListElement: items.map((item, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: absoluteUrl(`/blog/${item.slug}`),
            name: item.title,
          })),
        },
      },
      breadcrumbJsonLd(crumbs),
    ],
  };
}

/** Declared on pages that sell a specific engagement, e.g. a migration. */
export function serviceJsonLd({
  name,
  description,
  path,
  serviceType,
}: {
  name: string;
  description: string;
  path: string;
  serviceType?: string;
}) {
  return {
    '@type': 'Service',
    '@id': `${absoluteUrl(path)}#service`,
    name,
    description,
    ...(serviceType ? { serviceType } : {}),
    provider: { '@id': ORG_ID },
    areaServed: { '@type': 'Place', name: 'Worldwide' },
    url: absoluteUrl(path),
  };
}

/** The WebPage node plus breadcrumbs, for pages with no more specific type. */
export function webPageGraph({
  title,
  description,
  path,
  crumbs,
  faq,
  extra = [],
  type = 'WebPage',
}: {
  type?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage';
  title: string;
  description?: string;
  path: string;
  crumbs?: Crumb[];
  faq?: FaqEntry[];
  extra?: Record<string, unknown>[];
}) {
  const url = absoluteUrl(path);
  const answered = (faq || []).filter((i) => i.question && i.answer);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': type,
        '@id': `${url}#webpage`,
        url,
        name: title,
        description: description || DEFAULT_DESCRIPTION,
        inLanguage: 'en',
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': ORG_ID },
        ...(crumbs?.length ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
      },
      ...(crumbs?.length ? [breadcrumbJsonLd(crumbs)] : []),
      ...(answered.length ? [faqJsonLd(answered, path)] : []),
      ...extra,
    ],
  };
}

type FaqBlockItem = { question?: string; answer?: PortableTextBlock[] | string };
type PageBlock = { _type?: string; items?: FaqBlockItem[] };

/** Question/answer pairs from every FAQ block on a page, as plain text. */
export function faqFromBlocks(blocks: PageBlock[] | undefined): FaqEntry[] {
  return (blocks || [])
    .filter((b) => b._type === 'faq')
    .flatMap((b) => b.items || [])
    .map((i) => ({
      question: i.question,
      answer: typeof i.answer === 'string' ? i.answer : toPlainText(i.answer || []),
    }));
}

export type ServiceForJsonLd = {
  title?: string;
  slug?: string;
  tagline?: string;
  description?: string;
};

/** The studio's services as an OfferCatalog on the organization. */
export function serviceCatalogJsonLd(services: ServiceForJsonLd[]) {
  return {
    '@type': 'OfferCatalog',
    '@id': `${absoluteUrl('/services')}#catalog`,
    name: `${SITE_NAME} services`,
    itemListElement: services
      .filter((s) => s.title)
      .map((s) => ({
        '@type': 'Offer',
        itemOffered: serviceJsonLd({
          name: s.title || '',
          description: s.description || s.tagline || '',
          path: `/services${s.slug ? `#${s.slug}` : ''}`,
          serviceType: s.title,
        }),
      })),
  };
}

export type CaseStudyForJsonLd = {
  title?: string;
  slug?: string;
  summary?: string;
  client?: string;
  year?: string | number;
  category?: string;
  cover?: { asset?: unknown; alt?: string } | null;
  seo?: SeoDoc | null;
  tags?: { label?: string }[];
  _createdAt?: string;
  _updatedAt?: string;
};

/** A case study as an Article about the work, credited to the studio. */
export function caseStudyGraph(cs: CaseStudyForJsonLd) {
  const path = `/work/${cs.slug}`;
  const url = absoluteUrl(path);
  const image = cs.seo?.metaImage?.asset
    ? urlFor(cs.seo.metaImage as never).width(1200).height(630).url()
    : cs.cover?.asset
      ? urlFor(cs.cover as never).width(1200).height(630).url()
      : ogImageUrl(cs.title || '', cs.summary);
  const keywords = (cs.tags || []).map((t) => t.label).filter(Boolean);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${url}#article`,
        headline: cs.title,
        description: cs.seo?.metaDescription || cs.summary,
        genre: 'Case study',
        url,
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        image: [image],
        ...(cs._createdAt ? { datePublished: cs._createdAt } : {}),
        ...(cs._updatedAt ? { dateModified: cs._updatedAt } : {}),
        inLanguage: 'en',
        isPartOf: { '@id': WEBSITE_ID },
        author: { '@id': ORG_ID },
        publisher: { '@id': ORG_ID },
        ...(cs.category ? { articleSection: cs.category } : {}),
        ...(keywords.length ? { keywords: keywords.join(', ') } : {}),
        ...(cs.client ? { about: { '@type': 'Organization', name: cs.client } } : {}),
      },
      breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Work', path: '/work' },
        { name: cs.title || '', path },
      ]),
    ],
  };
}

/** Renders a JSON-LD script tag. Bare nodes are wrapped in a context. */
export function JsonLd({ data }: { data: unknown }) {
  const payload =
    data && typeof data === 'object' && '@context' in (data as Record<string, unknown>)
      ? data
      : { '@context': 'https://schema.org', ...(data as Record<string, unknown>) };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload).replace(/</g, '\\u003c') }}
    />
  );
}

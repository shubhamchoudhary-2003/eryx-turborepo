import type { Metadata } from 'next';

import { urlFor } from './image';

export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'Eryx Innovations Lab';
export const SITE_URL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000';
export const TWITTER_HANDLE = '@eryxlab';

export const DEFAULT_DESCRIPTION =
  'A small studio of engineers and designers building commerce and software that ships.';

export const absoluteUrl = (path = '/') => new URL(path, SITE_URL).toString();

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
  authors?: string[];
  /** Set false on pages that should not be indexed. */
  index?: boolean;
};

/**
 * One place that turns a document (plus its optional `seo` object) into Next
 * `Metadata`, including Open Graph and Twitter cards.
 */
export function buildMetadata({
  title,
  description,
  path,
  seo,
  type = 'website',
  publishedTime,
  authors,
  index = true,
}: BuildMetadataArgs): Metadata {
  const resolvedTitle = seo?.metaTitle || title || SITE_NAME;
  const resolvedDescription = seo?.metaDescription || description || DEFAULT_DESCRIPTION;
  const url = absoluteUrl(path);

  const image = seo?.metaImage?.asset
    ? urlFor(seo.metaImage as never)
        .width(1200)
        .height(630)
        .url()
    : ogImageUrl(title || resolvedTitle, description);

  return {
    title: { absolute: withSiteName(resolvedTitle) },
    description: resolvedDescription,
    alternates: { canonical: url },
    robots: index ? undefined : { index: false, follow: true },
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
      ...(type === 'article' && authors?.length ? { authors } : {}),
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

/** JSON-LD for the studio itself, rendered once in the root layout. */
export function organizationJsonLd(settings?: {
  siteName?: string;
  contactEmail?: string;
  socials?: { label?: string; url?: string }[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings?.siteName || SITE_NAME,
    url: SITE_URL,
    description: DEFAULT_DESCRIPTION,
    email: settings?.contactEmail || 'hello@eryxinnovationslab.com',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'J 62',
      addressLocality: 'Faridabad',
      addressCountry: 'IN',
    },
    sameAs: (settings?.socials || []).map((s) => s.url).filter(Boolean),
  };
}

export function articleJsonLd(post: {
  title?: string;
  excerpt?: string;
  slug?: string;
  publishedAt?: string;
  authors?: { name?: string }[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    image: [ogImageUrl(post.title || '', post.excerpt)],
    author: (post.authors || []).map((a) => ({ '@type': 'Person', name: a.name })),
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
    },
  };
}

/** Renders a JSON-LD script tag. */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

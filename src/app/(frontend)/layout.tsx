import type { Metadata, Viewport } from 'next';
import './globals.css';
import { SmoothScroll } from '@/components/SmoothScroll';
import { Keybinds } from '@/components/Keybinds';
import { sanityFetch } from '@/sanity/client';
import { siteSettingsQuery } from '@/sanity/queries';
import {
  DEFAULT_DESCRIPTION,
  JsonLd,
  SITE_NAME,
  SITE_URL,
  TWITTER_HANDLE,
  ogImageUrl,
  organizationJsonLd,
  websiteJsonLd,
} from '@/sanity/seo';

export const viewport: Viewport = {
  themeColor: '#f6f7fb',
  colorScheme: 'light',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s — ${SITE_NAME}` },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    'digital agency',
    'headless commerce',
    'Medusa',
    'Next.js',
    'Sanity',
    'design systems',
    'Faridabad',
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: { canonical: SITE_URL, types: { 'application/rss+xml': `${SITE_URL}/feed.xml` } },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    locale: 'en_US',
    images: [{ url: ogImageUrl(SITE_NAME, DEFAULT_DESCRIPTION), width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: {
    card: 'summary_large_image',
    site: TWITTER_HANDLE,
    creator: TWITTER_HANDLE,
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    images: [ogImageUrl(SITE_NAME, DEFAULT_DESCRIPTION)],
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await sanityFetch<any>({ query: siteSettingsQuery });

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&family=Inter:wght@400;500;600&family=Geist+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
        {/* The two site-wide entities every other page's graph refers to by @id. */}
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@graph': [organizationJsonLd(settings), websiteJsonLd()],
          }}
        />
        <link rel="alternate" type="text/markdown" href={`${SITE_URL}/llms.txt`} />
      </head>
      <body>
        <SmoothScroll />
        <Keybinds />
        {children}
      </body>
    </html>
  );
}

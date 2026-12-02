import { notFound } from 'next/navigation';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { BlockRenderer } from '@/components/BlockRenderer';
import { sanityFetch } from '@/sanity/client';
import { pageBySlugQuery, pageSlugsQuery } from '@/sanity/queries';
import { JsonLd, buildMetadata, faqFromBlocks, webPageGraph } from '@/sanity/seo';

export const revalidate = 60;

type Params = { slug: string[] };

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const slugStr = slug?.[slug.length - 1] || 'home';
  const page = await sanityFetch<any>({ query: pageBySlugQuery, params: { slug: slugStr } });
  return buildMetadata({
    title: page?.title,
    description: page?.excerpt,
    seo: page?.seo,
    path: `/${slugStr}`,
  });
}

export default async function CatchAllPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const slugStr = slug?.[slug.length - 1] || 'home';
  const page = await sanityFetch<any>({ query: pageBySlugQuery, params: { slug: slugStr } });
  if (!page) return notFound();
  return (
    <>
      <Nav active={slugStr} />
      <JsonLd
        data={webPageGraph({
          title: page.seo?.metaTitle || page.title,
          description: page.seo?.metaDescription || page.excerpt,
          path: `/${slugStr}`,
          crumbs: [
            { name: 'Home', path: '/' },
            { name: page.title, path: `/${slugStr}` },
          ],
          faq: faqFromBlocks(page.layout),
        })}
      />
      <main>
        <BlockRenderer blocks={page.layout || []} />
      </main>
      <Footer />
    </>
  );
}

export async function generateStaticParams() {
  try {
    const pages = await sanityFetch<{ slug: string }[]>({ query: pageSlugsQuery });
    return (pages || []).filter((p) => p.slug).map((p) => ({ slug: [p.slug] }));
  } catch {
    return [];
  }
}

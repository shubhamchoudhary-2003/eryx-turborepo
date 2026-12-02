import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { BlockRenderer } from '@/components/BlockRenderer';
import { sanityFetch } from '@/sanity/client';
import { pageBySlugQuery } from '@/sanity/queries';
import { JsonLd, buildMetadata, faqFromBlocks, webPageGraph } from '@/sanity/seo';

export const revalidate = 60;

export async function generateMetadata() {
  const page = await sanityFetch<any>({ query: pageBySlugQuery, params: { slug: 'home' } });
  return buildMetadata({ title: page?.title, description: page?.excerpt, seo: page?.seo, path: '/' });
}

export default async function HomePage() {
  const page = await sanityFetch<any>({ query: pageBySlugQuery, params: { slug: 'home' } });

  return (
    <>
      <Nav active="home" />
      {page && (
        <JsonLd
          data={webPageGraph({
            title: page.seo?.metaTitle || page.title,
            description: page.seo?.metaDescription || page.excerpt,
            path: '/',
            faq: faqFromBlocks(page.layout),
          })}
        />
      )}
      <main>{page ? <BlockRenderer blocks={page.layout || []} /> : <NoHomePage />}</main>
      <Footer />
    </>
  );
}

/**
 * The dataset starts empty. Rather than 404 on the site root, point whoever is
 * setting this up at the Studio.
 */
function NoHomePage() {
  return (
    <section className="py-32">
      <div className="shell max-w-[720px]">
        <div className="t-eyebrow">
          [ NO CONTENT YET ]
        </div>
        <h1 className="t-h1 m-0 mt-3 ">
          Nothing published here yet.
        </h1>
        <p className="mt-6 text-[16px] leading-[1.65] text-muted">
          This page renders whichever <strong>Page</strong> document has the slug{' '}
          <code className="font-mono-brand text-[13px]">home</code>. Create one in the Studio, add a
          few blocks, and publish it.
        </p>
        <a
          href="/studio"
          className="mt-9 inline-block bg-ink text-paper px-6 py-4 font-mono-brand text-[11px] uppercase tracking-[0.08em] no-underline hover:bg-accent transition-colors"
        >
          Open the Studio →
        </a>
      </div>
    </section>
  );
}

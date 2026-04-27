import { getPayload } from 'payload';
import config from '@payload-config';
import { notFound } from 'next/navigation';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { BlockRenderer } from '@/components/BlockRenderer';

export const dynamic = 'force-dynamic';

type Params = { slug: string[] };

export default async function CatchAllPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const slugStr = slug?.[slug.length - 1] || 'home';
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slugStr } },
    limit: 1,
    depth: 3,
  });
  const page = result.docs[0];
  if (!page) return notFound();
  return (
    <>
      <Nav active={slugStr} />
      <main>
        <BlockRenderer blocks={(page as any).layout || []} />
      </main>
      <Footer />
    </>
  );
}

export async function generateStaticParams() {
  try {
    const payload = await getPayload({ config });
    const { docs } = await payload.find({ collection: 'pages', limit: 200 });
    return docs
      .filter((d: any) => d.slug && d.slug !== 'home')
      .map((d: any) => ({ slug: [d.slug] }));
  } catch {
    return [];
  }
}

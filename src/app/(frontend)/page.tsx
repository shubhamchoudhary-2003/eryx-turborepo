import { getPayload } from 'payload';
import config from '@payload-config';
import { notFound } from 'next/navigation';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { BlockRenderer } from '@/components/BlockRenderer';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'home' } },
    limit: 1,
    depth: 3,
  });
  const page = result.docs[0];
  if (!page) return notFound();
  return (
    <>
      <Nav active="home" />
      <main>
        <BlockRenderer blocks={(page as any).layout || []} />
      </main>
      <Footer />
    </>
  );
}

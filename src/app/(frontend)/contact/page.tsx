import { getPayload } from 'payload';
import config from '@payload-config';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { ContactForm } from '@/components/ContactForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Contact' };

export default async function ContactPage() {
  const payload = await getPayload({ config });
  let form: any = null;
  try {
    const r = await payload.find({
      collection: 'forms' as any,
      where: { title: { equals: 'Project intake' } } as any,
      limit: 1,
    });
    form = r.docs[0];
  } catch {}
  const settings: any = await payload.findGlobal({ slug: 'siteSettings' });
  const email = settings?.contactEmail || 'shubham@eryxinnovationslab.com';

  return (
    <>
      <Nav active="contact" />
      <main>
        <div className="shell py-12 grid grid-cols-1 md:grid-cols-2 gap-16">
          {/* LEFT — eyebrow, headline, contact lines, social */}
          <aside>
            <div className="font-mono-brand text-[11px] tracking-[0.06em] text-muted">
              [ CONTACT ]
            </div>
            <h1
              className="font-hand m-0 mt-3 text-[clamp(40px,5.5vw,68px)] leading-[1.05] tracking-[-0.01em]"
              style={{ fontWeight: 700 }}
            >
              Tell us what<br />you&apos;re building.
            </h1>
            <div className="font-mono-brand text-[11px] tracking-[0.04em] text-muted mt-6 leading-[1.9]">
              ↳ EMAIL ·{' '}
              <a href={`mailto:${email}`} className="text-ink no-underline hover:text-accent">
                {email}
              </a>
              <br />↳ ADDR · J 62 FARIDABAD<br />↳ HOURS · MON–FRI / 10–19 IST<br />↳ REPLY · WITHIN 24H
            </div>
            <div className="font-mono-brand text-[10.5px] tracking-[0.06em] text-muted mt-8 mb-2">
              + SOCIAL
            </div>
            <div className="flex gap-3 font-mono-brand text-[11px]">
              <a href="https://github.com" className="no-underline text-ink hover:text-accent">
                [ GITHUB ]
              </a>
              <a href="https://linkedin.com" className="no-underline text-ink hover:text-accent">
                [ LINKEDIN ]
              </a>
              <a href="https://twitter.com" className="no-underline text-ink hover:text-accent">
                [ TWITTER ]
              </a>
            </div>
          </aside>

          {/* RIGHT — dashed-bordered form */}
          <ContactForm form={form} />
        </div>
      </main>
      <Footer />
    </>
  );
}

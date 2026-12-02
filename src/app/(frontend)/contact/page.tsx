import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { ContactForm } from '@/components/ContactForm';
import { sanityFetch } from '@/sanity/client';
import { siteSettingsQuery } from '@/sanity/queries';
import { JsonLd, buildMetadata, webPageGraph } from '@/sanity/seo';

export const revalidate = 60;
export const metadata = buildMetadata({
  title: 'Contact',
  description: 'Tell us what you are building. We reply within one business day.',
  path: '/contact',
});

export default async function ContactPage() {
  const settings = await sanityFetch<any>({ query: siteSettingsQuery });
  const email = settings?.contactEmail || 'shubham@eryxinnovationslab.com';

  return (
    <>
      <Nav active="contact" />
      <JsonLd
        data={webPageGraph({
          type: 'ContactPage',
          title: 'Contact',
          description: metadata.description ?? undefined,
          path: '/contact',
          crumbs: [
            { name: 'Home', path: '/' },
            { name: 'Contact', path: '/contact' },
          ],
        })}
      />
      <main>
        <div className="shell py-12 grid grid-cols-1 md:grid-cols-2 gap-16">
          {/* LEFT — eyebrow, headline, contact lines, social */}
          <aside>
            <div className="t-eyebrow">
              [ CONTACT ]
            </div>
            <h1 className="t-h1 m-0 mt-3 ">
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
              {(settings?.socials?.length
                ? settings.socials
                : [
                    { label: 'GitHub', url: 'https://github.com' },
                    { label: 'LinkedIn', url: 'https://linkedin.com' },
                    { label: 'Twitter', url: 'https://twitter.com' },
                  ]
              ).map((s: any, i: number) => (
                <a
                  key={i}
                  href={s.url}
                  className="no-underline text-ink hover:text-accent"
                >
                  [ {(s.label || '').toUpperCase()} ]
                </a>
              ))}
            </div>
          </aside>

          {/* RIGHT — bordered form */}
          <ContactForm fallbackEmail={email} />
        </div>
      </main>
      <Footer />
    </>
  );
}

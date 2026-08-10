import Link from 'next/link';

import { WFImage } from '../Wireframe';
import { SectionHeading } from './shared';

/**
 * `posts` (hand-picked) and `latest` are both resolved by the page's GROQ
 * projection, so this does not need to be an async component.
 */
export function BlogListBlock(props: any) {
  const { eyebrowNum = '07', eyebrowLabel = 'Field notes', heading, mode, limit = 3, posts, latest } = props;
  const items: any[] = mode === 'picked' ? posts || [] : (latest || []).slice(0, limit);
  if (!items.length) return null;

  return (
    <section className="section-y rule-t">
      <div className="shell">
        <SectionHeading
          num={eyebrowNum}
          label={eyebrowLabel}
          heading={heading}
          action={{ href: '/blog', label: 'All notes' }}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {items.map((p: any) => (
            <Link key={p._id} href={`/blog/${p.slug}`} className="no-underline text-inherit group">
              <article>
                <WFImage height={190} caption="[ cover ]" image={p.cover} />
                {p.publishedAt && (
                  <div className="t-meta mt-4">
                    {new Date(p.publishedAt)
                      .toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
                      .toUpperCase()}
                  </div>
                )}
                <h3 className="t-h3 mt-2 m-0 group-hover:text-accent transition-colors">
                  {p.title}
                </h3>
                {p.excerpt && <p className="t-small mt-2.5 text-muted">{p.excerpt}</p>}
              </article>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

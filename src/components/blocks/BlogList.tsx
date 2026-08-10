import Link from 'next/link';

/**
 * `posts` (hand-picked) and `latest` are both resolved by the page's GROQ
 * projection, so this no longer needs to be an async component.
 */
export function BlogListBlock(props: any) {
  const { eyebrowNum, eyebrowLabel, heading, mode, limit = 3, posts, latest } = props;
  const items: any[] = mode === 'picked' ? posts || [] : (latest || []).slice(0, limit);
  return (
    <section className="py-30 border-t border-line">
      <div className="shell">
        <div className="flex items-center gap-3 mb-8">
          <span className="font-display italic text-2xl text-accent">{eyebrowNum}</span>
          <span className="w-6 h-px bg-ink" />
          <span className="text-mono-eyebrow">{eyebrowLabel}</span>
        </div>
        {heading && <h2 className="font-display text-[clamp(40px,5vw,72px)] leading-none m-0">{heading}</h2>}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-8 mt-16">
          {items.map((p: any) => (
            <Link key={p._id} href={`/blog/${p.slug}`} className="no-underline text-inherit group">
              <article>
                {p.publishedAt && <div className="text-mono-eyebrow mb-3">{new Date(p.publishedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</div>}
                <h3 className="font-display text-3xl m-0 leading-[1.2] group-hover:text-accent transition-colors">{p.title}</h3>
                {p.excerpt && <p className="mt-3 text-muted">{p.excerpt}</p>}
              </article>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

import Link from 'next/link';

import type { Heading } from '@/sanity/portableText';

import { PostGrid, type PostCard } from './Archive';

/**
 * The article furniture: contents, FAQ and related reading. All three exist to
 * keep a reader on the page and to give the internal link graph something to
 * traverse — the FAQ additionally feeds the FAQPage structured data.
 */

export function TableOfContents({ items }: { items: Heading[] }) {
  if (items.length < 3) return null;

  return (
    <nav
      aria-label="On this page"
      className="rule p-5 mb-12 bg-paper-2/40 lg:sticky lg:top-8"
    >
      <div className="t-eyebrow mb-3">On this page</div>
      <ol className="list-none m-0 p-0 flex flex-col gap-2">
        {items.map((h) => (
          <li key={h.id} className={h.level === 3 ? 'pl-4' : ''}>
            <Link
              href={`#${h.id}`}
              className="t-small no-underline text-ink-soft hover:text-accent transition-colors"
            >
              {h.text}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export type FaqItem = { _key?: string; question?: string; answer?: string };

export function PostFaq({ items }: { items: FaqItem[] }) {
  const valid = items.filter((i) => i.question && i.answer);
  if (!valid.length) return null;

  return (
    <section className="mt-16 pt-12 border-t-[1.5px] border-dashed border-rule" id="faq">
      <h2 className="t-h2 mt-0 mb-6">Frequently asked questions</h2>
      <div className="flex flex-col">
        {valid.map((item, i) => (
          // <details> keeps every answer in the DOM for crawlers while staying
          // collapsed for readers.
          <details
            key={item._key || i}
            className="group border-b-[1.5px] border-dashed border-rule py-5"
          >
            <summary className="cursor-pointer list-none flex items-start gap-3 font-medium text-[17px] leading-[1.5] marker:hidden">
              <span className="text-accent font-mono-brand text-[13px] mt-1 shrink-0" aria-hidden>
                +
              </span>
              <span>{item.question}</span>
            </summary>
            <p className="mt-3 ml-7 leading-[1.7] text-ink-soft">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function RelatedPosts({ posts }: { posts: PostCard[] }) {
  if (!posts.length) return null;

  return (
    <section className="mt-20 pt-12 border-t-[1.5px] border-dashed border-rule">
      <div className="t-eyebrow mb-6">[ Keep reading ]</div>
      <PostGrid posts={posts} priorityCount={0} className="md:grid-cols-3" />
    </section>
  );
}

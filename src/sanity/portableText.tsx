import Image from 'next/image';
import Link from 'next/link';
import {
  PortableText as BasePortableText,
  type PortableTextComponents,
  type PortableTextProps,
} from '@portabletext/react';

import { imageDimensions, urlFor } from './image';

/**
 * Renderers for every type the editor can insert. Anything unhandled is
 * skipped rather than throwing, so publishing a block this build does not know
 * about degrades quietly instead of taking the page down.
 */

/** Resolves an `internalLink` annotation to a site path. */
function internalHref(ref: any): string {
  const slug = ref?.slug;
  if (!slug) return '/';
  switch (ref?._type) {
    case 'post':
      return `/blog/${slug}`;
    case 'caseStudy':
      return `/work/${slug}`;
    case 'service':
      return `/services#${slug}`;
    default:
      return slug === 'home' ? '/' : `/${slug}`;
  }
}

/** YouTube / Vimeo URL → embeddable player URL. */
function embedUrl(url: string): string | null {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
}

const CALLOUT_TONES: Record<string, { wrap: string; label: string; mark: string }> = {
  note: { wrap: 'bg-paper-2 border-rule', label: 'text-muted', mark: 'text-b' },
  tip: { wrap: 'bg-paper-2 border-rule', label: 'text-muted', mark: 'text-g' },
  warning: { wrap: 'bg-accent-wash border-accent/40', label: 'text-accent', mark: 'text-accent' },
  sticky: { wrap: '', label: '', mark: '' },
};

const linkClass =
  'text-ink underline decoration-accent decoration-[1.5px] underline-offset-[3px] hover:text-accent transition-colors';

/** Stable, URL-safe id for a heading — must match `headings()` below. */
export function slugifyHeading(text: string) {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[‘’“”]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

/** Flattens a heading node's children back to plain text for the id. */
function headingText(children: unknown, value: any): string {
  const fromValue = (value?.children || []).map((c: any) => c?.text || '').join('');
  if (fromValue) return fromValue;
  return Array.isArray(children) ? children.filter((c) => typeof c === 'string').join('') : '';
}

const components: PortableTextComponents = {
  block: {
    // Headings carry slugified ids so the table of contents can link to them,
    // and so Google can surface them as anchor sitelinks.
    h1: ({ children, value }) => (
      <h2 id={slugifyHeading(headingText(children, value))} className="t-h2 mt-14 mb-5 first:mt-0">
        {children}
      </h2>
    ),
    h2: ({ children, value }) => (
      <h2
        id={slugifyHeading(headingText(children, value))}
        className="font-display text-[clamp(26px,3.2vw,40px)] leading-[1.12] tracking-[-0.015em] mt-14 mb-4 first:mt-0 scroll-mt-24"
      >
        {children}
      </h2>
    ),
    h3: ({ children, value }) => (
      <h3 id={slugifyHeading(headingText(children, value))} className="t-h3 mt-10 mb-3 scroll-mt-24">
        {children}
      </h3>
    ),
    h4: ({ children, value }) => (
      <h4
        id={slugifyHeading(headingText(children, value))}
        className="t-eyebrow mt-9 mb-2.5 scroll-mt-24"
      >
        {children}
      </h4>
    ),
    lead: ({ children }) => <p className="t-lead my-6">{children}</p>,
    blockquote: ({ children }) => (
      <blockquote className="my-9 pl-7 border-l-[1.5px] border-dashed border-rule font-display text-[21px] leading-[1.5] text-ink-soft">
        {children}
      </blockquote>
    ),
    normal: ({ children }) => <p className="my-5 leading-[1.72]">{children}</p>,
  },

  list: {
    bullet: ({ children }) => <ul className="my-6 pl-1 flex flex-col gap-2.5 list-none">{children}</ul>,
    number: ({ children }) => (
      <ol className="my-6 pl-5 flex flex-col gap-2.5 list-decimal marker:font-mono-brand marker:text-muted marker:text-[13px]">
        {children}
      </ol>
    ),
  },
  listItem: {
    bullet: ({ children }) => (
      <li className="leading-[1.68] flex gap-3">
        <span className="text-accent font-mono-brand text-[13px] mt-[3px] shrink-0" aria-hidden>
          +
        </span>
        <span>{children}</span>
      </li>
    ),
    number: ({ children }) => <li className="leading-[1.68] pl-1">{children}</li>,
  },

  marks: {
    code: ({ children }) => (
      <code className="font-mono-brand text-[0.88em] bg-ink/[0.06] text-ink px-1.5 py-0.5 rounded-[2px]">
        {children}
      </code>
    ),
    highlight: ({ children }) => (
      <mark className="bg-[color:var(--color-note)] text-ink px-1 rounded-[2px]">{children}</mark>
    ),
    underline: ({ children }) => <span className="underline underline-offset-2">{children}</span>,
    'strike-through': ({ children }) => <s className="text-muted">{children}</s>,
    link: ({ children, value }) => {
      const href: string = value?.href || '#';
      const external = /^https?:\/\//.test(href);
      if (external || value?.newTab) {
        return (
          <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
            {children}
            <span className="text-muted text-[0.8em] align-super ml-0.5" aria-hidden>
              ↗
            </span>
          </a>
        );
      }
      return (
        <Link href={href} className={linkClass}>
          {children}
        </Link>
      );
    },
    internalLink: ({ children, value }) => (
      <Link href={internalHref(value?.reference)} className={linkClass}>
        {children}
      </Link>
    ),
  },

  types: {
    imageWithAlt: ({ value }) => {
      if (!value?.asset) return null;
      const { width, height } = imageDimensions(value);
      return (
        <figure className="my-12">
          <Image
            src={urlFor(value).width(1400).url()}
            alt={value.alt || ''}
            width={width}
            height={height}
            sizes="(max-width: 768px) 100vw, 720px"
            className="w-full h-auto rounded-[3px] border-[1.5px] border-solid border-line"
          />
          {value.caption && <figcaption className="t-meta mt-3">{value.caption}</figcaption>}
        </figure>
      );
    },

    codeBlock: ({ value }) => {
      if (!value?.code) return null;
      return (
        <figure className="my-10">
          <div className="rounded-[3px] overflow-hidden border-[1.5px] border-solid border-ink">
            {(value.filename || value.language) && (
              <div className="flex items-center justify-between bg-ink text-on-ink-dim px-4 py-2.5 font-mono-brand text-[10.5px] font-medium tracking-[0.08em] uppercase">
                <span>{value.filename || value.language}</span>
                {value.filename && <span className="text-on-ink-dim/70">{value.language}</span>}
              </div>
            )}
            <pre className="bg-ink-2 text-on-ink-soft p-5 overflow-x-auto m-0">
              <code className="font-mono-brand text-[12.5px] leading-[1.7]">{value.code}</code>
            </pre>
          </div>
        </figure>
      );
    },

    callout: ({ value }) => {
      const tone = CALLOUT_TONES[value?.tone] || CALLOUT_TONES.note;
      if (value?.tone === 'sticky') {
        return (
          <aside
            className="my-10 mx-auto max-w-[420px] px-5 py-4 rounded-[2px]"
            style={{
              background: 'var(--color-note)',
              color: 'var(--color-note-ink)',
              fontFamily: "'Caveat', cursive",
              fontSize: 18,
              lineHeight: 1.4,
              boxShadow: 'var(--shadow-note)',
              transform: 'rotate(-1.2deg)',
              border: '1px solid var(--color-note-edge)',
            }}
          >
            {value.title && <div className="font-bold mb-1">{value.title}</div>}
            <BasePortableText value={value.body} components={components} />
          </aside>
        );
      }
      return (
        <aside className={`my-9 p-6 border-[1.5px] border-dashed rounded-[3px] ${tone.wrap}`}>
          <div className={`t-meta mb-2.5 ${tone.label}`}>
            <span className={tone.mark}>■</span> {value?.title || value?.tone || 'Note'}
          </div>
          <div className="t-body [&>p:first-child]:mt-0 [&>p:last-child]:mb-0">
            <BasePortableText value={value?.body} components={components} />
          </div>
        </aside>
      );
    },

    dataTable: ({ value }) => {
      if (!value?.headers?.length) return null;
      return (
        <figure className="my-10">
          {/* The wrapper scrolls, never the page. */}
          <div className="overflow-x-auto border-[1.5px] border-solid border-line rounded-[3px]">
            <table className="w-full border-collapse text-[14.5px]">
              <thead>
                <tr className="bg-ink text-on-ink">
                  {value.headers.map((h: string, i: number) => (
                    <th
                      key={i}
                      scope="col"
                      className="text-left font-mono-brand text-[10.5px] font-medium tracking-[0.08em] uppercase px-4 py-3 whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(value.rows || []).map((row: any, r: number) => (
                  <tr key={row?._key || r} className={r % 2 ? 'bg-paper-2/60' : ''}>
                    {(row?.cells || []).map((cell: string, c: number) => (
                      <td
                        key={c}
                        className={`px-4 py-3 align-top leading-[1.55] border-t border-solid border-line ${
                          c === 0 ? 'font-medium' : 'text-ink-soft'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {value.caption && <figcaption className="t-meta mt-3">{value.caption}</figcaption>}
        </figure>
      );
    },

    pullQuote: ({ value }) => {
      if (!value?.quote) return null;
      return (
        <figure className="my-14">
          <blockquote className="font-hand text-[clamp(24px,3vw,38px)] leading-[1.2] font-bold m-0">
            <span className="text-accent" aria-hidden>
              “
            </span>
            {value.quote}
            <span className="text-accent" aria-hidden>
              ”
            </span>
          </blockquote>
          {value.attribution && <figcaption className="t-meta mt-4">↳ {value.attribution}</figcaption>}
        </figure>
      );
    },

    videoEmbed: ({ value }) => {
      const src = value?.url ? embedUrl(value.url) : null;
      if (!src) return null;
      return (
        <figure className="my-12">
          <div className="relative w-full aspect-video rounded-[3px] overflow-hidden border-[1.5px] border-solid border-line bg-ink">
            <iframe
              src={src}
              title={value.caption || 'Embedded video'}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
              className="absolute inset-0 w-full h-full border-0"
            />
          </div>
          {value.caption && <figcaption className="t-meta mt-3">{value.caption}</figcaption>}
        </figure>
      );
    },

    divider: ({ value }) => {
      if (value?.style === 'asterisk') {
        return (
          <div className="my-14 text-center font-mono-brand text-[15px] tracking-[0.6em] text-muted" aria-hidden>
            ✳ ✳ ✳
          </div>
        );
      }
      return (
        <hr
          className={`my-12 border-0 border-t-[1.5px] ${
            value?.style === 'solid' ? 'border-solid border-line' : 'border-dashed border-rule'
          }`}
        />
      );
    },
  },
};

export function PortableText({ value }: { value: PortableTextProps['value'] }) {
  if (!value) return null;
  return <BasePortableText value={value} components={components} />;
}

/** Plain-text word count of a Portable Text body. */
export function wordCount(blocks: any[] | undefined): number {
  if (!blocks?.length) return 0;
  return blocks
    .filter((b) => b?._type === 'block')
    .flatMap((b) => (b.children || []).map((c: any) => c.text || ''))
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
}

/** Rough reading time, replacing Payload's `readingTime` beforeChange hook. */
export function readingTime(blocks: any[] | undefined): number {
  return Math.max(1, Math.round(wordCount(blocks) / 220));
}

export type Heading = { id: string; text: string; level: 2 | 3 };

/**
 * H2s and H3s in document order, for the article's table of contents. Ids match
 * what the heading renderers above emit.
 */
export function headings(blocks: any[] | undefined): Heading[] {
  if (!blocks?.length) return [];
  return blocks
    .filter((b) => b?._type === 'block' && (b.style === 'h2' || b.style === 'h3'))
    .map((b) => {
      const text = (b.children || []).map((c: any) => c.text || '').join('').trim();
      return { id: slugifyHeading(text), text, level: b.style === 'h2' ? (2 as const) : (3 as const) };
    })
    .filter((h) => h.text && h.id);
}

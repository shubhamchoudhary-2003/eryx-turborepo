import Image from 'next/image';
import Link from 'next/link';
import {
  PortableText as BasePortableText,
  type PortableTextComponents,
  type PortableTextProps,
} from '@portabletext/react';

import { imageDimensions, urlFor } from './image';

/**
 * Replaces `<RichText data={...} />` from @payloadcms/richtext-lexical/react.
 *
 * The project has no Tailwind typography plugin, so the styles are explicit
 * here rather than relying on `.prose`.
 */
const components: PortableTextComponents = {
  block: {
    h1: ({ children }) => (
      <h1 className="font-display text-[clamp(36px,5vw,64px)] leading-[1.05] tracking-[-0.015em] mt-12 mb-5 first:mt-0">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="font-display text-[clamp(28px,3.4vw,44px)] leading-[1.1] tracking-[-0.015em] mt-12 mb-4 first:mt-0">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="font-display text-[clamp(22px,2.4vw,30px)] leading-[1.15] mt-9 mb-3">
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 className="font-mono-brand text-[13px] tracking-[0.06em] uppercase text-muted mt-8 mb-2">
        {children}
      </h4>
    ),
    blockquote: ({ children }) => (
      <blockquote
        className="my-8 pl-6 italic text-[19px] leading-[1.6]"
        style={{ borderLeft: '1.5px dashed #6B6558' }}
      >
        {children}
      </blockquote>
    ),
    normal: ({ children }) => <p className="my-5 leading-[1.7]">{children}</p>,
  },
  list: {
    bullet: ({ children }) => <ul className="my-5 pl-5 list-disc flex flex-col gap-2">{children}</ul>,
    number: ({ children }) => (
      <ol className="my-5 pl-5 list-decimal flex flex-col gap-2">{children}</ol>
    ),
  },
  listItem: {
    bullet: ({ children }) => <li className="leading-[1.65] marker:text-accent">{children}</li>,
    number: ({ children }) => <li className="leading-[1.65] marker:text-accent">{children}</li>,
  },
  marks: {
    code: ({ children }) => (
      <code className="font-mono-brand text-[0.9em] bg-ink/[0.06] px-1.5 py-0.5 rounded-[2px]">
        {children}
      </code>
    ),
    underline: ({ children }) => <span className="underline">{children}</span>,
    'strike-through': ({ children }) => <s>{children}</s>,
    link: ({ children, value }) => {
      const href: string = value?.href || '#';
      const external = /^https?:\/\//.test(href);
      if (external) {
        return (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink underline decoration-accent underline-offset-2 hover:text-accent"
          >
            {children}
          </a>
        );
      }
      return (
        <Link
          href={href}
          className="text-ink underline decoration-accent underline-offset-2 hover:text-accent"
        >
          {children}
        </Link>
      );
    },
  },
  types: {
    imageWithAlt: ({ value }) => {
      if (!value?.asset) return null;
      const { width, height } = imageDimensions(value);
      return (
        <figure className="my-10">
          <Image
            src={urlFor(value).width(1400).url()}
            alt={value.alt || ''}
            width={width}
            height={height}
            className="w-full h-auto"
          />
          {value.caption && (
            <figcaption className="text-mono-eyebrow mt-3">{value.caption}</figcaption>
          )}
        </figure>
      );
    },
  },
};

export function PortableText({ value }: { value: PortableTextProps['value'] }) {
  if (!value) return null;
  return <BasePortableText value={value} components={components} />;
}

/** Rough reading time, replacing Payload's `readingTime` beforeChange hook. */
export function readingTime(blocks: any[] | undefined): number {
  if (!blocks?.length) return 1;
  const words = blocks
    .filter((b) => b?._type === 'block')
    .flatMap((b) => (b.children || []).map((c: any) => c.text || ''))
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

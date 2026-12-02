import type { ReactNode } from 'react';
import Link from 'next/link';

import type { Background } from '@/sanity/backgrounds';

/**
 * The `01 / Services` eyebrow + headline pair that opens most sections.
 * Centralised so every block shares one rhythm instead of each re-deriving it.
 */
export function SectionHeading({
  num,
  label,
  heading,
  intro,
  action,
  onInk,
  align = 'start',
}: {
  num?: string;
  label?: string;
  heading?: string;
  intro?: string;
  action?: { href: string; label: string };
  onInk?: boolean;
  align?: 'start' | 'center';
}) {
  if (!num && !label && !heading && !intro) return null;
  const centered = align === 'center';

  return (
    <div
      className={`mb-12 flex flex-wrap gap-6 ${
        centered ? 'flex-col items-center text-center' : 'items-end justify-between'
      }`}
    >
      <div className={centered ? 'max-w-2xl' : ''}>
        {(num || label) && (
          <div className={`t-eyebrow mb-4 ${onInk ? 'text-on-ink-dim' : ''}`}>
            {num && <span className={onInk ? 'opacity-60' : 'text-muted-2'}>{num} / </span>}
            <span className={onInk ? '' : 'text-ink'}>{label}</span>
          </div>
        )}
        {heading && (
          <h2 className={`t-h2 m-0 ${onInk ? 'text-on-ink' : ''}`}>{heading}</h2>
        )}
        {intro && (
          <p
            className={`t-lead mt-5 max-w-[56ch] ${onInk ? 'text-on-ink-soft' : ''} ${
              centered ? 'mx-auto' : ''
            }`}
          >
            {intro}
          </p>
        )}
      </div>
      {action && !centered && (
        <Link
          href={action.href}
          className={`t-meta no-underline hover:text-accent transition-colors whitespace-nowrap ${
            onInk ? 'text-on-ink-dim hover:text-on-ink' : ''
          }`}
        >
          {action.label.toUpperCase()} →
        </Link>
      )}
    </div>
  );
}

/**
 * Wraps a section in its editor-chosen background and anchor id.
 * `ink` flips the whole block to the dark surface.
 */
export function SectionShell({
  background,
  anchor,
  className = '',
  children,
}: {
  background?: Background | null;
  anchor?: string | null;
  className?: string;
  children: ReactNode;
}) {
  const bg =
    background === 'ink'
      ? 'bg-ink text-on-ink'
      : background === 'paperAlt'
        ? 'bg-paper-2'
        : background === 'card'
          ? 'bg-card'
          : '';
  return (
    <section id={anchor || undefined} className={`${bg} ${className}`.trim()}>
      {children}
    </section>
  );
}

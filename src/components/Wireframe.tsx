import type { CSSProperties, ReactNode } from 'react';
import Image from 'next/image';

import { imageDimensions, urlFor } from '@/sanity/image';

/**
 * Sketch primitives. The hand-drawn look is deliberate brand, not scaffolding —
 * so these are tokenised rather than carrying their own hex values.
 *
 * `WFImage` now renders a real Sanity asset when one is set and falls back to
 * the dashed placeholder when it is not.
 */

export function WFBox({
  children,
  label,
  style,
  className,
  dense,
  solid,
  dark,
  accent,
}: {
  children?: ReactNode;
  label?: string;
  style?: CSSProperties;
  className?: string;
  dense?: boolean;
  solid?: boolean;
  dark?: boolean;
  accent?: string;
}) {
  return (
    <div
      className={`${dark ? 'border-[1.5px] border-solid border-ink' : 'rule'} ${className || ''}`}
      style={{
        position: 'relative',
        borderRadius: 3,
        background: solid ? 'var(--color-ink)' : accent || 'transparent',
        color: solid ? 'var(--color-paper)' : 'var(--color-ink)',
        padding: dense ? '6px 8px' : '10px 12px',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {label ? <div className="t-meta mb-1 opacity-70">{label}</div> : null}
      {children}
    </div>
  );
}

/** Dotted placeholder lines, standing in for unwritten copy. */
export function WFLines({
  count = 3,
  width = '100%',
  gap = 7,
  opacity = 0.4,
}: {
  count?: number;
  width?: string;
  gap?: number;
  opacity?: number;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap }}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            height: 6,
            width: i === count - 1 ? '58%' : width,
            background: `repeating-linear-gradient(90deg, rgb(95 88 73 / ${opacity}) 0 8px, transparent 8px 12px)`,
            borderRadius: 2,
          }}
        />
      ))}
    </div>
  );
}

export type SanityImageValue = {
  asset?: { _ref?: string; _id?: string } | null;
  alt?: string | null;
  caption?: string | null;
} | null;

/**
 * An image slot. Pass `image` and it renders the asset; leave it empty and the
 * dashed sketch placeholder takes its place, which is a valid finished state
 * here rather than a bug.
 */
export function WFImage({
  height = 120,
  width = '100%',
  caption = '[ image ]',
  image,
  alt,
  priority,
  style,
  className,
  onInk,
}: {
  height?: number | string;
  width?: number | string;
  caption?: string;
  image?: SanityImageValue;
  alt?: string;
  priority?: boolean;
  style?: CSSProperties;
  className?: string;
  onInk?: boolean;
}) {
  const ruleColor = onInk ? 'var(--color-line-on-ink)' : 'var(--color-rule)';

  if (image?.asset) {
    const { width: w, height: h } = imageDimensions(image);
    return (
      <div
        className={className}
        style={{
          height,
          width,
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 3,
          border: `1.5px solid ${onInk ? 'var(--color-line-on-ink)' : 'var(--color-line)'}`,
          background: 'var(--color-paper-2)',
          ...style,
        }}
      >
        <Image
          src={urlFor(image as never).width(1400).url()}
          alt={alt || image.alt || ''}
          width={w}
          height={h}
          priority={priority}
          sizes="(max-width: 768px) 100vw, 50vw"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>
    );
  }

  return (
    <div
      className={className}
      style={{
        height,
        width,
        border: `1.5px dashed ${ruleColor}`,
        borderRadius: 3,
        background: onInk
          ? 'repeating-linear-gradient(135deg, rgb(247 244 237 / .05) 0 6px, transparent 6px 14px)'
          : 'repeating-linear-gradient(135deg, rgb(95 88 73 / .09) 0 6px, transparent 6px 14px)',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: onInk ? 'var(--color-on-ink-dim)' : 'var(--color-muted-2)',
        fontSize: 11,
        fontWeight: 500,
        letterSpacing: '0.06em',
        fontFamily: 'var(--font-mono)',
        ...style,
      }}
    >
      {caption}
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        style={{ position: 'absolute', top: 8, right: 8, opacity: 0.45 }}
        aria-hidden
      >
        <rect x="3" y="5" width="18" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="9" cy="10" r="1.5" fill="currentColor" />
        <path d="M3 17l5-5 4 4 3-3 6 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

/** Rotated sticky note — a deliberate part of the identity. */
export function WFNote({
  children,
  rot = -2,
  color,
  className,
  style,
}: {
  children: ReactNode;
  rot?: number;
  color?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={className}
      style={{
        background: color || 'var(--color-note)',
        padding: '12px 14px',
        fontFamily: "'Caveat', cursive",
        fontSize: 16,
        fontWeight: 500,
        lineHeight: 1.3,
        color: 'var(--color-note-ink)',
        maxWidth: 224,
        boxShadow: 'var(--shadow-note)',
        transform: `rotate(${rot}deg)`,
        border: '1px solid var(--color-note-edge)',
        borderRadius: 2,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

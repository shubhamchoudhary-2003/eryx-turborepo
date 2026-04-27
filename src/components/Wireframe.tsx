import type { CSSProperties, ReactNode } from 'react';

// Wireframe primitives — faithful to /Downloads/wireframes/wf-shared.jsx.
// Used for inner pages that intentionally render in low-fi figma-sketch style.

const WF_LINE = '#6B6558';
const WF_INK = '#1A1A1A';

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
      className={className}
      style={{
        position: 'relative',
        border: dark ? `1.5px solid ${WF_INK}` : `1.5px dashed ${WF_LINE}`,
        borderRadius: 3,
        background: solid ? WF_INK : accent || 'transparent',
        color: solid ? '#FBFAF7' : WF_INK,
        padding: dense ? '6px 8px' : '10px 12px',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {label ? (
        <div
          style={{
            fontSize: 10,
            opacity: 0.55,
            marginBottom: 4,
            fontFamily: "ui-monospace, 'JetBrains Mono', monospace",
            letterSpacing: '.05em',
          }}
        >
          {label}
        </div>
      ) : null}
      {children}
    </div>
  );
}

// Squiggly dotted placeholder lines
export function WFLines({
  count = 3,
  width = '100%',
  gap = 6,
  opacity = 0.45,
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
            width: i === count - 1 ? '60%' : width,
            background: `repeating-linear-gradient(90deg, rgba(26,26,26,${opacity}) 0 8px, transparent 8px 12px)`,
            borderRadius: 2,
          }}
        />
      ))}
    </div>
  );
}

// Image placeholder with diagonal stripes + camera icon
export function WFImage({
  height = 120,
  width = '100%',
  caption = '[ image ]',
  style,
  className,
}: {
  height?: number | string;
  width?: number | string;
  caption?: string;
  style?: CSSProperties;
  className?: string;
}) {
  return (
    <div
      className={className}
      style={{
        height,
        width,
        border: `1.5px dashed ${WF_LINE}`,
        borderRadius: 3,
        background:
          'repeating-linear-gradient(135deg, rgba(107,101,88,.12) 0 6px, transparent 6px 14px)',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#8A8472',
        fontSize: 11,
        fontFamily: "ui-monospace, 'JetBrains Mono', monospace",
        ...style,
      }}
    >
      {caption}
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        style={{ position: 'absolute', top: 6, right: 6, opacity: 0.5 }}
        aria-hidden
      >
        <rect x="3" y="5" width="18" height="14" fill="none" stroke={WF_LINE} strokeWidth="1.5" />
        <circle cx="9" cy="10" r="1.5" fill={WF_LINE} />
        <path d="M3 17l5-5 4 4 3-3 6 6" fill="none" stroke={WF_LINE} strokeWidth="1.5" />
      </svg>
    </div>
  );
}

// Yellow rotated sticky-note
export function WFNote({
  children,
  rot = -2,
  color = '#FFF8DC',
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
        background: color,
        padding: '10px 12px',
        fontFamily: "'Caveat', cursive",
        fontSize: 15,
        lineHeight: 1.25,
        color: '#3a3528',
        maxWidth: 220,
        boxShadow: '2px 3px 6px rgba(0,0,0,.1)',
        transform: `rotate(${rot}deg)`,
        border: '1px solid rgba(0,0,0,.06)',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

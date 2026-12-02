import type { ReactNode } from 'react';

export type BadgeTone = 'default' | 'ink' | 'red' | 'green' | 'blue';

const TONE: Record<BadgeTone, string> = {
  default: 'border border-line text-ink-soft',
  ink: 'bg-ink text-paper',
  red: 'bg-red text-white',
  green: 'bg-green text-ink',
  blue: 'bg-blue text-white',
};

export function Badge({ tone = 'default', children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-1 font-mono-brand text-[11px] font-semibold uppercase tracking-[0.16em] ${TONE[tone]}`}
    >
      {children}
    </span>
  );
}

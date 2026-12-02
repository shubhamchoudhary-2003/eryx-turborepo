'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const ROUTES: Record<string, string> = {
  h: '/',
  w: '/work',
  s: '/services',
  a: '/about',
  p: '/pricing',
  b: '/blog',
  c: '/contact',
  o: '/process',
};

export function Keybinds() {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable) return;

      if (e.key === 'Escape') {
        setPending(null);
        setShowHelp(false);
        return;
      }
      if (e.key === '?') {
        setShowHelp((v) => !v);
        return;
      }
      if (e.key === '/') {
        e.preventDefault();
        router.push('/blog');
        return;
      }
      if (pending === 'g') {
        const dest = ROUTES[e.key.toLowerCase()];
        if (dest) router.push(dest);
        setPending(null);
        return;
      }
      if (e.key.toLowerCase() === 'g') {
        setPending('g');
        setTimeout(() => setPending((p) => (p === 'g' ? null : p)), 1500);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pending, router]);

  return (
    <>
      {pending && (
        <div className="fixed bottom-6 left-6 z-50 font-mono-brand text-[11.5px] uppercase tracking-[0.06em] bg-ink text-paper px-3 py-2">
          {pending} <span className="opacity-50">→</span>
        </div>
      )}
      {showHelp && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-6" onClick={() => setShowHelp(false)}>
          <div className="bg-paper border border-line-strong p-10 max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
            <div className="text-mono-eyebrow mb-6">Keyboard shortcuts</div>
            <div className="font-display text-4xl mb-6">Move fast.</div>
            <ul className="grid grid-cols-2 gap-3 list-none p-0 m-0 text-sm">
              {[
                ['g h', 'Home'], ['g s', 'Services'], ['g w', 'Work'], ['g o', 'Process'],
                ['g a', 'About'], ['g p', 'Pricing'], ['g b', 'Blog'], ['g c', 'Contact'],
                ['/', 'Search blog'], ['?', 'This help'], ['esc', 'Close / cancel'],
              ].map(([k, v]) => (
                <li key={k} className="flex items-center justify-between gap-3 border-b border-line py-2">
                  <kbd className="font-mono-brand text-[11.5px] uppercase tracking-[0.06em] bg-ink text-paper px-2 py-1">{k}</kbd>
                  <span className="text-muted">{v}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}

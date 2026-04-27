import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';

export default function NotFound() {
  return (
    <>
      <Nav />
      <main className="py-40 text-center">
        <div className="shell">
          <div className="font-display italic text-accent text-3xl mb-4">404</div>
          <h1 className="font-display text-[clamp(80px,12vw,200px)] leading-[0.9] tracking-[-0.03em] m-0">Not <em className="text-accent italic">found.</em></h1>
          <p className="text-muted mt-6 max-w-md mx-auto">That URL did not land on anything we have made. Try the homepage, or hit <kbd className="font-mono-brand text-[11px] bg-ink text-paper px-1.5 py-0.5 ml-1">?</kbd> for shortcuts.</p>
          <Link href="/" className="mt-10 inline-block bg-ink text-paper px-6 py-4 font-mono-brand text-xs uppercase tracking-[0.06em] no-underline hover:bg-accent transition-colors">Go home →</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}

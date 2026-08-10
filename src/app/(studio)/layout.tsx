/**
 * Root layout for the embedded Studio.
 *
 * Deliberately does NOT import `(frontend)/globals.css` — Tailwind's preflight
 * would override Sanity UI's own reset and break the Studio chrome.
 */
export const metadata = {
  title: 'Eryx Studio',
  robots: 'noindex',
};

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}

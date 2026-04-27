import { ImageResponse } from '@vercel/og';

export const runtime = 'edge';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = searchParams.get('title') || 'Eryx Innovations Lab';
  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 80,
          background: '#F4F1EA',
          color: '#0E0E0E',
          fontFamily: 'serif',
        }}
      >
        <div style={{ display: 'flex', gap: 12, fontFamily: 'monospace', fontSize: 18, letterSpacing: 2, textTransform: 'uppercase' }}>
          <span style={{ color: '#E63946' }}>■</span> ERYX INNOVATIONS LAB
        </div>
        <div style={{ fontSize: 88, lineHeight: 0.95, letterSpacing: -2 }}>{title}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'monospace', fontSize: 16, opacity: 0.6 }}>
          <span>eryxinnovationslab.com</span>
          <span>Faridabad → Worldwide</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}

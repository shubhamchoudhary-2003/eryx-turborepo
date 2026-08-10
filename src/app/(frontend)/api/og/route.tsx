import { ImageResponse } from '@vercel/og';

export const runtime = 'edge';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = (searchParams.get('title') || 'Eryx Innovations Lab').slice(0, 120);
  const subtitle = (searchParams.get('subtitle') || '').slice(0, 180);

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
        <div
          style={{
            display: 'flex',
            gap: 12,
            fontFamily: 'monospace',
            fontSize: 18,
            letterSpacing: 2,
            textTransform: 'uppercase',
          }}
        >
          <span style={{ color: '#E63946' }}>■</span> ERYX INNOVATIONS LAB
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ fontSize: title.length > 60 ? 64 : 88, lineHeight: 0.95, letterSpacing: -2 }}>
            {title}
          </div>
          {subtitle && (
            <div
              style={{
                fontFamily: 'monospace',
                fontSize: 24,
                lineHeight: 1.4,
                opacity: 0.62,
                maxWidth: 900,
              }}
            >
              {subtitle}
            </div>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: 'monospace',
            fontSize: 16,
            opacity: 0.6,
          }}
        >
          <span>eryxinnovationslab.com</span>
          <span>Faridabad → Worldwide</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}

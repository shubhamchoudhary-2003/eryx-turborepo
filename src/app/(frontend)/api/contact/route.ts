import { NextResponse } from 'next/server';
import { hasWriteToken, writeClient, writeTokenLooksValid } from '@/sanity/writeClient';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX = 5000;

const str = (v: unknown): string | undefined => {
  if (typeof v !== 'string') return undefined;
  const trimmed = v.trim();
  return trimmed ? trimmed.slice(0, MAX) : undefined;
};

export async function POST(request: Request) {
  if (!hasWriteToken || !writeTokenLooksValid) {
    console.error(
      hasWriteToken
        ? 'SANITY_API_WRITE_TOKEN is set but does not look like a Sanity token (expected an "sk"-prefixed value). Check for quotes or a truncated paste in the hosting env.'
        : 'SANITY_API_WRITE_TOKEN is not set — cannot store contact submissions.',
    );
    return NextResponse.json({ error: 'Form is not configured.' }, { status: 500 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const name = str(body.name);
  const email = str(body.email);
  const message = str(body.message);

  if (!name || !email || !message) {
    return NextResponse.json(
      { error: 'Name, email and message are required.' },
      { status: 400 },
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Please provide a valid email.' }, { status: 400 });
  }

  try {
    await writeClient.create({
      _type: 'submission',
      name,
      email,
      company: str(body.company),
      projectType: str(body.projectType),
      budget: str(body.budget),
      message,
      submittedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Failed to store contact submission:', err);
    return NextResponse.json({ error: 'Could not save your message.' }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}

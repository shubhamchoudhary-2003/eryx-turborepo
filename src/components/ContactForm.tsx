'use client';

import { useState } from 'react';

type Field = {
  type: 'text' | 'email' | 'textarea' | 'select';
  name: string;
  label: string;
  required?: boolean;
  options?: { value: string; label: string }[];
};

/**
 * Replaces Payload's form-builder-driven form. The fields are fixed here and
 * submissions are POSTed to /api/contact, which writes a `submission` document
 * to Sanity.
 */
const FIELDS: Field[] = [
  { type: 'text', name: 'name', label: 'Name', required: true },
  { type: 'email', name: 'email', label: 'Email', required: true },
  { type: 'text', name: 'company', label: 'Company' },
  {
    type: 'select',
    name: 'projectType',
    label: 'Project type',
    options: [
      { value: 'e-comm', label: 'E-comm' },
      { value: 'web-app', label: 'Web app' },
      { value: 'ai', label: 'AI' },
      { value: 'other', label: 'Other' },
    ],
  },
  {
    type: 'select',
    name: 'budget',
    label: 'Budget',
    options: [
      { value: '<25k', label: 'Under $25k' },
      { value: '25-75k', label: '$25k–$75k' },
      { value: '75k+', label: '$75k+' },
    ],
  },
  { type: 'textarea', name: 'message', label: 'Tell us about your project', required: true },
];

export function ContactForm({ fallbackEmail }: { fallbackEmail?: string }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus('sending');
    const payload = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('failed');
      setStatus('sent');
      form.reset();
    } catch {
      setStatus('error');
    }
  }

  if (status === 'sent') {
    return (
      <div
        className="p-10"
        style={{ border: '1.5px dashed #6B6558', borderRadius: 3 }}
      >
        <div className="font-display text-[36px] leading-tight mb-3">Got it.</div>
        <p className="text-muted">We will reply within a business day. Check your inbox.</p>
      </div>
    );
  }

  const inputBase =
    'w-full bg-transparent px-3 py-3 font-mono-brand text-[12px] focus:outline-none focus:border-ink';
  const dashed: React.CSSProperties = {
    border: '1.5px dashed #6B6558',
    borderRadius: 3,
  };

  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      {FIELDS.map((f) => (
        <label key={f.name} className="grid gap-2">
          <span className="font-mono-brand text-[10.5px] tracking-[0.08em] uppercase text-muted">
            ↳ {f.label}
            {f.required && <span className="text-accent ml-1">*</span>}
          </span>
          {f.type === 'textarea' ? (
            <textarea
              name={f.name}
              required={f.required}
              rows={5}
              className={inputBase}
              style={dashed}
            />
          ) : f.type === 'select' ? (
            <select name={f.name} required={f.required} className={inputBase} style={dashed}>
              <option value="">Select…</option>
              {(f.options || []).map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          ) : (
            <input
              type={f.type === 'email' ? 'email' : 'text'}
              name={f.name}
              required={f.required}
              className={inputBase}
              style={dashed}
            />
          )}
        </label>
      ))}
      <button
        type="submit"
        disabled={status === 'sending'}
        className="bg-ink text-paper px-6 py-4 font-mono-brand text-[11px] uppercase tracking-[0.08em] mt-2 hover:bg-accent transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
      >
        {status === 'sending' ? 'Sending…' : 'SEND PROJECT BRIEF →'}
      </button>
      {status === 'error' && (
        <p className="text-accent text-sm">
          Something went wrong. Email us at {fallbackEmail || 'hello@eryxinnovationslab.com'} instead.
        </p>
      )}
    </form>
  );
}

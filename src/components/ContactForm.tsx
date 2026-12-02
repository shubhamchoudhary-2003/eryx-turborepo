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
        className="p-6 sm:p-10 rule"
      >
        <div className="font-display text-[36px] leading-tight mb-3">Got it.</div>
        <p className="text-muted">We will reply within a business day. Check your inbox.</p>
      </div>
    );
  }

  const inputBase =
    'w-full bg-card border border-line px-4 py-3.5 font-mono-brand text-[16px] sm:text-[13px] transition-colors focus:outline-none focus:border-ink';

  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      {FIELDS.map((f) => (
        <label key={f.name} className="grid gap-2">
          <span className="font-mono-brand text-[11px] tracking-[0.18em] uppercase text-muted">
            ↳ {f.label}
            {f.required && <span className="text-accent ml-1">*</span>}
          </span>
          {f.type === 'textarea' ? (
            <textarea
              name={f.name}
              required={f.required}
              rows={5}
              className={inputBase}
            />
          ) : f.type === 'select' ? (
            <select name={f.name} required={f.required} className={inputBase}>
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
            />
          )}
        </label>
      ))}
      <button
        type="submit"
        disabled={status === 'sending'}
        className="btn btn-primary mt-2 cursor-pointer disabled:opacity-50"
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

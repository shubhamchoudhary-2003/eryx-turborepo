'use client';

import { useState } from 'react';

export function ContactForm({ form }: { form: any }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const fields = form?.fields || [
    { blockType: 'text', name: 'name', label: 'Name', required: true },
    { blockType: 'email', name: 'email', label: 'Email', required: true },
    { blockType: 'text', name: 'company', label: 'Company' },
    {
      blockType: 'select',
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
      blockType: 'select',
      name: 'budget',
      label: 'Budget',
      options: [
        { value: '<25k', label: 'Under $25k' },
        { value: '25-75k', label: '$25k–$75k' },
        { value: '75k+', label: '$75k+' },
      ],
    },
    {
      blockType: 'textarea',
      name: 'message',
      label: 'Tell us about your project',
      required: true,
    },
  ];

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('sending');
    const fd = new FormData(e.currentTarget);
    const submissionData = Array.from(fd.entries()).map(([field, value]) => ({
      field,
      value: String(value),
    }));
    try {
      const res = await fetch('/api/form-submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ form: form?.id, submissionData }),
      });
      if (!res.ok) throw new Error('failed');
      setStatus('sent');
      (e.target as HTMLFormElement).reset();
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
      {fields.map((f: any) => (
        <label key={f.name} className="grid gap-2">
          <span className="font-mono-brand text-[10.5px] tracking-[0.08em] uppercase text-muted">
            ↳ {f.label}
            {f.required && <span className="text-accent ml-1">*</span>}
          </span>
          {f.blockType === 'textarea' ? (
            <textarea
              name={f.name}
              required={f.required}
              rows={5}
              className={inputBase}
              style={dashed}
            />
          ) : f.blockType === 'select' ? (
            <select name={f.name} required={f.required} className={inputBase} style={dashed}>
              <option value="">Select…</option>
              {(f.options || []).map((o: any) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          ) : (
            <input
              type={f.blockType === 'email' ? 'email' : 'text'}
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
          Something went wrong. Email us at hello@eryxinnovationslab.com instead.
        </p>
      )}
    </form>
  );
}

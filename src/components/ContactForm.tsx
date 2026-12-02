'use client';

import { useState } from 'react';

import { Button, Field, Input, Select, Textarea, type SelectOption } from './ui';

type Field = {
  type: 'text' | 'email' | 'textarea' | 'select';
  name: string;
  label: string;
  required?: boolean;
  placeholder?: string;
  options?: SelectOption[];
};

/**
 * Replaces Payload's form-builder-driven form. The fields are fixed here and
 * submissions are POSTed to /api/contact, which writes a `submission` document
 * to Sanity.
 */
const FIELDS: Field[] = [
  { type: 'text', name: 'name', label: 'Name', required: true, placeholder: 'Your name' },
  { type: 'email', name: 'email', label: 'Email', required: true, placeholder: 'you@company.com' },
  { type: 'text', name: 'company', label: 'Company', placeholder: 'Optional' },
  {
    type: 'select',
    name: 'projectType',
    label: 'Project type',
    options: [
      { value: 'e-comm', label: 'E-commerce', hint: 'Medusa, headless storefronts, migrations' },
      { value: 'web-app', label: 'Web application', hint: 'SaaS, dashboards, internal tools' },
      { value: 'ai', label: 'AI system', hint: 'Agents, RAG, workflow automation' },
      { value: 'other', label: 'Something else' },
    ],
  },
  {
    type: 'select',
    name: 'budget',
    label: 'Budget',
    options: [
      { value: '<25k', label: 'Under $25k' },
      { value: '25-75k', label: '$25k – $75k' },
      { value: '75k+', label: '$75k and up' },
    ],
  },
  {
    type: 'textarea',
    name: 'message',
    label: 'Tell us about your project',
    required: true,
    placeholder: 'What are you building, and where are you stuck?',
  },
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

  return (
    <form onSubmit={onSubmit} className="grid gap-6">
      {FIELDS.map((f) => {
        const id = `contact-${f.name}`;
        return (
          <Field key={f.name} id={id} label={f.label} required={f.required}>
            {f.type === 'textarea' ? (
              <Textarea id={id} name={f.name} required={f.required} rows={5} placeholder={f.placeholder} />
            ) : f.type === 'select' ? (
              <Select id={id} name={f.name} required={f.required} options={f.options || []} />
            ) : (
              <Input
                id={id}
                type={f.type}
                name={f.name}
                required={f.required}
                placeholder={f.placeholder}
                autoComplete={f.name === 'company' ? 'organization' : f.name}
              />
            )}
          </Field>
        );
      })}
      <Button type="submit" disabled={status === 'sending'} arrow={status !== 'sending'} className="mt-2">
        {status === 'sending' ? 'Sending…' : 'Send project brief'}
      </Button>
      {status === 'error' && (
        <p className="text-accent text-sm">
          Something went wrong. Email us at {fallbackEmail || 'shubham@eryxinnovationslab.com'} instead.
        </p>
      )}
    </form>
  );
}

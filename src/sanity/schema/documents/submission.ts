import { defineField, defineType } from 'sanity';

/**
 * Contact form entries, written by `src/app/(frontend)/api/contact/route.ts`.
 * Replaces Payload's form-builder `form-submissions` collection. Read-only in
 * the Studio — these are records, not editable content.
 */
export const submission = defineType({
  name: 'submission',
  title: 'Submission',
  type: 'document',
  readOnly: true,
  fields: [
    defineField({ name: 'name', type: 'string' }),
    defineField({ name: 'email', type: 'string' }),
    defineField({ name: 'company', type: 'string' }),
    defineField({ name: 'projectType', title: 'Project type', type: 'string' }),
    defineField({ name: 'budget', type: 'string' }),
    defineField({ name: 'message', type: 'text', rows: 6 }),
    defineField({ name: 'submittedAt', title: 'Submitted at', type: 'datetime' }),
  ],
  orderings: [
    {
      title: 'Newest',
      name: 'submittedAtDesc',
      by: [{ field: 'submittedAt', direction: 'desc' }],
    },
  ],
  preview: {
    select: { title: 'name', email: 'email', submittedAt: 'submittedAt' },
    prepare: ({ title, email, submittedAt }) => ({
      title: title || email || 'Submission',
      subtitle: submittedAt
        ? `${email ? `${email} · ` : ''}${new Date(submittedAt).toLocaleString('en-GB')}`
        : email,
    }),
  },
});

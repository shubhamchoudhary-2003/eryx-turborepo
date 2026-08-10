import { defineArrayMember, defineField, defineType } from 'sanity';

export const caseStudy = defineType({
  name: 'caseStudy',
  title: 'Case Study',
  type: 'document',
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'body', title: 'Body' },
    { name: 'metrics', title: 'Metrics' },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({ name: 'title', type: 'string', group: 'content', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      type: 'slug',
      group: 'content',
      options: { source: 'title', maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'client', type: 'string', group: 'content', validation: (r) => r.required() }),
    defineField({ name: 'year', type: 'number', group: 'content' }),
    defineField({ name: 'url', type: 'url', group: 'content', description: 'Live site URL' }),
    defineField({ name: 'scope', type: 'string', group: 'content', description: 'e.g. "Checkout"' }),
    defineField({ name: 'timeline', type: 'string', group: 'content', description: 'e.g. "6 weeks"' }),
    defineField({
      name: 'category',
      type: 'string',
      group: 'content',
      description: 'Used by the /work filter pills',
      options: {
        list: [
          { title: 'E-comm', value: 'E-COMM' },
          { title: 'SaaS', value: 'SAAS' },
          { title: 'B2B', value: 'B2B' },
          { title: 'AI', value: 'AI' },
          { title: 'Admin', value: 'ADMIN' },
        ],
      },
    }),
    defineField({
      name: 'tagline',
      type: 'string',
      group: 'content',
      description: 'Short label, e.g. "FEATURED · 2025"',
    }),
    defineField({ name: 'summary', type: 'text', rows: 3, group: 'content' }),
    defineField({
      name: 'brief',
      type: 'text',
      rows: 8,
      group: 'content',
      description: 'Long brief shown on the case study detail page',
    }),
    defineField({ name: 'cover', type: 'imageWithAlt', group: 'content' }),
    defineField({
      name: 'accentColor',
      type: 'string',
      group: 'content',
      initialValue: '#3B5BA9',
      description: 'Hex used for the card background gradient',
    }),
    defineField({
      name: 'tags',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({ type: 'labelItem' })],
    }),
    defineField({
      name: 'body',
      type: 'array',
      group: 'body',
      of: [defineArrayMember({ type: 'richText' }), defineArrayMember({ type: 'mediaBlock' })],
    }),
    defineField({
      name: 'metrics',
      type: 'array',
      group: 'metrics',
      of: [defineArrayMember({ type: 'metric' })],
    }),
    defineField({ name: 'seo', type: 'seo', group: 'seo' }),
  ],
  orderings: [
    { title: 'Year, newest', name: 'yearDesc', by: [{ field: 'year', direction: 'desc' }] },
  ],
  preview: {
    select: { title: 'title', client: 'client', year: 'year', media: 'cover' },
    prepare: ({ title, client, year, media }) => ({
      title,
      subtitle: [client, year].filter(Boolean).join(' · '),
      media,
    }),
  },
});

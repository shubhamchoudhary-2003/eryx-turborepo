import { defineArrayMember, defineField, defineType } from 'sanity';

export const service = defineType({
  name: 'service',
  title: 'Service',
  type: 'document',
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({
      name: 'number',
      type: 'string',
      group: 'content',
      description: 'e.g. "01" — also the sort order on /services',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'title', type: 'string', group: 'content', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      type: 'slug',
      group: 'content',
      options: { source: 'title', maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'tagline', type: 'string', group: 'content' }),
    defineField({ name: 'description', type: 'text', rows: 3, group: 'content' }),
    defineField({
      name: 'capabilities',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({ type: 'labelItem' })],
    }),
    defineField({
      name: 'deliverables',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({ type: 'labelItem' })],
      description: 'Shown on /services. Falls back to capabilities when empty.',
    }),
    defineField({ name: 'icon', type: 'imageWithAlt', group: 'content' }),
    defineField({
      name: 'pattern',
      type: 'array',
      group: 'content',
      description: '6-cell colour pattern. Each cell: empty, R, G or B.',
      of: [
        defineArrayMember({
          type: 'string',
          options: {
            list: [
              { title: 'Empty', value: '' },
              { title: 'Red', value: 'R' },
              { title: 'Green', value: 'G' },
              { title: 'Blue', value: 'B' },
            ],
          },
        }),
      ],
      validation: (r) => r.length(6),
    }),
    defineField({ name: 'seo', type: 'seo', group: 'seo' }),
  ],
  orderings: [
    {
      title: 'Number',
      name: 'numberAsc',
      by: [{ field: 'number', direction: 'asc' }],
    },
  ],
  preview: {
    select: { title: 'title', subtitle: 'number' },
    prepare: ({ title, subtitle }) => ({ title, subtitle: subtitle ? `SERVICE_${subtitle}` : undefined }),
  },
});

import { defineField, defineType } from 'sanity';

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Testimonial',
  type: 'document',
  fields: [
    defineField({ name: 'quote', type: 'text', rows: 4, validation: (r) => r.required() }),
    defineField({
      name: 'authorName',
      title: 'Author name',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'authorRole', title: 'Author role', type: 'string' }),
    defineField({ name: 'company', type: 'string' }),
    defineField({ name: 'avatar', type: 'imageWithAlt' }),
    defineField({
      name: 'related',
      title: 'Related case study',
      type: 'reference',
      to: [{ type: 'caseStudy' }],
    }),
  ],
  preview: {
    select: { title: 'authorName', subtitle: 'company', media: 'avatar' },
  },
});

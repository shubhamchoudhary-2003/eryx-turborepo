import { defineArrayMember, defineField, defineType } from 'sanity';

export const pricingPlan = defineType({
  name: 'pricingPlan',
  title: 'Pricing Plan',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'subtitle', type: 'string' }),
    defineField({
      name: 'price',
      type: 'string',
      description: 'Display string, e.g. "$8k–18k"',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'priceNote', title: 'Price note', type: 'string' }),
    defineField({
      name: 'features',
      type: 'array',
      of: [defineArrayMember({ type: 'labelItem' })],
    }),
    defineField({ name: 'cta', type: 'ctaGroup' }),
    defineField({ name: 'featured', type: 'boolean', initialValue: false }),
    defineField({
      name: 'order',
      type: 'number',
      initialValue: 0,
      description: 'Lower numbers appear first.',
    }),
  ],
  orderings: [{ title: 'Order', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] }],
  preview: {
    select: { title: 'title', price: 'price', featured: 'featured' },
    prepare: ({ title, price, featured }) => ({
      title: featured ? `${title} ★` : title,
      subtitle: price,
    }),
  },
});

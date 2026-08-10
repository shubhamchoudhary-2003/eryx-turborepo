import { defineArrayMember, defineField, defineType } from 'sanity';

/**
 * Page layout blocks — a direct port of Payload's `src/blocks/index.ts`.
 *
 * Field names are kept verbatim so `src/components/blocks/*.tsx` can read them
 * unchanged. The `_type` of each block is the registry key in
 * `src/components/BlockRenderer.tsx`.
 *
 * One rename: the block is `testimonialBlock`, not `testimonial`, because
 * Sanity type names share one namespace with document types and there is
 * already a `testimonial` document.
 */

const eyebrow = (num: string, label: string) => [
  defineField({ name: 'eyebrowNum', title: 'Eyebrow number', type: 'string', initialValue: num }),
  defineField({ name: 'eyebrowLabel', title: 'Eyebrow label', type: 'string', initialValue: label }),
];

export const hero = defineType({
  name: 'hero',
  title: 'Hero',
  type: 'object',
  fields: [
    defineField({ name: 'eyebrow', type: 'string' }),
    defineField({
      name: 'eyebrowTags',
      title: 'Eyebrow tags',
      type: 'array',
      of: [defineArrayMember({ type: 'labelItem' })],
      description:
        'Bracketed [ TAG ] chips separated by bullets, e.g. [ DIGITAL_AGENCY ] • [ EST_2021 ] • [ FARIDABAD / GLOBAL ]',
    }),
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'titleEm',
      title: 'Title (accented)',
      type: 'string',
      description: 'Accented portion appended to the end of the headline',
    }),
    defineField({ name: 'subtitle', type: 'text', rows: 3 }),
    defineField({ name: 'cta', type: 'heroCta' }),
    defineField({ name: 'meta', type: 'array', of: [defineArrayMember({ type: 'labelValue' })] }),
  ],
  preview: {
    select: { title: 'title', subtitle: 'titleEm' },
    prepare: ({ title, subtitle }) => ({
      title: [title, subtitle].filter(Boolean).join(' '),
      subtitle: 'Hero',
    }),
  },
});

export const servicesGrid = defineType({
  name: 'servicesGrid',
  title: 'Services Grid',
  type: 'object',
  fields: [
    ...eyebrow('01', 'Services'),
    defineField({ name: 'heading', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'intro', type: 'text', rows: 3 }),
    defineField({
      name: 'services',
      type: 'array',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'service' }] })],
    }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare: ({ title }) => ({ title: title || 'Services Grid', subtitle: 'Services Grid' }),
  },
});

export const workGrid = defineType({
  name: 'workGrid',
  title: 'Work Grid',
  type: 'object',
  fields: [
    ...eyebrow('02', 'Selected Work'),
    defineField({ name: 'heading', type: 'string' }),
    defineField({
      name: 'caseStudies',
      title: 'Case studies',
      type: 'array',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'caseStudy' }] })],
    }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare: ({ title }) => ({ title: title || 'Work Grid', subtitle: 'Work Grid' }),
  },
});

export const processSteps = defineType({
  name: 'processSteps',
  title: 'Process Steps',
  type: 'object',
  fields: [
    ...eyebrow('03', 'Process'),
    defineField({ name: 'heading', type: 'string', initialValue: 'How we ship' }),
    defineField({ name: 'steps', type: 'array', of: [defineArrayMember({ type: 'processStep' })] }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare: ({ title }) => ({ title: title || 'Process Steps', subtitle: 'Process Steps' }),
  },
});

export const stack = defineType({
  name: 'stack',
  title: 'Stack',
  type: 'object',
  fields: [
    ...eyebrow('04', 'Stack'),
    defineField({ name: 'label', type: 'string', initialValue: 'WE WORK WITH' }),
    defineField({ name: 'items', type: 'array', of: [defineArrayMember({ type: 'labelItem' })] }),
  ],
  preview: {
    select: { title: 'label' },
    prepare: ({ title }) => ({ title: title || 'Stack', subtitle: 'Stack' }),
  },
});

export const trustedBy = defineType({
  name: 'trustedBy',
  title: 'Trusted By',
  type: 'object',
  fields: [
    defineField({ name: 'label', type: 'string', initialValue: 'TRUSTED BY ↳' }),
    defineField({ name: 'logos', type: 'array', of: [defineArrayMember({ type: 'labelItem' })] }),
  ],
  preview: {
    select: { title: 'label' },
    prepare: ({ title }) => ({ title: title || 'Trusted By', subtitle: 'Trusted By' }),
  },
});

export const testimonialBlock = defineType({
  name: 'testimonialBlock',
  title: 'Testimonial',
  type: 'object',
  fields: [
    ...eyebrow('05', 'Testimonial'),
    defineField({
      name: 'testimonial',
      type: 'reference',
      to: [{ type: 'testimonial' }],
      validation: (r) => r.required(),
    }),
  ],
  preview: {
    select: { title: 'testimonial.authorName' },
    prepare: ({ title }) => ({ title: title || 'Testimonial', subtitle: 'Testimonial' }),
  },
});

export const pricingTable = defineType({
  name: 'pricingTable',
  title: 'Pricing Table',
  type: 'object',
  fields: [
    ...eyebrow('05', 'Pricing'),
    defineField({ name: 'heading', type: 'string' }),
    defineField({ name: 'intro', type: 'text', rows: 3 }),
    defineField({
      name: 'plans',
      type: 'array',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'pricingPlan' }] })],
    }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare: ({ title }) => ({ title: title || 'Pricing Table', subtitle: 'Pricing Table' }),
  },
});

export const cta = defineType({
  name: 'cta',
  title: 'CTA',
  type: 'object',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'titleEm', title: 'Title (accented)', type: 'string' }),
    defineField({ name: 'subtitle', type: 'text', rows: 2 }),
    defineField({ name: 'primaryLabel', type: 'string' }),
    defineField({ name: 'primaryHref', type: 'string' }),
    defineField({ name: 'secondaryLabel', type: 'string' }),
    defineField({ name: 'secondaryHref', type: 'string' }),
  ],
  preview: {
    select: { title: 'title', subtitle: 'titleEm' },
    prepare: ({ title, subtitle }) => ({
      title: [title, subtitle].filter(Boolean).join(' '),
      subtitle: 'CTA',
    }),
  },
});

export const richText = defineType({
  name: 'richText',
  title: 'Rich Text',
  type: 'object',
  fields: [
    defineField({ name: 'eyebrow', type: 'string' }),
    defineField({ name: 'content', type: 'richTextContent' }),
  ],
  preview: {
    select: { eyebrow: 'eyebrow', content: 'content' },
    prepare: ({ eyebrow, content }) => {
      const first = (content || []).find((b: any) => b._type === 'block');
      const text = first?.children?.map((c: any) => c.text).join('') || '';
      return { title: eyebrow || text || 'Rich Text', subtitle: 'Rich Text' };
    },
  },
});

export const mediaBlock = defineType({
  name: 'mediaBlock',
  title: 'Media',
  type: 'object',
  fields: [
    defineField({ name: 'media', type: 'imageWithAlt', validation: (r) => r.required() }),
    defineField({ name: 'caption', type: 'string' }),
    defineField({
      name: 'size',
      type: 'string',
      initialValue: 'wide',
      options: {
        list: [
          { title: 'Inline', value: 'inline' },
          { title: 'Wide', value: 'wide' },
          { title: 'Full bleed', value: 'full' },
        ],
        layout: 'radio',
      },
    }),
  ],
  preview: {
    select: { title: 'caption', media: 'media' },
    prepare: ({ title, media }) => ({ title: title || 'Media', subtitle: 'Media', media }),
  },
});

export const blogList = defineType({
  name: 'blogList',
  title: 'Blog List',
  type: 'object',
  fields: [
    ...eyebrow('06', 'Blog'),
    defineField({ name: 'heading', type: 'string' }),
    defineField({
      name: 'mode',
      type: 'string',
      initialValue: 'latest',
      options: {
        list: [
          { title: 'Latest posts', value: 'latest' },
          { title: 'Hand-picked', value: 'picked' },
        ],
        layout: 'radio',
      },
    }),
    defineField({
      name: 'limit',
      type: 'number',
      initialValue: 3,
      hidden: ({ parent }) => parent?.mode !== 'latest',
      validation: (r) => r.min(1).max(12),
    }),
    defineField({
      name: 'posts',
      type: 'array',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'post' }] })],
      hidden: ({ parent }) => parent?.mode !== 'picked',
    }),
  ],
  preview: {
    select: { title: 'heading', mode: 'mode' },
    prepare: ({ title, mode }) => ({
      title: title || 'Blog List',
      subtitle: `Blog List · ${mode === 'picked' ? 'hand-picked' : 'latest'}`,
    }),
  },
});

/** Order here is the order editors see in the "Add block" menu. */
export const blockObjects = [
  hero,
  servicesGrid,
  workGrid,
  processSteps,
  stack,
  trustedBy,
  testimonialBlock,
  pricingTable,
  cta,
  richText,
  mediaBlock,
  blogList,
];

export const ALL_BLOCK_TYPES = blockObjects.map((b) => ({ type: b.name }));

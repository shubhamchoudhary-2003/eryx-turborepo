import {
  BillIcon,
  BlockContentIcon,
  BlockquoteIcon,
  BulbOutlineIcon,
  DocumentTextIcon,
  HelpCircleIcon,
  ImageIcon,
  ImagesIcon,
  RocketIcon,
  SplitHorizontalIcon,
  SplitVerticalIcon,
  StarIcon,
  TagIcon,
  ThLargeIcon,
  TrendUpwardIcon,
  UsersIcon,
} from '@/sanity/icons';
import { defineArrayMember, defineField, defineType } from 'sanity';

import { defineSection, eyebrowFields } from '../helpers/defineSection';

/**
 * The section library — what an editor can stack to build a page.
 *
 * `defineSection` gives every one of these a Background, Anchor id and Vertical
 * space control under an "Appearance" tab, so blocks are composable rather than
 * fixed to one look.
 *
 * The block is `testimonialBlock`, not `testimonial`, because Sanity type names
 * share one namespace with document types and a `testimonial` document exists.
 */

export const hero = defineSection({
  name: 'hero',
  title: 'Hero',
  icon: RocketIcon,
  hideBackground: false,
  fields: [
    defineField({ name: 'eyebrow', type: 'string' }),
    defineField({
      name: 'eyebrowTags',
      title: 'Eyebrow tags',
      type: 'array',
      of: [defineArrayMember({ type: 'labelItem' })],
      description: 'Bracketed [ TAG ] chips, e.g. [ DIGITAL_AGENCY ] • [ EST_2021 ]',
    }),
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'titleEm',
      title: 'Title — accent',
      type: 'string',
      description: 'Set in the accent red at the end of the headline.',
    }),
    defineField({ name: 'subtitle', type: 'text', rows: 3 }),
    defineField({ name: 'cta', type: 'heroCta' }),
    defineField({ name: 'meta', type: 'array', of: [defineArrayMember({ type: 'labelValue' })] }),
  ],
  preview: {
    select: { title: 'title', subtitle: 'titleEm' },
    prepare: ({ title, subtitle }) => ({
      title: [title, subtitle].filter(Boolean).join(' ') || 'Hero',
      subtitle: 'Hero',
    }),
  },
});

export const servicesGrid = defineSection({
  name: 'servicesGrid',
  title: 'Services Grid',
  icon: ThLargeIcon,
  fields: [
    ...eyebrowFields('01', 'Services'),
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

export const workGrid = defineSection({
  name: 'workGrid',
  title: 'Work Grid',
  icon: ImagesIcon,
  fields: [
    ...eyebrowFields('02', 'Selected Work'),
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

export const processSteps = defineSection({
  name: 'processSteps',
  title: 'Process Steps',
  icon: SplitVerticalIcon,
  fields: [
    ...eyebrowFields('03', 'Process'),
    defineField({ name: 'heading', type: 'string', initialValue: 'How we ship' }),
    defineField({ name: 'steps', type: 'array', of: [defineArrayMember({ type: 'processStep' })] }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare: ({ title }) => ({ title: title || 'Process Steps', subtitle: 'Process Steps' }),
  },
});

export const stack = defineSection({
  name: 'stack',
  title: 'Stack',
  icon: TagIcon,
  fields: [
    ...eyebrowFields('04', 'Stack'),
    defineField({ name: 'label', type: 'string', initialValue: 'WE WORK WITH' }),
    defineField({ name: 'items', type: 'array', of: [defineArrayMember({ type: 'labelItem' })] }),
  ],
  preview: {
    select: { title: 'label' },
    prepare: ({ title }) => ({ title: title || 'Stack', subtitle: 'Stack' }),
  },
});

export const trustedBy = defineSection({
  name: 'trustedBy',
  title: 'Trusted By',
  icon: StarIcon,
  fields: [
    defineField({ name: 'label', type: 'string', initialValue: 'TRUSTED BY ↳' }),
    defineField({ name: 'logos', type: 'array', of: [defineArrayMember({ type: 'labelItem' })] }),
  ],
  preview: {
    select: { title: 'label' },
    prepare: ({ title }) => ({ title: title || 'Trusted By', subtitle: 'Trusted By' }),
  },
});

export const testimonialBlock = defineSection({
  name: 'testimonialBlock',
  title: 'Testimonial',
  icon: BlockquoteIcon,
  fields: [
    ...eyebrowFields('05', 'Testimonial'),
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

export const pricingTable = defineSection({
  name: 'pricingTable',
  title: 'Pricing Table',
  icon: BillIcon,
  fields: [
    ...eyebrowFields('06', 'Pricing'),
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

export const cta = defineSection({
  name: 'cta',
  title: 'CTA',
  icon: BulbOutlineIcon,
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'titleEm', title: 'Title — accent', type: 'string' }),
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

export const richText = defineSection({
  name: 'richText',
  title: 'Rich Text',
  icon: DocumentTextIcon,
  fields: [
    defineField({ name: 'eyebrow', type: 'string' }),
    defineField({ name: 'content', type: 'richTextContent' }),
    defineField({
      name: 'width',
      title: 'Column width',
      type: 'string',
      initialValue: 'article',
      options: {
        list: [
          { title: 'Article (720px)', value: 'article' },
          { title: 'Inner (1160px)', value: 'inner' },
        ],
        layout: 'radio',
      },
      group: 'appearance',
    }),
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

export const mediaBlock = defineSection({
  name: 'mediaBlock',
  title: 'Media',
  icon: ImageIcon,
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
      group: 'appearance',
    }),
  ],
  preview: {
    select: { title: 'caption', media: 'media' },
    prepare: ({ title, media }) => ({ title: title || 'Media', subtitle: 'Media', media }),
  },
});

export const blogList = defineSection({
  name: 'blogList',
  title: 'Blog List',
  icon: BlockContentIcon,
  fields: [
    ...eyebrowFields('07', 'Field notes'),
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

/* ---------------------------------------------------------------------------
   New sections
   ------------------------------------------------------------------------ */

export const imageText = defineSection({
  name: 'imageText',
  title: 'Image + Text',
  icon: SplitHorizontalIcon,
  fields: [
    ...eyebrowFields('', 'About'),
    defineField({ name: 'heading', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'body', type: 'richTextContent' }),
    defineField({ name: 'image', type: 'imageWithAlt' }),
    defineField({
      name: 'imageSide',
      title: 'Image side',
      type: 'string',
      initialValue: 'end',
      options: {
        list: [
          { title: 'Left of the text', value: 'start' },
          { title: 'Right of the text', value: 'end' },
        ],
        layout: 'radio',
      },
      group: 'appearance',
    }),
    defineField({
      name: 'ctas',
      title: 'Buttons',
      type: 'array',
      of: [defineArrayMember({ type: 'link' })],
      validation: (r) => r.max(2),
    }),
  ],
  preview: {
    select: { title: 'heading', media: 'image' },
    prepare: ({ title, media }) => ({ title: title || 'Image + Text', subtitle: 'Image + Text', media }),
  },
});

export const cards = defineSection({
  name: 'cards',
  title: 'Cards',
  icon: ThLargeIcon,
  fields: [
    ...eyebrowFields('', 'Highlights'),
    defineField({ name: 'heading', type: 'string' }),
    defineField({ name: 'intro', type: 'text', rows: 3 }),
    defineField({
      name: 'columns',
      type: 'number',
      initialValue: 3,
      options: { list: [2, 3, 4] },
      group: 'appearance',
    }),
    defineField({
      name: 'items',
      title: 'Cards',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'card',
          fields: [
            defineField({ name: 'label', type: 'string', description: 'Small mono label, e.g. "01"' }),
            defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'body', type: 'text', rows: 3 }),
            defineField({ name: 'icon', type: 'imageWithAlt' }),
            defineField({ name: 'link', type: 'link' }),
          ],
          preview: { select: { title: 'title', subtitle: 'body', media: 'icon' } },
        }),
      ],
    }),
  ],
  preview: {
    select: { title: 'heading', items: 'items' },
    prepare: ({ title, items }) => ({
      title: title || 'Cards',
      subtitle: `Cards · ${(items || []).length} item(s)`,
    }),
  },
});

export const stats = defineSection({
  name: 'stats',
  title: 'Stats',
  icon: TrendUpwardIcon,
  fields: [
    ...eyebrowFields('', 'By the numbers'),
    defineField({ name: 'heading', type: 'string' }),
    defineField({
      name: 'items',
      title: 'Statistics',
      type: 'array',
      validation: (r) => r.max(4),
      of: [defineArrayMember({ type: 'metric' })],
    }),
  ],
  preview: {
    select: { title: 'heading', items: 'items' },
    prepare: ({ title, items }) => ({
      title: title || 'Stats',
      subtitle: `Stats · ${(items || []).length} value(s)`,
    }),
  },
});

export const faq = defineSection({
  name: 'faq',
  title: 'FAQ',
  icon: HelpCircleIcon,
  fields: [
    ...eyebrowFields('', 'FAQ'),
    defineField({ name: 'heading', type: 'string' }),
    defineField({
      name: 'items',
      title: 'Questions',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'faqItem',
          fields: [
            defineField({ name: 'question', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'answer', type: 'richTextContent', validation: (r) => r.required() }),
          ],
          preview: { select: { title: 'question' } },
        }),
      ],
    }),
  ],
  preview: {
    select: { title: 'heading', items: 'items' },
    prepare: ({ title, items }) => ({
      title: title || 'FAQ',
      subtitle: `FAQ · ${(items || []).length} question(s)`,
    }),
  },
});

export const teamGrid = defineSection({
  name: 'teamGrid',
  title: 'Team',
  icon: UsersIcon,
  fields: [
    ...eyebrowFields('', 'Team'),
    defineField({ name: 'heading', type: 'string' }),
    defineField({
      name: 'members',
      type: 'array',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'teamMember' }] })],
      description: 'Leave empty to show everyone, ordered by their sort value.',
    }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare: ({ title }) => ({ title: title || 'Team', subtitle: 'Team' }),
  },
});

/** Order here is the order editors see in the "Add section" menu. */
export const blockObjects = [
  hero,
  richText,
  imageText,
  cards,
  servicesGrid,
  workGrid,
  processSteps,
  stats,
  faq,
  testimonialBlock,
  pricingTable,
  blogList,
  teamGrid,
  stack,
  trustedBy,
  mediaBlock,
  cta,
];

export const ALL_BLOCK_TYPES = blockObjects.map((b) => ({ type: b.name }));

import type { Block } from 'payload';

export const HeroBlock: Block = {
  slug: 'hero',
  labels: { singular: 'Hero', plural: 'Heroes' },
  fields: [
    { name: 'eyebrow', type: 'text', localized: true },
    { name: 'tagBefore', type: 'text', localized: true, admin: { description: '(legacy) e.g. "Booking projects · Q3 2026"' } },
    { name: 'tagAfter', type: 'text', localized: true, admin: { description: '(legacy) e.g. "Faridabad → Worldwide"' } },
    {
      name: 'eyebrowTags',
      type: 'array',
      labels: { singular: 'Eyebrow tag', plural: 'Eyebrow tags' },
      admin: { description: 'Bracketed [ TAG ] chips separated by bullets, e.g. [ DIGITAL_AGENCY ] • [ EST_2021 ] • [ FARIDABAD / GLOBAL ]' },
      fields: [{ name: 'label', type: 'text', required: true, localized: true }],
    },
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'titleEm', type: 'text', localized: true, admin: { description: 'Italic accented portion at the end' } },
    { name: 'subtitle', type: 'textarea', localized: true },
    {
      name: 'cta',
      type: 'group',
      fields: [
        { name: 'primaryLabel', type: 'text', localized: true },
        { name: 'primaryHref', type: 'text' },
        { name: 'secondaryLabel', type: 'text', localized: true },
        { name: 'secondaryHref', type: 'text' },
      ],
    },
    {
      name: 'meta',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', localized: true },
        { name: 'value', type: 'text', localized: true },
      ],
    },
  ],
};

export const ServicesGridBlock: Block = {
  slug: 'servicesGrid',
  labels: { singular: 'Services Grid', plural: 'Services Grids' },
  fields: [
    { name: 'eyebrowNum', type: 'text', defaultValue: '01' },
    { name: 'eyebrowLabel', type: 'text', localized: true, defaultValue: 'Services' },
    { name: 'heading', type: 'text', required: true, localized: true },
    { name: 'intro', type: 'textarea', localized: true },
    {
      name: 'services',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
    },
  ],
};

export const WorkGridBlock: Block = {
  slug: 'workGrid',
  labels: { singular: 'Work Grid', plural: 'Work Grids' },
  fields: [
    { name: 'eyebrowNum', type: 'text', defaultValue: '02' },
    { name: 'eyebrowLabel', type: 'text', localized: true, defaultValue: 'Selected Work' },
    { name: 'heading', type: 'text', localized: true },
    {
      name: 'caseStudies',
      type: 'relationship',
      relationTo: 'caseStudies',
      hasMany: true,
    },
  ],
};

export const TestimonialBlock: Block = {
  slug: 'testimonial',
  labels: { singular: 'Testimonial', plural: 'Testimonials' },
  fields: [
    { name: 'eyebrowNum', type: 'text', defaultValue: '05' },
    { name: 'eyebrowLabel', type: 'text', localized: true, defaultValue: 'Testimonial' },
    {
      name: 'testimonial',
      type: 'relationship',
      relationTo: 'testimonials',
      required: true,
    },
  ],
};

export const PricingTableBlock: Block = {
  slug: 'pricingTable',
  labels: { singular: 'Pricing Table', plural: 'Pricing Tables' },
  fields: [
    { name: 'eyebrowNum', type: 'text', defaultValue: '05' },
    { name: 'eyebrowLabel', type: 'text', localized: true, defaultValue: 'Pricing' },
    { name: 'heading', type: 'text', localized: true },
    { name: 'intro', type: 'textarea', localized: true },
    {
      name: 'plans',
      type: 'relationship',
      relationTo: 'pricingPlans',
      hasMany: true,
    },
  ],
};

export const CTABlock: Block = {
  slug: 'cta',
  labels: { singular: 'CTA', plural: 'CTAs' },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'titleEm', type: 'text', localized: true },
    { name: 'subtitle', type: 'textarea', localized: true },
    { name: 'primaryLabel', type: 'text', localized: true },
    { name: 'primaryHref', type: 'text' },
    { name: 'secondaryLabel', type: 'text', localized: true },
    { name: 'secondaryHref', type: 'text' },
  ],
};

export const RichTextBlock: Block = {
  slug: 'richText',
  labels: { singular: 'Rich Text', plural: 'Rich Text Blocks' },
  fields: [
    { name: 'eyebrow', type: 'text', localized: true },
    { name: 'content', type: 'richText', localized: true },
  ],
};

export const MediaBlock: Block = {
  slug: 'mediaBlock',
  labels: { singular: 'Media', plural: 'Media Blocks' },
  fields: [
    { name: 'media', type: 'upload', relationTo: 'media', required: true },
    { name: 'caption', type: 'text', localized: true },
    {
      name: 'size',
      type: 'select',
      defaultValue: 'wide',
      options: [
        { label: 'Inline', value: 'inline' },
        { label: 'Wide', value: 'wide' },
        { label: 'Full bleed', value: 'full' },
      ],
    },
  ],
};

export const BlogListBlock: Block = {
  slug: 'blogList',
  labels: { singular: 'Blog List', plural: 'Blog Lists' },
  fields: [
    { name: 'eyebrowNum', type: 'text', defaultValue: '06' },
    { name: 'eyebrowLabel', type: 'text', localized: true, defaultValue: 'Blog' },
    { name: 'heading', type: 'text', localized: true },
    {
      name: 'mode',
      type: 'select',
      defaultValue: 'latest',
      options: [
        { label: 'Latest posts', value: 'latest' },
        { label: 'Hand-picked', value: 'picked' },
      ],
    },
    {
      name: 'limit',
      type: 'number',
      defaultValue: 3,
      admin: { condition: (_: any, s: any) => s?.mode === 'latest' },
    },
    {
      name: 'posts',
      type: 'relationship',
      relationTo: 'posts',
      hasMany: true,
      admin: { condition: (_: any, s: any) => s?.mode === 'picked' },
    },
  ],
};

export const ProcessStepsBlock: Block = {
  slug: 'processSteps',
  labels: { singular: 'Process Steps', plural: 'Process Steps' },
  fields: [
    { name: 'eyebrowNum', type: 'text', defaultValue: '03' },
    { name: 'eyebrowLabel', type: 'text', localized: true, defaultValue: 'Process' },
    { name: 'heading', type: 'text', localized: true, defaultValue: 'How we ship' },
    {
      name: 'steps',
      type: 'array',
      labels: { singular: 'Step', plural: 'Steps' },
      fields: [
        { name: 'number', type: 'text', admin: { description: 'e.g. "01"' } },
        { name: 'title', type: 'text', required: true, localized: true },
        { name: 'description', type: 'text', localized: true },
      ],
    },
  ],
};

export const TrustedByBlock: Block = {
  slug: 'trustedBy',
  labels: { singular: 'Trusted By', plural: 'Trusted By Strips' },
  fields: [
    { name: 'label', type: 'text', defaultValue: 'TRUSTED BY ↳' },
    {
      name: 'logos',
      type: 'array',
      labels: { singular: 'Logo', plural: 'Logos' },
      fields: [{ name: 'label', type: 'text', required: true }],
    },
  ],
};

export const StackBlock: Block = {
  slug: 'stack',
  labels: { singular: 'Stack', plural: 'Stacks' },
  fields: [
    { name: 'eyebrowNum', type: 'text', defaultValue: '04' },
    { name: 'eyebrowLabel', type: 'text', localized: true, defaultValue: 'Stack' },
    { name: 'label', type: 'text', localized: true, defaultValue: 'WE WORK WITH' },
    {
      name: 'items',
      type: 'array',
      labels: { singular: 'Item', plural: 'Items' },
      fields: [{ name: 'label', type: 'text', required: true }],
    },
  ],
};

export const ALL_BLOCKS = [
  HeroBlock,
  ServicesGridBlock,
  WorkGridBlock,
  ProcessStepsBlock,
  StackBlock,
  TrustedByBlock,
  TestimonialBlock,
  PricingTableBlock,
  CTABlock,
  RichTextBlock,
  MediaBlock,
  BlogListBlock,
];

import { defineField, defineType } from 'sanity';

/**
 * Small reusable objects. `labelItem` stands in for Payload's
 * `array: [{ name: 'label', type: 'text' }]` pattern, which the frontend
 * components read as `{ label }` — keep that shape.
 */

export const labelItem = defineType({
  name: 'labelItem',
  title: 'Item',
  type: 'object',
  fields: [defineField({ name: 'label', type: 'string', validation: (r) => r.required() })],
  preview: { select: { title: 'label' } },
});

export const link = defineType({
  name: 'link',
  title: 'Link',
  type: 'object',
  fields: [
    defineField({ name: 'label', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'href', type: 'string', validation: (r) => r.required() }),
  ],
  preview: { select: { title: 'label', subtitle: 'href' } },
});

export const numberedLink = defineType({
  name: 'numberedLink',
  title: 'Link',
  type: 'object',
  fields: [
    defineField({
      name: 'number',
      type: 'string',
      description: 'e.g. "01"',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'label', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'href', type: 'string', validation: (r) => r.required() }),
  ],
  preview: { select: { title: 'label', subtitle: 'href', description: 'number' } },
});

export const metric = defineType({
  name: 'metric',
  title: 'Metric',
  type: 'object',
  fields: [
    defineField({ name: 'label', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'value', type: 'string', validation: (r) => r.required() }),
  ],
  preview: { select: { title: 'value', subtitle: 'label' } },
});

export const labelValue = defineType({
  name: 'labelValue',
  title: 'Meta',
  type: 'object',
  fields: [
    defineField({ name: 'label', type: 'string' }),
    defineField({ name: 'value', type: 'string' }),
  ],
  preview: { select: { title: 'label', subtitle: 'value' } },
});

export const ctaGroup = defineType({
  name: 'ctaGroup',
  title: 'CTA',
  type: 'object',
  options: { columns: 2 },
  fields: [
    defineField({ name: 'label', type: 'string' }),
    defineField({ name: 'href', type: 'string' }),
  ],
});

export const heroCta = defineType({
  name: 'heroCta',
  title: 'CTAs',
  type: 'object',
  fields: [
    defineField({ name: 'primaryLabel', type: 'string' }),
    defineField({ name: 'primaryHref', type: 'string' }),
    defineField({ name: 'secondaryLabel', type: 'string' }),
    defineField({ name: 'secondaryHref', type: 'string' }),
  ],
});

export const processStep = defineType({
  name: 'processStep',
  title: 'Step',
  type: 'object',
  fields: [
    defineField({ name: 'number', type: 'string', description: 'e.g. "01"' }),
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'description', type: 'string' }),
  ],
  preview: { select: { title: 'title', subtitle: 'description', description: 'number' } },
});

export const footerColumn = defineType({
  name: 'footerColumn',
  title: 'Column',
  type: 'object',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'links', type: 'array', of: [{ type: 'link' }] }),
  ],
  preview: { select: { title: 'title' } },
});

/** Replaces Payload's `upload` fields. Alt text lives on the field, not the asset. */
export const imageWithAlt = defineType({
  name: 'imageWithAlt',
  title: 'Image',
  type: 'image',
  options: { hotspot: true },
  fields: [
    defineField({
      name: 'alt',
      title: 'Alt text',
      type: 'string',
      description: 'Describe the image for screen readers.',
    }),
    defineField({ name: 'caption', type: 'string' }),
  ],
});

/** Replaces the seoPlugin fields on Pages, Posts, Case Studies and Services. */
export const seo = defineType({
  name: 'seo',
  title: 'SEO',
  type: 'object',
  options: { collapsible: true, collapsed: true },
  fields: [
    defineField({
      name: 'metaTitle',
      type: 'string',
      description: 'Falls back to the document title. " — Eryx Innovations Lab" is appended.',
    }),
    defineField({ name: 'metaDescription', type: 'text', rows: 3 }),
    defineField({ name: 'metaImage', type: 'imageWithAlt' }),
  ],
});

/** Portable Text — replaces Payload's Lexical `richText` field type. */
export const richTextContent = defineType({
  name: 'richTextContent',
  title: 'Content',
  type: 'array',
  of: [
    {
      type: 'block',
      styles: [
        { title: 'Normal', value: 'normal' },
        { title: 'H1', value: 'h1' },
        { title: 'H2', value: 'h2' },
        { title: 'H3', value: 'h3' },
        { title: 'H4', value: 'h4' },
        { title: 'Quote', value: 'blockquote' },
      ],
      lists: [
        { title: 'Bullet', value: 'bullet' },
        { title: 'Numbered', value: 'number' },
      ],
      marks: {
        decorators: [
          { title: 'Bold', value: 'strong' },
          { title: 'Italic', value: 'em' },
          { title: 'Code', value: 'code' },
          { title: 'Underline', value: 'underline' },
          { title: 'Strike', value: 'strike-through' },
        ],
        annotations: [
          {
            name: 'link',
            title: 'Link',
            type: 'object',
            fields: [
              {
                name: 'href',
                type: 'url',
                title: 'URL',
                validation: (r: any) =>
                  r.uri({ allowRelative: true, scheme: ['http', 'https', 'mailto', 'tel'] }),
              },
            ],
          },
        ],
      },
    },
    { type: 'imageWithAlt' },
  ],
});

export const sharedObjects = [
  labelItem,
  link,
  numberedLink,
  metric,
  labelValue,
  ctaGroup,
  heroCta,
  processStep,
  footerColumn,
  imageWithAlt,
  seo,
  richTextContent,
];

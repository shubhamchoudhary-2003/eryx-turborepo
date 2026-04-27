import type { CollectionConfig } from 'payload';
import { isAdminOrEditor, publishedOnly } from '../access';
import { RichTextBlock, MediaBlock } from '../blocks';

export const CaseStudies: CollectionConfig = {
  slug: 'caseStudies',
  labels: { singular: 'Case Study', plural: 'Case Studies' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'client', 'year', 'updatedAt'],
    group: 'Content',
  },
  access: {
    read: publishedOnly,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  versions: { drafts: true },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: { position: 'sidebar' },
    },
    { name: 'client', type: 'text', required: true },
    { name: 'year', type: 'number' },
    { name: 'url', type: 'text', admin: { description: 'Live site URL' } },
    { name: 'scope', type: 'text', admin: { description: 'e.g. "Checkout"' } },
    { name: 'timeline', type: 'text', admin: { description: 'e.g. "6 weeks"' } },
    {
      name: 'category',
      type: 'select',
      options: [
        { label: 'E-comm', value: 'E-COMM' },
        { label: 'SaaS', value: 'SAAS' },
        { label: 'B2B', value: 'B2B' },
        { label: 'AI', value: 'AI' },
        { label: 'Admin', value: 'ADMIN' },
      ],
      admin: { description: 'Used by /work filter pills' },
    },
    { name: 'brief', type: 'textarea', localized: true, admin: { description: 'Long brief for case study detail' } },
    {
      name: 'tagline',
      type: 'text',
      localized: true,
      admin: { description: 'Short label, e.g. "FEATURED · 2025"' },
    },
    { name: 'summary', type: 'textarea', localized: true },
    {
      name: 'cover',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'accentColor',
      type: 'text',
      defaultValue: '#3B5BA9',
      admin: { description: 'Hex used for the card background gradient' },
    },
    {
      name: 'tags',
      type: 'array',
      fields: [{ name: 'label', type: 'text', required: true }],
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Body',
          fields: [
            {
              name: 'body',
              type: 'blocks',
              blocks: [RichTextBlock, MediaBlock],
            },
          ],
        },
        {
          label: 'Metrics',
          fields: [
            {
              name: 'metrics',
              type: 'array',
              fields: [
                { name: 'label', type: 'text', required: true, localized: true },
                { name: 'value', type: 'text', required: true },
              ],
            },
          ],
        },
      ],
    },
  ],
};

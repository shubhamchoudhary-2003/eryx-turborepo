import type { CollectionConfig } from 'payload';
import { isAdminOrEditor, publishedOnly } from '../access';

export const Services: CollectionConfig = {
  slug: 'services',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['number', 'title', 'updatedAt'],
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
    { name: 'number', type: 'text', required: true, admin: { description: 'e.g. "01"' } },
    { name: 'title', type: 'text', required: true, localized: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: { position: 'sidebar' },
    },
    { name: 'tagline', type: 'text', localized: true },
    { name: 'description', type: 'textarea', localized: true },
    {
      name: 'capabilities',
      type: 'array',
      fields: [{ name: 'label', type: 'text', required: true, localized: true }],
    },
    {
      name: 'deliverables',
      type: 'array',
      fields: [{ name: 'label', type: 'text', required: true, localized: true }],
    },
    {
      name: 'icon',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'pattern',
      type: 'array',
      maxRows: 6,
      minRows: 6,
      admin: { description: '6-cell color pattern. Each cell: empty, R, G, or B' },
      fields: [
        {
          name: 'color',
          type: 'select',
          options: [
            { label: 'Empty', value: '' },
            { label: 'Red', value: 'R' },
            { label: 'Green', value: 'G' },
            { label: 'Blue', value: 'B' },
          ],
          defaultValue: '',
        },
      ],
    },
  ],
};

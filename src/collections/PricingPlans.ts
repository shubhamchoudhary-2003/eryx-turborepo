import type { CollectionConfig } from 'payload';
import { anyone, isAdminOrEditor } from '../access';

export const PricingPlans: CollectionConfig = {
  slug: 'pricingPlans',
  labels: { singular: 'Pricing Plan', plural: 'Pricing Plans' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'price', 'featured', 'order'],
    group: 'Content',
  },
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  defaultSort: 'order',
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'subtitle', type: 'text', localized: true },
    {
      name: 'price',
      type: 'text',
      required: true,
      admin: { description: 'Display string, e.g. "$8k–18k"' },
    },
    { name: 'priceNote', type: 'text', localized: true },
    {
      name: 'features',
      type: 'array',
      fields: [{ name: 'label', type: 'text', required: true, localized: true }],
    },
    {
      name: 'cta',
      type: 'group',
      fields: [
        { name: 'label', type: 'text', localized: true },
        { name: 'href', type: 'text' },
      ],
    },
    { name: 'featured', type: 'checkbox', defaultValue: false },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
};

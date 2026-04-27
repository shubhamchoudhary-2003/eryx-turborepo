import type { GlobalConfig } from 'payload';
import { anyone, isAdminOrEditor } from '../access';

export const Header: GlobalConfig = {
  slug: 'header',
  admin: { group: 'Settings' },
  access: { read: anyone, update: isAdminOrEditor },
  fields: [
    {
      name: 'links',
      type: 'array',
      fields: [
        { name: 'number', type: 'text', required: true, admin: { description: 'e.g. "01"' } },
        { name: 'label', type: 'text', required: true, localized: true },
        { name: 'href', type: 'text', required: true },
      ],
    },
    {
      name: 'cta',
      type: 'group',
      fields: [
        { name: 'label', type: 'text', localized: true, defaultValue: 'Start a project' },
        { name: 'href', type: 'text', defaultValue: '/contact' },
      ],
    },
  ],
};

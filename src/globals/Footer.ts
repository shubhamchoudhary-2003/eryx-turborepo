import type { GlobalConfig } from 'payload';
import { anyone, isAdminOrEditor } from '../access';

export const Footer: GlobalConfig = {
  slug: 'footer',
  admin: { group: 'Settings' },
  access: { read: anyone, update: isAdminOrEditor },
  fields: [
    { name: 'tagline', type: 'textarea', localized: true },
    {
      name: 'columns',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true, localized: true },
        {
          name: 'links',
          type: 'array',
          fields: [
            { name: 'label', type: 'text', required: true, localized: true },
            { name: 'href', type: 'text', required: true },
          ],
        },
      ],
    },
    { name: 'copyright', type: 'text', localized: true },
  ],
};

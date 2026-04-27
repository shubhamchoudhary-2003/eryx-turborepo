import type { GlobalConfig } from 'payload';
import { anyone, isAdminOrEditor } from '../access';

export const SiteSettings: GlobalConfig = {
  slug: 'siteSettings',
  admin: { group: 'Settings' },
  access: { read: anyone, update: isAdminOrEditor },
  fields: [
    { name: 'siteName', type: 'text', required: true, defaultValue: 'Eryx Innovations Lab' },
    { name: 'tagline', type: 'text', localized: true },
    { name: 'contactEmail', type: 'email' },
    { name: 'location', type: 'text', defaultValue: 'Faridabad → Worldwide' },
    { name: 'bookingNote', type: 'text', localized: true, defaultValue: 'Booking projects · Q3 2026' },
    {
      name: 'socials',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
      ],
    },
    {
      name: 'theme',
      type: 'group',
      fields: [
        { name: 'accent', type: 'text', defaultValue: '#E63946' },
        { name: 'ink', type: 'text', defaultValue: '#0E0E0E' },
        { name: 'paper', type: 'text', defaultValue: '#F4F1EA' },
      ],
    },
  ],
};

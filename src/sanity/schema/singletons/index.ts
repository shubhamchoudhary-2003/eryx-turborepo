import { defineArrayMember, defineField, defineType } from 'sanity';

/**
 * Ports Payload's three globals. Each is a document with a fixed `_id` equal to
 * its type name, pinned in `src/sanity/structure.ts` and hidden from the generic
 * "create new" lists.
 */

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  fields: [
    defineField({
      name: 'siteName',
      type: 'string',
      initialValue: 'Eryx Innovations Lab',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'tagline', type: 'string' }),
    defineField({ name: 'contactEmail', title: 'Contact email', type: 'string' }),
    defineField({ name: 'location', type: 'string', initialValue: 'Faridabad → Worldwide' }),
    defineField({
      name: 'bookingNote',
      title: 'Booking note',
      type: 'string',
      initialValue: 'Booking projects · Q3 2026',
    }),
    defineField({ name: 'socials', type: 'array', of: [defineArrayMember({ type: 'link' })] }),
    defineField({
      name: 'theme',
      type: 'object',
      options: { collapsible: true, collapsed: true },
      fields: [
        defineField({ name: 'accent', type: 'string', initialValue: '#E63946' }),
        defineField({ name: 'ink', type: 'string', initialValue: '#0E0E0E' }),
        defineField({ name: 'paper', type: 'string', initialValue: '#F4F1EA' }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: 'Site Settings' }) },
});

export const header = defineType({
  name: 'header',
  title: 'Header',
  type: 'document',
  fields: [
    defineField({ name: 'links', type: 'array', of: [defineArrayMember({ type: 'numberedLink' })] }),
    defineField({ name: 'cta', type: 'ctaGroup' }),
  ],
  preview: { prepare: () => ({ title: 'Header' }) },
});

export const footer = defineType({
  name: 'footer',
  title: 'Footer',
  type: 'document',
  fields: [
    defineField({ name: 'tagline', type: 'text', rows: 3 }),
    defineField({
      name: 'columns',
      type: 'array',
      of: [defineArrayMember({ type: 'footerColumn' })],
    }),
    defineField({ name: 'copyright', type: 'string' }),
  ],
  preview: { prepare: () => ({ title: 'Footer' }) },
});

export const singletons = [siteSettings, header, footer];

/** Type names that must never appear in the generic document list. */
export const SINGLETON_TYPES: Set<string> = new Set(singletons.map((s) => s.name));

import { defineArrayMember, defineField, defineType } from 'sanity';

/**
 * Replaces Payload's `users` collection. Studio login is handled by Sanity, so
 * this document carries only the editorial byline data that the blog needs.
 */
export const author = defineType({
  name: 'author',
  title: 'Author',
  type: 'document',
  fields: [
    defineField({ name: 'name', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'email', type: 'string' }),
    defineField({
      name: 'bio',
      type: 'text',
      rows: 3,
      description: 'Used on blog post author cards.',
    }),
    defineField({ name: 'avatar', type: 'imageWithAlt' }),
    defineField({ name: 'links', type: 'array', of: [defineArrayMember({ type: 'link' })] }),
  ],
  preview: { select: { title: 'name', subtitle: 'email', media: 'avatar' } },
});

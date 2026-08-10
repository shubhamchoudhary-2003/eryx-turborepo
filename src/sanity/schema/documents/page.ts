import { defineArrayMember, defineField, defineType } from 'sanity';
import { ALL_BLOCK_TYPES } from '../objects/blocks';

export const page = defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      group: 'content',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      group: 'content',
      description: 'URL slug. Use "home" for the homepage.',
      options: { source: 'title', maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'parent',
      type: 'reference',
      group: 'content',
      to: [{ type: 'page' }],
      description: 'Optional parent page, for nested URLs.',
    }),
    defineField({ name: 'excerpt', type: 'text', rows: 3, group: 'content' }),
    defineField({
      name: 'layout',
      title: 'Sections',
      type: 'array',
      group: 'content',
      of: ALL_BLOCK_TYPES.map((b) => defineArrayMember(b)),
      // A filterable, icon-led menu — with 17 section types a plain dropdown
      // becomes unusable.
      options: {
        insertMenu: {
          filter: true,
          showIcons: true,
          views: [{ name: 'grid', previewImageUrl: undefined }, { name: 'list' }],
        },
      },
      validation: (r) => r.min(1),
    }),
    defineField({ name: 'seo', type: 'seo', group: 'seo' }),
  ],
  preview: {
    select: { title: 'title', subtitle: 'slug.current' },
    prepare: ({ title, subtitle }) => ({ title, subtitle: subtitle ? `/${subtitle}` : undefined }),
  },
});

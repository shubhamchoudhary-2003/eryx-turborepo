import { defineArrayMember, defineField, defineType } from 'sanity';

export const post = defineType({
  name: 'post',
  title: 'Post',
  type: 'document',
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'meta', title: 'Meta' },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({ name: 'title', type: 'string', group: 'content', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      type: 'slug',
      group: 'content',
      options: { source: 'title', maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'excerpt', type: 'text', rows: 3, group: 'content' }),
    defineField({ name: 'cover', type: 'imageWithAlt', group: 'content' }),
    defineField({ name: 'body', type: 'richTextContent', group: 'content' }),
    defineField({
      name: 'faq',
      title: 'FAQ',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({ type: 'faqItem' })],
      description:
        'Rendered below the article and emitted as FAQPage structured data. Four to six questions is the sweet spot.',
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published at',
      type: 'datetime',
      group: 'meta',
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: 'updatedAt',
      title: 'Last updated',
      type: 'datetime',
      group: 'meta',
      description:
        'Drives `dateModified`. Bump it whenever the substance changes — freshness is a ranking input.',
    }),
    defineField({
      name: 'source',
      type: 'string',
      group: 'meta',
      readOnly: true,
      hidden: true,
      description: 'Set to "markdown" for posts managed by content/blog/*.md.',
    }),
    defineField({
      name: 'authors',
      type: 'array',
      group: 'meta',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'author' }] })],
    }),
    defineField({
      name: 'categories',
      type: 'array',
      group: 'meta',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'category' }] })],
    }),
    defineField({
      name: 'tags',
      type: 'array',
      group: 'meta',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'tag' }] })],
    }),
    defineField({ name: 'seo', type: 'seo', group: 'seo' }),
  ],
  orderings: [
    {
      title: 'Published, newest',
      name: 'publishedAtDesc',
      by: [{ field: 'publishedAt', direction: 'desc' }],
    },
  ],
  preview: {
    select: { title: 'title', publishedAt: 'publishedAt', media: 'cover' },
    prepare: ({ title, publishedAt, media }) => ({
      title,
      subtitle: publishedAt ? new Date(publishedAt).toLocaleDateString('en-GB') : 'Unscheduled',
      media,
    }),
  },
});

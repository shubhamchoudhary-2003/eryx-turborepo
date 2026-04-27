import type { CollectionConfig } from 'payload';
import { isAdminOrEditor, publishedOnly } from '../access';

const calcReadingTime = (content: any): number => {
  if (!content) return 1;
  const text = JSON.stringify(content);
  const words = text.split(/\s+/).length;
  return Math.max(1, Math.round(words / 220));
};

export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'authors', 'publishedAt', '_status'],
    group: 'Blog',
  },
  access: {
    read: publishedOnly,
    create: ({ req: { user } }) =>
      user?.role === 'admin' || user?.role === 'editor' || user?.role === 'author',
    update: ({ req: { user } }) => {
      if (!user) return false;
      if (user.role === 'admin' || user.role === 'editor') return true;
      if (user.role === 'author') {
        return { authors: { contains: user.id } };
      }
      return false;
    },
    delete: isAdminOrEditor,
  },
  versions: {
    drafts: { autosave: { interval: 800 } },
    maxPerDoc: 25,
  },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'authors',
      type: 'relationship',
      relationTo: 'users',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'categories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'tags',
      type: 'relationship',
      relationTo: 'tags',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    { name: 'excerpt', type: 'textarea', localized: true },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    { name: 'body', type: 'richText', localized: true },
    {
      name: 'allowMdx',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Enable MDX components in the body.' },
    },
    {
      name: 'readingTime',
      type: 'number',
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Auto-computed minutes',
      },
      hooks: {
        beforeChange: [
          ({ siblingData }) => calcReadingTime(siblingData.body),
        ],
      },
    },
  ],
};

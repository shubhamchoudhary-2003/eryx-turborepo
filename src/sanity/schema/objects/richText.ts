import { defineArrayMember, defineField, defineType } from 'sanity';

/**
 * The rich text editor.
 *
 * Beyond plain blocks it carries image, code, callout, video embed, divider and
 * a pull quote, so a long-form post or case study can be built entirely from
 * the editor without a developer adding a section.
 */

export const codeBlock = defineType({
  name: 'codeBlock',
  title: 'Code',
  type: 'object',
  fields: [
    defineField({
      name: 'language',
      type: 'string',
      initialValue: 'typescript',
      options: {
        list: [
          { title: 'TypeScript', value: 'typescript' },
          { title: 'JavaScript', value: 'javascript' },
          { title: 'TSX / JSX', value: 'tsx' },
          { title: 'JSON', value: 'json' },
          { title: 'GROQ', value: 'groq' },
          { title: 'SQL', value: 'sql' },
          { title: 'Shell', value: 'bash' },
          { title: 'CSS', value: 'css' },
          { title: 'HTML', value: 'html' },
          { title: 'Plain text', value: 'text' },
        ],
      },
    }),
    defineField({ name: 'filename', type: 'string', description: 'Optional, shown above the code.' }),
    defineField({ name: 'code', type: 'text', rows: 12, validation: (r) => r.required() }),
  ],
  preview: {
    select: { filename: 'filename', language: 'language', code: 'code' },
    prepare: ({ filename, language, code }) => ({
      title: filename || `${language} snippet`,
      subtitle: (code || '').split('\n')[0]?.slice(0, 60),
    }),
  },
});

export const callout = defineType({
  name: 'callout',
  title: 'Callout',
  type: 'object',
  fields: [
    defineField({
      name: 'tone',
      type: 'string',
      initialValue: 'note',
      options: {
        list: [
          { title: 'Note', value: 'note' },
          { title: 'Tip', value: 'tip' },
          { title: 'Warning', value: 'warning' },
          { title: 'Sticky note', value: 'sticky' },
        ],
        layout: 'radio',
      },
    }),
    defineField({ name: 'title', type: 'string' }),
    defineField({
      name: 'body',
      type: 'array',
      of: [defineArrayMember({ type: 'block', styles: [{ title: 'Normal', value: 'normal' }] })],
      validation: (r) => r.required(),
    }),
  ],
  preview: {
    select: { title: 'title', tone: 'tone', body: 'body' },
    prepare: ({ title, tone, body }) => {
      const first = (body || []).find((b: any) => b._type === 'block');
      return {
        title: title || first?.children?.map((c: any) => c.text).join('') || 'Callout',
        subtitle: `Callout · ${tone}`,
      };
    },
  },
});

export const videoEmbed = defineType({
  name: 'videoEmbed',
  title: 'Video',
  type: 'object',
  fields: [
    defineField({
      name: 'url',
      type: 'url',
      title: 'YouTube or Vimeo URL',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'caption', type: 'string' }),
  ],
  preview: {
    select: { title: 'caption', subtitle: 'url' },
    prepare: ({ title, subtitle }) => ({ title: title || 'Video', subtitle }),
  },
});

export const divider = defineType({
  name: 'divider',
  title: 'Divider',
  type: 'object',
  fields: [
    defineField({
      name: 'style',
      type: 'string',
      initialValue: 'dashed',
      options: {
        list: [
          { title: 'Dashed rule', value: 'dashed' },
          { title: 'Solid rule', value: 'solid' },
          { title: 'Asterisks', value: 'asterisk' },
        ],
        layout: 'radio',
      },
    }),
  ],
  preview: { select: { style: 'style' }, prepare: ({ style }) => ({ title: `Divider · ${style}` }) },
});

export const tableRow = defineType({
  name: 'tableRow',
  title: 'Row',
  type: 'object',
  fields: [
    defineField({
      name: 'cells',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      validation: (r) => r.required(),
    }),
  ],
  preview: {
    select: { cells: 'cells' },
    prepare: ({ cells }) => ({ title: (cells || []).join(' · ') }),
  },
});

/**
 * A comparison table. Long-form commerce writing lives on side-by-side
 * comparisons, and a real `<table>` reads better to both people and crawlers
 * than a bulleted approximation of one.
 */
export const dataTable = defineType({
  name: 'dataTable',
  title: 'Table',
  type: 'object',
  fields: [
    defineField({ name: 'caption', type: 'string' }),
    defineField({
      name: 'headers',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'rows',
      type: 'array',
      of: [defineArrayMember({ type: 'tableRow' })],
      validation: (r) => r.required(),
    }),
  ],
  preview: {
    select: { caption: 'caption', headers: 'headers', rows: 'rows' },
    prepare: ({ caption, headers, rows }) => ({
      title: caption || (headers || []).join(' · ') || 'Table',
      subtitle: `Table · ${(rows || []).length} rows`,
    }),
  },
});

export const pullQuote = defineType({
  name: 'pullQuote',
  title: 'Pull quote',
  type: 'object',
  fields: [
    defineField({ name: 'quote', type: 'text', rows: 3, validation: (r) => r.required() }),
    defineField({ name: 'attribution', type: 'string' }),
  ],
  preview: {
    select: { title: 'quote', subtitle: 'attribution' },
  },
});

/** The editor itself. */
export const richTextContent = defineType({
  name: 'richTextContent',
  title: 'Content',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        { title: 'Normal', value: 'normal' },
        { title: 'Heading 1', value: 'h1' },
        { title: 'Heading 2', value: 'h2' },
        { title: 'Heading 3', value: 'h3' },
        { title: 'Heading 4', value: 'h4' },
        { title: 'Quote', value: 'blockquote' },
        { title: 'Lead paragraph', value: 'lead' },
      ],
      lists: [
        { title: 'Bullet', value: 'bullet' },
        { title: 'Numbered', value: 'number' },
      ],
      marks: {
        decorators: [
          { title: 'Bold', value: 'strong' },
          { title: 'Italic', value: 'em' },
          { title: 'Underline', value: 'underline' },
          { title: 'Strike', value: 'strike-through' },
          { title: 'Code', value: 'code' },
          { title: 'Highlight', value: 'highlight' },
        ],
        annotations: [
          {
            name: 'link',
            title: 'External link',
            type: 'object',
            fields: [
              defineField({
                name: 'href',
                type: 'url',
                title: 'URL',
                validation: (r) =>
                  r.required().uri({
                    allowRelative: true,
                    scheme: ['http', 'https', 'mailto', 'tel'],
                  }),
              }),
              defineField({
                name: 'newTab',
                title: 'Open in a new tab',
                type: 'boolean',
                initialValue: false,
              }),
            ],
          },
          {
            name: 'internalLink',
            title: 'Link to a page on this site',
            type: 'object',
            fields: [
              defineField({
                name: 'reference',
                type: 'reference',
                to: [{ type: 'page' }, { type: 'post' }, { type: 'caseStudy' }, { type: 'service' }],
                validation: (r) => r.required(),
              }),
            ],
          },
        ],
      },
    }),
    defineArrayMember({ type: 'imageWithAlt' }),
    defineArrayMember({ type: 'codeBlock' }),
    defineArrayMember({ type: 'callout' }),
    defineArrayMember({ type: 'dataTable' }),
    defineArrayMember({ type: 'pullQuote' }),
    defineArrayMember({ type: 'videoEmbed' }),
    defineArrayMember({ type: 'divider' }),
  ],
  options: {
    insertMenu: {
      filter: true,
      showIcons: true,
      views: [{ name: 'list' }],
    },
  },
});

export const richTextObjects = [
  codeBlock,
  callout,
  tableRow,
  dataTable,
  videoEmbed,
  divider,
  pullQuote,
  richTextContent,
];

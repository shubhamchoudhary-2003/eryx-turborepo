import { defineField, defineType, type ObjectDefinition } from 'sanity';

import { BACKGROUND_OPTIONS } from '../../backgrounds';

type SectionArgs = { hideBackground?: boolean } & Omit<ObjectDefinition, 'type'>;

/**
 * Every page section gets the same two trailing controls so editors never have
 * to remember them: which surface the block renders on, and an optional anchor
 * id for deep links (e.g. /pricing#plans).
 *
 * Fields passed in land in the "Content" tab; the two added here land in
 * "Appearance", which keeps the editing form short for long sections.
 */
export function defineSection({ fields, hideBackground, ...rest }: SectionArgs) {
  return defineType({
    ...rest,
    type: 'object',
    groups: [
      { name: 'content', title: 'Content', default: true },
      { name: 'appearance', title: 'Appearance' },
    ],
    fields: [
      // Default any field without an explicit group into Content.
      ...fields.map((f) => ('group' in f && f.group ? f : { ...f, group: 'content' })),

      ...(hideBackground
        ? []
        : [
            defineField({
              name: 'background',
              title: 'Background',
              type: 'string',
              initialValue: 'paper',
              options: { list: BACKGROUND_OPTIONS, layout: 'radio' },
              group: 'appearance',
            }),
          ]),

      defineField({
        name: 'anchor',
        title: 'Anchor id',
        description:
          'Optional. Lets you link straight to this section, e.g. /pricing#engagement-models',
        type: 'slug',
        options: { maxLength: 64 },
        group: 'appearance',
      }),

      defineField({
        name: 'spacing',
        title: 'Vertical space',
        type: 'string',
        initialValue: 'normal',
        options: {
          list: [
            { title: 'Normal', value: 'normal' },
            { title: 'Compact', value: 'compact' },
            { title: 'Roomy', value: 'roomy' },
          ],
          layout: 'radio',
        },
        group: 'appearance',
      }),
    ],
  });
}

/** The `[ 01 / Services ]` eyebrow pair, shared by most sections. */
export const eyebrowFields = (num: string, label: string) => [
  defineField({
    name: 'eyebrowNum',
    title: 'Eyebrow number',
    type: 'string',
    initialValue: num,
    group: 'content',
  }),
  defineField({
    name: 'eyebrowLabel',
    title: 'Eyebrow label',
    type: 'string',
    initialValue: label,
    group: 'content',
  }),
];

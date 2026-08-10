import type { StructureResolver } from 'sanity/structure';

/**
 * Mirrors Payload's admin sidebar groups (Content / Blog / Forms / Settings) and
 * pins the three former globals as singletons.
 */
export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Content')
        .child(
          S.list()
            .title('Content')
            .items([
              S.documentTypeListItem('page').title('Pages'),
              S.documentTypeListItem('service').title('Services'),
              S.documentTypeListItem('caseStudy').title('Case Studies'),
              S.documentTypeListItem('testimonial').title('Testimonials'),
              S.documentTypeListItem('pricingPlan').title('Pricing Plans'),
              S.documentTypeListItem('teamMember').title('Team Members'),
            ]),
        ),

      S.listItem()
        .title('Blog')
        .child(
          S.list()
            .title('Blog')
            .items([
              S.documentTypeListItem('post').title('Posts'),
              S.documentTypeListItem('category').title('Categories'),
              S.documentTypeListItem('tag').title('Tags'),
              S.documentTypeListItem('author').title('Authors'),
            ]),
        ),

      S.divider(),

      S.listItem()
        .title('Forms')
        .child(
          S.documentTypeList('submission')
            .title('Submissions')
            .defaultOrdering([{ field: 'submittedAt', direction: 'desc' }]),
        ),

      S.divider(),

      S.listItem()
        .title('Settings')
        .child(
          S.list()
            .title('Settings')
            .items([
              S.listItem()
                .title('Site Settings')
                .id('siteSettings')
                .child(S.document().schemaType('siteSettings').documentId('siteSettings')),
              S.listItem()
                .title('Header')
                .id('header')
                .child(S.document().schemaType('header').documentId('header')),
              S.listItem()
                .title('Footer')
                .id('footer')
                .child(S.document().schemaType('footer').documentId('footer')),
            ]),
        ),
    ]);

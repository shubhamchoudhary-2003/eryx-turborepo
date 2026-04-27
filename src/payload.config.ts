import path from 'path';
import { fileURLToPath } from 'url';
import { buildConfig } from 'payload';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { seoPlugin } from '@payloadcms/plugin-seo';
import { formBuilderPlugin } from '@payloadcms/plugin-form-builder';
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs';

import { Users } from './collections/Users';
import { Media } from './collections/Media';
import { Pages } from './collections/Pages';
import { Services } from './collections/Services';
import { CaseStudies } from './collections/CaseStudies';
import { Posts } from './collections/Posts';
import { Categories } from './collections/Categories';
import { Tags } from './collections/Tags';
import { Testimonials } from './collections/Testimonials';
import { PricingPlans } from './collections/PricingPlans';
import { TeamMembers } from './collections/TeamMembers';

import { SiteSettings } from './globals/SiteSettings';
import { Header } from './globals/Header';
import { Footer } from './globals/Footer';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: ' — Eryx Innovations Lab',
    },
  },
  editor: lexicalEditor({}),
  collections: [
    Users,
    Media,
    Pages,
    Services,
    CaseStudies,
    Posts,
    Categories,
    Tags,
    Testimonials,
    PricingPlans,
    TeamMembers,
  ],
  globals: [SiteSettings, Header, Footer],
  localization: {
    locales: [
      { label: 'English', code: 'en' },
      { label: 'Hindi', code: 'hi' },
    ],
    defaultLocale: 'en',
    fallback: true,
  },
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || '',
    },
  }),
  plugins: [
    seoPlugin({
      collections: ['pages', 'posts', 'caseStudies', 'services'],
      uploadsCollection: 'media',
      generateTitle: ({ doc }) =>
        `${(doc as any)?.title || 'Untitled'} — Eryx Innovations Lab`,
      generateDescription: ({ doc }) =>
        (doc as any)?.excerpt || (doc as any)?.summary || '',
    }),
    formBuilderPlugin({
      fields: {
        text: true,
        textarea: true,
        select: true,
        email: true,
        state: true,
        country: true,
        checkbox: true,
        number: true,
        message: true,
        payment: false,
      },
      formOverrides: {
        admin: {
          group: 'Forms',
        },
      },
    }),
    nestedDocsPlugin({
      collections: ['pages'],
      generateLabel: (_, doc) => (doc as any).title as string,
      generateURL: (docs) =>
        docs.reduce((url, doc) => `${url}/${(doc as any).slug}`, ''),
    }),
  ],
  cors: [process.env.NEXT_PUBLIC_SERVER_URL || ''].filter(Boolean),
  csrf: [process.env.NEXT_PUBLIC_SERVER_URL || ''].filter(Boolean),
});

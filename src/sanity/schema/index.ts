import type { SchemaTypeDefinition } from 'sanity';

import { blockObjects } from './objects/blocks';
import { richTextObjects } from './objects/richText';
import { sharedObjects } from './objects/shared';

import { author } from './documents/author';
import { caseStudy } from './documents/caseStudy';
import { page } from './documents/page';
import { post } from './documents/post';
import { pricingPlan } from './documents/pricingPlan';
import { service } from './documents/service';
import { submission } from './documents/submission';
import { teamMember } from './documents/teamMember';
import { testimonial } from './documents/testimonial';
import { category, tag } from './documents/taxonomy';

import { singletons } from './singletons';

export const documentTypes = [
  page,
  service,
  caseStudy,
  post,
  category,
  tag,
  testimonial,
  pricingPlan,
  teamMember,
  author,
  submission,
];

export const schemaTypes: SchemaTypeDefinition[] = [
  ...sharedObjects,
  ...richTextObjects,
  ...blockObjects,
  ...documentTypes,
  ...singletons,
];

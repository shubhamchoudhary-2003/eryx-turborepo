'use client';

import { NextStudio } from 'next-sanity/studio';

import config from '../../../../../sanity.config';

/**
 * The Studio must be evaluated inside the client graph. Importing
 * `sanity.config.ts` from the server component pulls the whole Studio bundle
 * into the RSC server runtime, where `React.createContext` does not exist.
 */
export function Studio() {
  return <NextStudio config={config} />;
}

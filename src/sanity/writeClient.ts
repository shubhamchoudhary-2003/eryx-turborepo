import 'server-only';

import { createClient } from 'next-sanity';
import { apiVersion, dataset, projectId } from './env';

/**
 * Server-only. Holds a write token, so it must never be imported from a client
 * component. Used by the contact route to create `submission` documents.
 */
export const writeClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  token: process.env.SANITY_API_WRITE_TOKEN,
});

export const hasWriteToken = Boolean(process.env.SANITY_API_WRITE_TOKEN);

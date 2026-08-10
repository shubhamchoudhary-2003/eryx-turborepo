import 'server-only';

import { createClient } from 'next-sanity';
import { apiVersion, dataset, projectId } from './env';

/**
 * Dashboard and CLI env editors frequently keep the quotes or the trailing
 * newline from a copied `.env` line. Sanity then rejects the credential with a
 * bare `401 "Session not found"`, which reads like a missing token rather than
 * a malformed one — so normalise before use.
 */
function cleanToken(raw: string | undefined): string | undefined {
  const trimmed = raw?.trim().replace(/^(['"])(.*)\1$/s, '$2').trim();
  return trimmed || undefined;
}

const token = cleanToken(process.env.SANITY_API_WRITE_TOKEN);

/**
 * Server-only. Holds a write token, so it must never be imported from a client
 * component. Used by the contact route to create `submission` documents.
 */
export const writeClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  token,
});

export const hasWriteToken = Boolean(token);

/** Sanity tokens are `sk`-prefixed. Catches an ID or a placeholder pasted in. */
export const writeTokenLooksValid = Boolean(token && token.startsWith('sk') && token.length > 40);

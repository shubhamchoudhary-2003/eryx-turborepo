import { createClient } from 'next-sanity';
import { apiVersion, dataset, projectId, REVALIDATE } from './env';

export type GroqParams = Record<string, string | number | boolean | null>;

/**
 * Read-only client. Always reads the published perspective — drafts stay in the
 * Studio. Pages revalidate on a timer rather than rendering dynamically.
 */
export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
  perspective: 'published',
});

export async function sanityFetch<T>({
  query,
  params = {},
  revalidate = REVALIDATE,
  tags,
}: {
  query: string;
  params?: GroqParams;
  revalidate?: number | false;
  tags?: string[];
}): Promise<T> {
  return client.fetch<T>(query, params as never, {
    next: tags?.length ? { tags } : { revalidate },
  });
}

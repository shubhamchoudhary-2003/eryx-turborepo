import { createClient } from 'next-sanity';
import { apiVersion, dataset, projectId, REVALIDATE } from './env';

export type GroqParams = Record<string, string | number | boolean | null>;

/**
 * Read-only client. Always reads the published perspective — drafts stay in the
 * Studio. Pages revalidate on a timer rather than rendering dynamically.
 *
 * `useCdn: false` is deliberate. Pages are already cached by ISR for
 * `REVALIDATE` seconds, so the API CDN adds no meaningful hit-rate — it only
 * adds a second, independently-expiring cache in front of it. With it on, a
 * build kicked off just after publishing bakes stale content into the static
 * HTML and there is no way to tell from the outside.
 */
export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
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

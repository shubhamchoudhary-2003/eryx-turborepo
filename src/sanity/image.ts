import { createImageUrlBuilder } from '@sanity/image-url';
import type { Image } from 'sanity';
import { dataset, projectId } from './env';

const builder = createImageUrlBuilder({ projectId, dataset });

export function urlFor(source: Image) {
  return builder.image(source).auto('format').fit('max');
}

/** Sanity encodes intrinsic dimensions in the asset `_ref`, e.g. `-1600x900-`. */
export function imageDimensions(source: any): { width: number; height: number } {
  const ref: string | undefined = source?.asset?._ref || source?.asset?._id;
  const match = ref?.match(/-(\d+)x(\d+)-/);
  if (!match) return { width: 1600, height: 900 };
  return { width: Number(match[1]), height: Number(match[2]) };
}

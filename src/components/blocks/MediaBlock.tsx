import Image from 'next/image';
import { imageDimensions, urlFor } from '@/sanity/image';

export function MediaBlockComp(props: any) {
  const { media, caption, size = 'wide' } = props;
  if (!media?.asset) return null;
  const { width, height } = imageDimensions(media);
  const sizeClass = size === 'inline' ? 'max-w-3xl' : size === 'wide' ? 'max-w-5xl' : 'max-w-none';
  return (
    <figure className={`my-16 mx-auto ${sizeClass} ${size === 'full' ? 'px-0' : 'px-7'}`}>
      <Image
        src={urlFor(media).width(1600).url()}
        alt={media.alt || ''}
        width={width}
        height={height}
        className="w-full h-auto"
      />
      {(caption || media.caption) && (
        <figcaption className="text-mono-eyebrow mt-3">{caption || media.caption}</figcaption>
      )}
    </figure>
  );
}

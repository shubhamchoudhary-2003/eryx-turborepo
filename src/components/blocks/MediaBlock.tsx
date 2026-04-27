import Image from 'next/image';

export function MediaBlockComp(props: any) {
  const { media, caption, size = 'wide' } = props;
  if (!media?.url) return null;
  const sizeClass = size === 'inline' ? 'max-w-3xl' : size === 'wide' ? 'max-w-5xl' : 'max-w-none';
  return (
    <figure className={`my-16 mx-auto ${sizeClass} ${size === 'full' ? 'px-0' : 'px-7'}`}>
      <Image src={media.url} alt={media.alt || ''} width={media.width || 1600} height={media.height || 900} className="w-full h-auto" />
      {caption && <figcaption className="text-mono-eyebrow mt-3">{caption}</figcaption>}
    </figure>
  );
}

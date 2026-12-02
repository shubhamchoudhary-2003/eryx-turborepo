import Image from 'next/image';

import { urlFor } from '@/sanity/image';

const TINTS = [
  'bg-red/10 text-red',
  'bg-green/15 text-[#3d7a26]',
  'bg-blue/10 text-blue',
];

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export function Avatar({
  name,
  image,
  index = 0,
  className = '',
}: {
  name: string;
  image?: { asset?: unknown; alt?: string } | null;
  index?: number;
  className?: string;
}) {
  return (
    <div className={`relative aspect-square overflow-hidden border border-line bg-paper-2 ${className}`}>
      {image?.asset ? (
        <Image
          src={urlFor(image as never).width(720).height(720).fit('crop').crop('top').url()}
          alt={image.alt || name}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover object-top"
        />
      ) : (
        <div
          aria-hidden
          className={`flex h-full w-full items-center justify-center font-display text-[clamp(36px,6vw,64px)] ${TINTS[index % TINTS.length]}`}
        >
          {initials(name)}
        </div>
      )}
    </div>
  );
}

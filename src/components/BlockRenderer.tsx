import { isDarkBackground, type Background } from '@/sanity/backgrounds';

import { BlogListBlock } from './blocks/BlogList';
import { CardsBlock } from './blocks/Cards';
import { CTABlock } from './blocks/CTA';
import { FaqBlock } from './blocks/Faq';
import { HeroBlock } from './blocks/Hero';
import { ImageTextBlock } from './blocks/ImageText';
import { MediaBlockComp } from './blocks/MediaBlock';
import { PricingTableBlock } from './blocks/PricingTable';
import { ProcessStepsBlock } from './blocks/ProcessSteps';
import { RichTextBlock } from './blocks/RichText';
import { ServicesGridBlock } from './blocks/ServicesGrid';
import { StackBlock } from './blocks/Stack';
import { StatsBlock } from './blocks/Stats';
import { TeamGridBlock } from './blocks/TeamGrid';
import { TestimonialBlock } from './blocks/Testimonial';
import { TrustedByBlock } from './blocks/TrustedBy';
import { WorkGridBlock } from './blocks/WorkGrid';

/** Keys are Sanity `_type` values — see `src/sanity/schema/objects/blocks.ts`. */
const REGISTRY: Record<string, React.FC<any>> = {
  hero: HeroBlock,
  richText: RichTextBlock,
  imageText: ImageTextBlock,
  cards: CardsBlock,
  servicesGrid: ServicesGridBlock,
  workGrid: WorkGridBlock,
  processSteps: ProcessStepsBlock,
  stats: StatsBlock,
  faq: FaqBlock,
  testimonialBlock: TestimonialBlock,
  pricingTable: PricingTableBlock,
  blogList: BlogListBlock,
  teamGrid: TeamGridBlock,
  stack: StackBlock,
  trustedBy: TrustedByBlock,
  mediaBlock: MediaBlockComp,
  cta: CTABlock,
};

/**
 * Blocks that paint their own `<section>` — they own their background, padding
 * and rules, so the renderer must not wrap them a second time.
 */
const SELF_WRAPPING = new Set([
  'hero',
  'richText',
  'servicesGrid',
  'workGrid',
  'processSteps',
  'testimonialBlock',
  'pricingTable',
  'blogList',
  'stack',
  'trustedBy',
  'mediaBlock',
  'cta',
]);

const BG_CLASS: Record<string, string> = {
  ink: 'bg-ink text-on-ink',
  paperAlt: 'bg-paper-2',
  card: 'bg-card',
};

const SPACING_CLASS: Record<string, string> = {
  compact: 'section-y-sm',
  roomy: 'py-[clamp(88px,11vw,160px)]',
  normal: 'section-y',
};

export function BlockRenderer({ blocks }: { blocks: any[] }) {
  if (!blocks?.length) return null;

  return (
    <>
      {blocks.map((b, i) => {
        const Comp = REGISTRY[b?._type];
        // Unknown types are skipped rather than throwing, so publishing a
        // section this build does not know about degrades quietly.
        if (!Comp) return null;

        const key = b._key || i;
        const anchor = b.anchor?.current || undefined;
        const background: Background | undefined = b.background;
        const onInk = isDarkBackground(background);

        if (SELF_WRAPPING.has(b._type)) {
          return (
            <div key={key} id={anchor} className={BG_CLASS[background as string] || undefined}>
              <Comp {...b} onInk={onInk} />
            </div>
          );
        }

        return (
          <section
            key={key}
            id={anchor}
            className={`${SPACING_CLASS[b.spacing] || SPACING_CLASS.normal} ${
              BG_CLASS[background as string] || ''
            }`.trim()}
          >
            <Comp {...b} onInk={onInk} />
          </section>
        );
      })}
    </>
  );
}

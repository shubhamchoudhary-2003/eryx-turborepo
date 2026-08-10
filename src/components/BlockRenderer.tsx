import { HeroBlock } from './blocks/Hero';
import { ServicesGridBlock } from './blocks/ServicesGrid';
import { WorkGridBlock } from './blocks/WorkGrid';
import { TestimonialBlock } from './blocks/Testimonial';
import { PricingTableBlock } from './blocks/PricingTable';
import { CTABlock } from './blocks/CTA';
import { RichTextBlock } from './blocks/RichText';
import { MediaBlockComp } from './blocks/MediaBlock';
import { BlogListBlock } from './blocks/BlogList';
import { ProcessStepsBlock } from './blocks/ProcessSteps';
import { StackBlock } from './blocks/Stack';
import { TrustedByBlock } from './blocks/TrustedBy';

/** Keys are Sanity `_type` values — see `src/sanity/schema/objects/blocks.ts`. */
const REGISTRY: Record<string, React.FC<any>> = {
  hero: HeroBlock,
  servicesGrid: ServicesGridBlock,
  workGrid: WorkGridBlock,
  testimonialBlock: TestimonialBlock,
  pricingTable: PricingTableBlock,
  cta: CTABlock,
  richText: RichTextBlock,
  mediaBlock: MediaBlockComp,
  blogList: BlogListBlock,
  processSteps: ProcessStepsBlock,
  stack: StackBlock,
  trustedBy: TrustedByBlock,
};

export function BlockRenderer({ blocks }: { blocks: any[] }) {
  if (!blocks?.length) return null;
  return (
    <>
      {blocks.map((b, i) => {
        const Comp = REGISTRY[b?._type];
        if (!Comp) return null;
        return <Comp key={b._key || i} {...b} />;
      })}
    </>
  );
}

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

const REGISTRY: Record<string, React.FC<any>> = {
  hero: HeroBlock,
  servicesGrid: ServicesGridBlock,
  workGrid: WorkGridBlock,
  testimonial: TestimonialBlock,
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
  return (
    <>
      {blocks.map((b, i) => {
        const Comp = REGISTRY[b.blockType];
        if (!Comp) return null;
        return <Comp key={b.id || i} {...b} />;
      })}
    </>
  );
}

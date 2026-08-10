import { PortableText } from '@/sanity/portableText';

export function RichTextBlock(props: any) {
  const { eyebrow, content } = props;
  return (
    <section className="py-16">
      <div className="shell max-w-3xl">
        {eyebrow && <div className="text-mono-eyebrow mb-4">{eyebrow}</div>}
        {content && (
          <div className="text-[17px]">
            <PortableText value={content} />
          </div>
        )}
      </div>
    </section>
  );
}

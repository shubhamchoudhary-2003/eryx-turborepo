import { PortableText } from '@/sanity/portableText';

export function RichTextBlock(props: any) {
  const { eyebrow, content, width = 'article', onInk } = props;
  if (!content?.length) return null;

  return (
    <section className="section-y">
      <div className="shell">
        <div className={width === 'inner' ? 'max-w-[1160px]' : 'max-w-[720px]'}>
          {eyebrow && <div className={`t-eyebrow mb-5 ${onInk ? 'text-on-ink-dim' : ''}`}>{eyebrow}</div>}
          <div className={`text-[17px] ${onInk ? 'text-on-ink-soft' : ''}`}>
            <PortableText value={content} />
          </div>
        </div>
      </div>
    </section>
  );
}

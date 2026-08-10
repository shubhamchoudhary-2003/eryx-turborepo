import { PortableText } from '@/sanity/portableText';

import { WFImage } from '../Wireframe';

export function ImageTextBlock(props: any) {
  const { eyebrowNum, eyebrowLabel, heading, body, image, imageSide = 'end', ctas, onInk } = props;

  return (
    <div className="shell grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-10 items-center">
      <div className={imageSide === 'start' ? 'lg:order-2' : ''}>
        {(eyebrowNum || eyebrowLabel) && (
          <div className={`t-eyebrow mb-3 ${onInk ? 'text-on-ink-dim' : ''}`}>
            [ {eyebrowNum ? `${eyebrowNum} / ` : ''}
            {eyebrowLabel} ]
          </div>
        )}
        {heading && <h2 className="t-h2 m-0">{heading}</h2>}
        {body && (
          <div className={`t-body mt-6 ${onInk ? 'text-on-ink-soft' : 'text-ink-soft'}`}>
            <PortableText value={body} />
          </div>
        )}
        {ctas?.length > 0 && (
          <div className="flex gap-3 mt-8 flex-wrap">
            {ctas.map((c: any, i: number) => (
              <a
                key={c._key || i}
                href={c.href}
                className={`btn ${
                  onInk ? 'btn-on-ink' : i === 0 ? 'btn-primary' : 'btn-secondary'
                }`}
              >
                {c.label}
                {i === 0 && <span aria-hidden>→</span>}
              </a>
            ))}
          </div>
        )}
      </div>

      <div className={imageSide === 'start' ? 'lg:order-1' : ''}>
        <WFImage height={420} caption="[ image ]" image={image} onInk={onInk} />
      </div>
    </div>
  );
}

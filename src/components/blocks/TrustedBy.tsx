export function TrustedByBlock(props: any) {
  const { label = 'TRUSTED BY ↳', logos } = props;
  const list: any[] = logos && logos.length ? logos : [];
  if (!list.length) return null;

  return (
    <section className="py-6 rule-y">
      <div className="shell flex items-center gap-8 overflow-hidden">
        <div className="t-meta flex-shrink-0">{label}</div>
        <div className="flex items-center gap-4 flex-1 overflow-hidden">
          {list.map((l: any, i: number) => (
            <div
              key={l._key || i}
              className="flex items-center justify-center font-mono-brand text-[11px] font-medium text-muted flex-shrink-0 h-[32px] w-[108px] border-[1.5px] border-dashed border-rule rounded-[3px] hover:border-ink hover:text-ink transition-colors"
            >
              {l.label}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

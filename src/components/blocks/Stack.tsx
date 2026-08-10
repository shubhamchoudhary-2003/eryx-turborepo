export function StackBlock(props: any) {
  const { eyebrowNum = '04', eyebrowLabel = 'Stack', label = 'WE WORK WITH', items } = props;
  const list: string[] =
    items && items.length
      ? items.map((i: any) => (typeof i === 'string' ? i : i?.label)).filter(Boolean)
      : [];
  if (!list.length) return null;

  return (
    <section className="section-y-sm rule-y">
      <div className="shell">
        <div className="t-eyebrow mb-6">
          [ {eyebrowNum} / {eyebrowLabel} ] <span className="text-ink-soft">{label}</span>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {list.map((t, i) => (
            <span
              key={i}
              className="px-4 py-2 font-mono-brand text-[12px] font-medium text-ink-soft border-[1.5px] border-dashed border-rule rounded-full hover:border-ink hover:text-ink transition-colors"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

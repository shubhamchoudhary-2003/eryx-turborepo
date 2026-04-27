export function StackBlock(props: any) {
  const { eyebrowNum = '04', eyebrowLabel = 'Stack', label = 'WE WORK WITH', items } = props;
  const list: string[] = items && items.length
    ? items.map((i: any) => (typeof i === 'string' ? i : i.label)).filter(Boolean)
    : ['Medusa', 'Next.js', 'Payload', 'TypeScript', 'React', 'Postgres', 'Tailwind', 'Node', 'Bun', 'Docker'];
  return (
    <section
      className="py-12"
      style={{
        borderTop: '1.5px dashed #6B6558',
        borderBottom: '1.5px dashed #6B6558',
      }}
    >
      <div className="shell">
        <div className="font-mono-brand text-[10.5px] tracking-[0.08em] text-muted mb-5 uppercase">
          [ {eyebrowNum} / {eyebrowLabel} ] {label}
        </div>
        <div className="flex flex-wrap gap-2.5">
          {list.map((t, i) => (
            <span
              key={i}
              className="px-3.5 py-2 font-mono-brand text-[11.5px]"
              style={{ border: '1.5px dashed #6B6558', borderRadius: 999 }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TrustedByBlock(props: any) {
  const { label = 'TRUSTED BY ↳', logos } = props;
  const list: any[] = logos && logos.length
    ? logos
    : Array.from({ length: 7 }).map((_, i) => ({ label: `logo ${i + 1}` }));
  return (
    <section
      className="py-4"
      style={{
        borderTop: '1.5px dashed #6B6558',
        borderBottom: '1.5px dashed #6B6558',
      }}
    >
      <div className="shell flex items-center gap-8 overflow-hidden">
        <div className="font-mono-brand text-[10.5px] tracking-[0.08em] uppercase text-muted flex-shrink-0">
          {label}
        </div>
        <div className="flex items-center gap-6 flex-1 overflow-hidden">
          {list.map((l: any, i: number) => (
            <div
              key={i}
              className="flex items-center justify-center font-mono-brand text-[10.5px] text-muted flex-shrink-0"
              style={{
                height: 28,
                width: 100,
                border: '1.5px dashed #6B6558',
                borderRadius: 3,
              }}
            >
              [ {l.label || `logo ${i + 1}`} ]
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

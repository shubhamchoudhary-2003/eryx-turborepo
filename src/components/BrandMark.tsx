// 2-col × 3-row RGB grid logo, exactly per the wireframe (wf-shared.jsx > WFLogoMark).
// Only three cells are filled — top-right red, middle-left green, bottom-right blue.
// SVG viewBox is 2 × 3; rendered width is size * (2/3), height is size, so it's taller than wide.

export function BrandMark({
  size = 18,
  mono = false,
}: {
  size?: number;
  mono?: boolean;
}) {
  const c = mono
    ? { r: '#1A1A1A', g: '#1A1A1A', b: '#1A1A1A' }
    : { r: '#ED1C24', g: '#6CC04A', b: '#3B5BA9' };
  return (
    <svg
      width={size * (2 / 3)}
      height={size}
      viewBox="0 0 2 3"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      <rect x="1" y="0" width="1" height="1" fill={c.r} />
      <rect x="0" y="1" width="1" height="1" fill={c.g} />
      <rect x="1" y="2" width="1" height="1" fill={c.b} />
    </svg>
  );
}

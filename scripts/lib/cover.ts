/**
 * Cover art.
 *
 * Every post needs an image, and hotlinking someone else's photograph is both a
 * licensing problem and a layout problem. So covers are drawn here instead:
 * an editorial composition in the studio palette, rasterised once and uploaded
 * to Sanity as a real asset.
 *
 * The motif is chosen from the post's tags rather than at random, so a payments
 * post and a deployment post do not look like the same picture twice. Layout is
 * eyebrow + display word on the left, motif panel on the right — the title
 * itself stays off the image, because the H1 sits directly beneath it.
 *
 * Palette comes from the `@theme` tokens in `src/app/(frontend)/globals.css`;
 * keep the two in step.
 */

const PALETTE = {
  paper: '#f7f4ed',
  paper2: '#efeade',
  card: '#fffdf8',
  ink: '#171512',
  inkSoft: '#3a352e',
  muted: '#5f5849',
  rule: '#b6ae9c',
  accent: '#b33125',
  green: '#4f7a3f',
  blue: '#2f4a86',
  note: '#fbf3d0',
};

export const COVER_WIDTH = 1200;
export const COVER_HEIGHT = 630;

/** Bump to force every cover to re-upload as a new asset. */
const ART_VERSION = 2;

/** FNV-1a — small, stable across runs and Node versions. */
export function hashString(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Rand = () => number;
const round = (n: number) => Math.round(n * 100) / 100;

// ---------------------------------------------------------------------------
// Motifs
// ---------------------------------------------------------------------------

/**
 * Each motif draws inside a 460 × 360 box with its own origin at 0,0. The
 * caller translates it into the panel, so motifs never need to know where they
 * sit on the canvas.
 */
type Motif = (rand: Rand, accent: string) => string;

const W = 460;
const H = 360;

/** Nested module squares — architecture, modules, plugins. */
const modules: Motif = (rand, accent) => {
  const parts: string[] = [];
  const cols = 3;
  const rows = 3;
  const size = 96;
  const gap = 22;
  const ox = (W - (cols * size + (cols - 1) * gap)) / 2;
  const oy = (H - (rows * size + (rows - 1) * gap)) / 2;
  const hot = Math.floor(rand() * 9);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const x = round(ox + c * (size + gap));
      const y = round(oy + r * (size + gap));
      if (i === hot) {
        parts.push(
          `<rect x="${x + 6}" y="${y + 6}" width="${size}" height="${size}" rx="4" fill="${PALETTE.ink}" opacity="0.18"/>`,
          `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="4" fill="${accent}"/>`,
          `<rect x="${x + 28}" y="${y + 28}" width="${size - 56}" height="${size - 56}" rx="2" fill="${PALETTE.paper}"/>`,
        );
      } else {
        const dashed = (i + r) % 2 === 0;
        parts.push(
          `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="4" fill="none" stroke="${PALETTE.ink}" stroke-width="2.5"${dashed ? ' stroke-dasharray="8 7"' : ''}/>`,
        );
        if (!dashed) {
          parts.push(
            `<circle cx="${x + size / 2}" cy="${y + size / 2}" r="9" fill="${PALETTE.ink}" opacity="0.35"/>`,
          );
        }
      }
    }
  }
  return parts.join('');
};

/** Nodes joined by arrows with a compensation loop — workflows, events. */
const workflow: Motif = (_rand, accent) => {
  const y = H / 2 - 30;
  const nodes = [40, 190, 340];
  const parts: string[] = [];

  nodes.forEach((x, i) => {
    const isLast = i === nodes.length - 1;
    parts.push(
      `<rect x="${x + 5}" y="${y + 5}" width="80" height="80" rx="4" fill="${PALETTE.ink}" opacity="0.15"/>`,
      `<rect x="${x}" y="${y}" width="80" height="80" rx="4" fill="${isLast ? accent : PALETTE.card}" stroke="${PALETTE.ink}" stroke-width="2.5"/>`,
      `<text x="${x + 40}" y="${y + 50}" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="26" fill="${isLast ? PALETTE.paper : PALETTE.ink}">${i + 1}</text>`,
    );
    if (i < nodes.length - 1) {
      const sx = x + 80;
      const ex = nodes[i + 1];
      parts.push(
        `<line x1="${sx + 8}" y1="${y + 40}" x2="${ex - 16}" y2="${y + 40}" stroke="${PALETTE.ink}" stroke-width="2.5"/>`,
        `<path d="M ${ex - 16} ${y + 40} l -12 -7 v 14 z" fill="${PALETTE.ink}"/>`,
      );
    }
  });

  // The compensation arc: failure at the end unwinds back to the start.
  parts.push(
    `<path d="M ${nodes[2] + 40} ${y + 92} C ${nodes[2]} ${y + 175}, ${nodes[0] + 80} ${y + 175}, ${nodes[0] + 40} ${y + 100}"
       fill="none" stroke="${accent}" stroke-width="2.5" stroke-dasharray="9 7"/>`,
    `<path d="M ${nodes[0] + 40} ${y + 100} l -7 14 h 14 z" fill="${accent}"/>`,
    `<text x="${W / 2}" y="${y + 196}" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" letter-spacing="2" fill="${PALETTE.muted}">COMPENSATE</text>`,
  );
  return parts.join('');
};

/** Card and transaction rings — payments, checkout. */
const payments: Motif = (_rand, accent) => {
  const cx = W / 2;
  const cy = H / 2;
  const parts: string[] = [];

  for (let i = 3; i >= 1; i--) {
    parts.push(
      `<circle cx="${cx}" cy="${cy}" r="${80 + i * 46}" fill="none" stroke="${PALETTE.rule}" stroke-width="2" stroke-dasharray="${i % 2 ? '7 9' : '0'}" opacity="${1 - i * 0.18}"/>`,
    );
  }

  const cw = 220;
  const ch = 138;
  parts.push(
    `<rect x="${cx - cw / 2 + 7}" y="${cy - ch / 2 + 7}" width="${cw}" height="${ch}" rx="8" fill="${PALETTE.ink}" opacity="0.18"/>`,
    `<rect x="${cx - cw / 2}" y="${cy - ch / 2}" width="${cw}" height="${ch}" rx="8" fill="${PALETTE.card}" stroke="${PALETTE.ink}" stroke-width="2.5"/>`,
    `<rect x="${cx - cw / 2}" y="${cy - ch / 2 + 22}" width="${cw}" height="26" fill="${PALETTE.ink}"/>`,
    `<rect x="${cx - cw / 2 + 22}" y="${cy + 2}" width="44" height="32" rx="4" fill="${accent}"/>`,
    `<rect x="${cx - cw / 2 + 80}" y="${cy + 12}" width="82" height="8" rx="4" fill="${PALETTE.rule}"/>`,
    `<rect x="${cx - cw / 2 + 80}" y="${cy + 28}" width="52" height="8" rx="4" fill="${PALETTE.rule}"/>`,
    `<circle cx="${cx + 130}" cy="${cy - 96}" r="13" fill="${accent}"/>`,
  );
  return parts.join('');
};

/** Stacked layers with a rising chevron — deployment, infrastructure. */
const deploy: Motif = (_rand, accent) => {
  const parts: string[] = [];
  const layers = 4;
  const lw = 300;
  const lh = 48;
  const gap = 18;
  const ox = (W - lw) / 2;
  const oy = (H - (layers * lh + (layers - 1) * gap)) / 2 + 14;

  for (let i = layers - 1; i >= 0; i--) {
    const y = round(oy + i * (lh + gap));
    const isTop = i === 0;
    parts.push(
      `<rect x="${ox + 6}" y="${y + 6}" width="${lw}" height="${lh}" rx="4" fill="${PALETTE.ink}" opacity="0.14"/>`,
      `<rect x="${ox}" y="${y}" width="${lw}" height="${lh}" rx="4" fill="${isTop ? accent : PALETTE.card}" stroke="${PALETTE.ink}" stroke-width="2.5"/>`,
    );
    for (let d = 0; d < 3; d++) {
      parts.push(
        `<circle cx="${ox + 24 + d * 18}" cy="${y + lh / 2}" r="5" fill="${isTop ? PALETTE.paper : PALETTE.rule}"/>`,
      );
    }
    parts.push(
      `<rect x="${ox + 100}" y="${y + lh / 2 - 4}" width="${120 - i * 18}" height="8" rx="4" fill="${isTop ? PALETTE.paper : PALETTE.rule}" opacity="0.8"/>`,
    );
  }

  parts.push(
    `<path d="M ${ox + lw + 40} ${oy + 70} l 26 -34 l 26 34" fill="none" stroke="${accent}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<path d="M ${ox + lw + 40} ${oy + 122} l 26 -34 l 26 34" fill="none" stroke="${accent}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity="0.45"/>`,
  );
  return parts.join('');
};

/** Browser frame — storefront, Next.js, front end. */
const storefront: Motif = (_rand, accent) => {
  const bw = 400;
  const bh = 280;
  const ox = (W - bw) / 2;
  const oy = (H - bh) / 2;

  return [
    `<rect x="${ox + 8}" y="${oy + 8}" width="${bw}" height="${bh}" rx="6" fill="${PALETTE.ink}" opacity="0.16"/>`,
    `<rect x="${ox}" y="${oy}" width="${bw}" height="${bh}" rx="6" fill="${PALETTE.card}" stroke="${PALETTE.ink}" stroke-width="2.5"/>`,
    `<rect x="${ox}" y="${oy}" width="${bw}" height="42" rx="6" fill="${PALETTE.ink}"/>`,
    `<rect x="${ox}" y="${oy + 30}" width="${bw}" height="12" fill="${PALETTE.ink}"/>`,
    `<circle cx="${ox + 24}" cy="${oy + 21}" r="6" fill="${accent}"/>`,
    `<circle cx="${ox + 46}" cy="${oy + 21}" r="6" fill="${PALETTE.paper}" opacity="0.4"/>`,
    `<circle cx="${ox + 68}" cy="${oy + 21}" r="6" fill="${PALETTE.paper}" opacity="0.4"/>`,
    // hero band
    `<rect x="${ox + 22}" y="${oy + 64}" width="${bw - 44}" height="86" rx="4" fill="${accent}" opacity="0.9"/>`,
    // product grid
    ...[0, 1, 2].map(
      (i) =>
        `<rect x="${ox + 22 + i * 122}" y="${oy + 166}" width="${102}" height="70" rx="4" fill="none" stroke="${PALETTE.rule}" stroke-width="2" stroke-dasharray="7 6"/>`,
    ),
    ...[0, 1, 2].map(
      (i) => `<rect x="${ox + 22 + i * 122}" y="${oy + 246}" width="70" height="7" rx="3.5" fill="${PALETTE.rule}"/>`,
    ),
  ].join('');
};

/** Cylinder stack — database, migrations, caching. */
const database: Motif = (_rand, accent) => {
  const cx = W / 2;
  const rx = 108;
  const ry = 30;
  const bandH = 62;
  const top = 76;
  const parts: string[] = [];

  for (let i = 2; i >= 0; i--) {
    const y = top + i * bandH;
    const fill = i === 0 ? accent : PALETTE.card;
    parts.push(
      `<path d="M ${cx - rx} ${y} v ${bandH} a ${rx} ${ry} 0 0 0 ${rx * 2} 0 v -${bandH} z" fill="${fill}" stroke="${PALETTE.ink}" stroke-width="2.5"/>`,
      `<ellipse cx="${cx}" cy="${y}" rx="${rx}" ry="${ry}" fill="${i === 0 ? accent : PALETTE.paper2}" stroke="${PALETTE.ink}" stroke-width="2.5"/>`,
    );
    if (i === 0) {
      parts.push(
        `<ellipse cx="${cx}" cy="${y}" rx="${rx - 34}" ry="${ry - 10}" fill="none" stroke="${PALETTE.paper}" stroke-width="2.5" stroke-dasharray="8 7"/>`,
      );
    }
  }
  return parts.join('');
};

/** Dot field with a lens — search, discovery. */
const search: Motif = (rand, accent) => {
  const parts: string[] = [];
  const cols = 9;
  const rows = 7;
  const gx = 46;
  const gy = 46;
  const ox = (W - (cols - 1) * gx) / 2;
  const oy = (H - (rows - 1) * gy) / 2;
  const hx = 2 + Math.floor(rand() * 4);
  const hy = 1 + Math.floor(rand() * 3);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const near = Math.abs(c - hx) <= 1 && Math.abs(r - hy) <= 1;
      parts.push(
        `<circle cx="${round(ox + c * gx)}" cy="${round(oy + r * gy)}" r="${near ? 8 : 4.5}" fill="${near ? accent : PALETTE.ink}" opacity="${near ? 1 : 0.24}"/>`,
      );
    }
  }

  const lx = round(ox + hx * gx);
  const ly = round(oy + hy * gy);
  parts.push(
    `<circle cx="${lx}" cy="${ly}" r="70" fill="${PALETTE.paper}" fill-opacity="0.55" stroke="${PALETTE.ink}" stroke-width="4"/>`,
    `<line x1="${lx + 50}" y1="${ly + 50}" x2="${lx + 104}" y2="${ly + 104}" stroke="${PALETTE.ink}" stroke-width="7" stroke-linecap="round"/>`,
  );
  return parts.join('');
};

/** Two panels and an arrow — migration, replatforming. */
const migration: Motif = (_rand, accent) => {
  const bw = 150;
  const bh = 190;
  const oy = (H - bh) / 2;
  const left = 10;
  const right = W - bw - 10;

  return [
    `<rect x="${left}" y="${oy}" width="${bw}" height="${bh}" rx="5" fill="none" stroke="${PALETTE.ink}" stroke-width="2.5" stroke-dasharray="9 7"/>`,
    ...[0, 1, 2, 3].map(
      (i) => `<rect x="${left + 22}" y="${oy + 28 + i * 38}" width="${bw - 44}" height="20" rx="3" fill="${PALETTE.rule}" opacity="${0.75 - i * 0.15}"/>`,
    ),
    `<rect x="${right + 7}" y="${oy + 7}" width="${bw}" height="${bh}" rx="5" fill="${PALETTE.ink}" opacity="0.16"/>`,
    `<rect x="${right}" y="${oy}" width="${bw}" height="${bh}" rx="5" fill="${PALETTE.card}" stroke="${PALETTE.ink}" stroke-width="2.5"/>`,
    ...[0, 1, 2, 3].map(
      (i) => `<rect x="${right + 22}" y="${oy + 28 + i * 38}" width="${bw - 44}" height="20" rx="3" fill="${i === 0 ? accent : PALETTE.ink}" opacity="${i === 0 ? 1 : 0.7}"/>`,
    ),
    `<line x1="${left + bw + 34}" y1="${H / 2}" x2="${right - 46}" y2="${H / 2}" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>`,
    `<path d="M ${right - 24} ${H / 2} l -26 -16 v 32 z" fill="${accent}"/>`,
  ].join('');
};

/** Split panel — comparisons. */
const compare: Motif = (_rand, accent) => {
  const bw = 190;
  const bh = 230;
  const oy = (H - bh) / 2;
  const left = 12;
  const right = W - bw - 12;
  const rows = [0, 1, 2, 3];

  return [
    `<rect x="${left}" y="${oy}" width="${bw}" height="${bh}" rx="5" fill="${PALETTE.card}" stroke="${PALETTE.ink}" stroke-width="2.5"/>`,
    `<rect x="${left}" y="${oy}" width="${bw}" height="40" rx="5" fill="${PALETTE.ink}"/>`,
    ...rows.map(
      (i) => `<rect x="${left + 22}" y="${oy + 62 + i * 40}" width="${bw - 44 - i * 22}" height="16" rx="3" fill="${PALETTE.rule}"/>`,
    ),
    `<rect x="${right + 7}" y="${oy + 7}" width="${bw}" height="${bh}" rx="5" fill="${PALETTE.ink}" opacity="0.16"/>`,
    `<rect x="${right}" y="${oy}" width="${bw}" height="${bh}" rx="5" fill="${PALETTE.card}" stroke="${PALETTE.ink}" stroke-width="2.5"/>`,
    `<rect x="${right}" y="${oy}" width="${bw}" height="40" rx="5" fill="${accent}"/>`,
    ...rows.map(
      (i) => `<rect x="${right + 22}" y="${oy + 62 + i * 40}" width="${bw - 44 - (3 - i) * 22}" height="16" rx="3" fill="${PALETTE.ink}" opacity="0.65"/>`,
    ),
    `<line x1="${W / 2}" y1="${oy - 12}" x2="${W / 2}" y2="${oy + bh + 12}" stroke="${PALETTE.rule}" stroke-width="2" stroke-dasharray="8 8"/>`,
    `<circle cx="${W / 2}" cy="${H / 2}" r="30" fill="${PALETTE.paper}" stroke="${PALETTE.ink}" stroke-width="2.5"/>`,
    `<text x="${W / 2}" y="${H / 2 + 9}" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="21" fill="${PALETTE.ink}">vs</text>`,
  ].join('');
};

/** Shield over a grid — security, compliance, regulation. */
const shield: Motif = (_rand, accent) => {
  const cx = W / 2;
  const top = 58;
  const w = 150;
  const h = 240;
  const shieldPath = (sw: number, sh: number, oy: number) =>
    `M ${cx} ${oy} L ${cx + sw} ${oy + sh * 0.18} L ${cx + sw} ${oy + sh * 0.6} Q ${cx + sw} ${oy + sh} ${cx} ${oy + sh + sh * 0.07} Q ${cx - sw} ${oy + sh} ${cx - sw} ${oy + sh * 0.6} L ${cx - sw} ${oy + sh * 0.18} Z`;

  const outer = shieldPath(w, h, top);
  // Concentric inset, drawn from the same generator so it stays aligned.
  const inner = shieldPath(w - 26, h - 34, top + 20);

  return [
    `<path d="${outer}" transform="translate(7,7)" fill="${PALETTE.ink}" opacity="0.16"/>`,
    `<path d="${outer}" fill="${PALETTE.card}" stroke="${PALETTE.ink}" stroke-width="3"/>`,
    `<path d="${inner}" fill="none" stroke="${PALETTE.rule}" stroke-width="2" stroke-dasharray="8 7"/>`,
    `<path d="M ${cx - 48} ${top + 132} l 36 38 l 68 -80" fill="none" stroke="${accent}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`,
  ].join('');
};

/** Bars and a trend line — performance, scaling, analytics. */
const performance: Motif = (rand, accent) => {
  const parts: string[] = [];
  const bars = 9;
  const bw = 34;
  const gap = 14;
  const ox = (W - (bars * bw + (bars - 1) * gap)) / 2;
  const base = H - 60;
  const heights: number[] = [];

  for (let i = 0; i < bars; i++) {
    const h = 46 + (i / bars) * 160 + rand() * 40;
    heights.push(h);
    const x = round(ox + i * (bw + gap));
    const isLast = i === bars - 1;
    parts.push(
      `<rect x="${x}" y="${round(base - h)}" width="${bw}" height="${round(h)}" rx="3" fill="${isLast ? accent : PALETTE.ink}" opacity="${isLast ? 1 : 0.2 + (i / bars) * 0.45}"/>`,
    );
  }

  const points = heights
    .map((h, i) => `${round(ox + i * (bw + gap) + bw / 2)},${round(base - h - 22)}`)
    .join(' ');

  parts.push(
    `<polyline points="${points}" fill="none" stroke="${accent}" stroke-width="3" stroke-dasharray="8 6"/>`,
    ...heights.map(
      (h, i) => `<circle cx="${round(ox + i * (bw + gap) + bw / 2)}" cy="${round(base - h - 22)}" r="4.5" fill="${accent}"/>`,
    ),
    `<line x1="${ox - 20}" y1="${base + 6}" x2="${ox + bars * (bw + gap)}" y2="${base + 6}" stroke="${PALETTE.ink}" stroke-width="2.5"/>`,
  );
  return parts.join('');
};

/** Meridians — regions, currencies, internationalisation. */
const globe: Motif = (_rand, accent) => {
  const cx = W / 2;
  const cy = H / 2;
  const r = 130;
  const parts: string[] = [
    `<circle cx="${cx + 6}" cy="${cy + 6}" r="${r}" fill="${PALETTE.ink}" opacity="0.14"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${PALETTE.card}" stroke="${PALETTE.ink}" stroke-width="3"/>`,
    `<line x1="${cx - r}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="${PALETTE.ink}" stroke-width="2"/>`,
  ];

  for (const k of [0.35, 0.7]) {
    parts.push(
      `<ellipse cx="${cx}" cy="${cy}" rx="${round(r * k)}" ry="${r}" fill="none" stroke="${PALETTE.rule}" stroke-width="2"/>`,
      `<line x1="${cx - r}" y1="${round(cy - r * k)}" x2="${cx + r}" y2="${round(cy - r * k)}" stroke="${PALETTE.rule}" stroke-width="2"/>`,
      `<line x1="${cx - r}" y1="${round(cy + r * k)}" x2="${cx + r}" y2="${round(cy + r * k)}" stroke="${PALETTE.rule}" stroke-width="2"/>`,
    );
  }

  parts.push(
    `<ellipse cx="${cx}" cy="${cy}" rx="1" ry="${r}" fill="none" stroke="${PALETTE.ink}" stroke-width="2"/>`,
    `<circle cx="${round(cx - r * 0.42)}" cy="${round(cy - r * 0.34)}" r="13" fill="${accent}"/>`,
    `<circle cx="${round(cx + r * 0.5)}" cy="${round(cy + r * 0.28)}" r="9" fill="${PALETTE.ink}"/>`,
  );
  return parts.join('');
};

/** Circular arrows — subscriptions, recurring cycles. */
const cycle: Motif = (_rand, accent) => {
  const cx = W / 2;
  const cy = H / 2;
  const r = 116;

  return [
    `<circle cx="${cx}" cy="${cy}" r="${r + 34}" fill="none" stroke="${PALETTE.rule}" stroke-width="2" stroke-dasharray="6 10"/>`,
    `<path d="M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - r} ${cy}" fill="none" stroke="${PALETTE.ink}" stroke-width="9" stroke-linecap="round"/>`,
    `<path d="M ${cx - r} ${cy} l -16 -12 v 26 z" fill="${PALETTE.ink}" transform="rotate(-12 ${cx - r} ${cy})"/>`,
    `<path d="M ${cx} ${cy + r} A ${r} ${r} 0 0 1 ${cx + r * 0.72} ${cy + r * 0.72}" fill="none" stroke="${accent}" stroke-width="9" stroke-linecap="round"/>`,
    `<circle cx="${cx}" cy="${cy}" r="46" fill="${accent}"/>`,
    `<circle cx="${cx}" cy="${cy}" r="46" fill="none" stroke="${PALETTE.ink}" stroke-width="2.5"/>`,
    `<path d="M ${cx - 18} ${cy} h 36 M ${cx} ${cy - 18} v 36" stroke="${PALETTE.paper}" stroke-width="5" stroke-linecap="round"/>`,
  ].join('');
};

/** Stacked sheets — content, CMS, documentation. */
const documents: Motif = (_rand, accent) => {
  const parts: string[] = [];
  const pw = 200;
  const ph = 250;
  const ox = (W - pw) / 2;
  const oy = (H - ph) / 2;

  for (let i = 2; i >= 0; i--) {
    const x = ox + i * 26 - 26;
    const y = oy + i * 14 - 14;
    const isFront = i === 0;
    parts.push(
      `<rect x="${x + 6}" y="${y + 6}" width="${pw}" height="${ph}" rx="4" fill="${PALETTE.ink}" opacity="0.12"/>`,
      `<rect x="${x}" y="${y}" width="${pw}" height="${ph}" rx="4" fill="${PALETTE.card}" stroke="${PALETTE.ink}" stroke-width="2.5"/>`,
    );
    if (isFront) {
      parts.push(`<rect x="${x + 24}" y="${y + 28}" width="86" height="14" rx="3" fill="${accent}"/>`);
      for (let l = 0; l < 6; l++) {
        parts.push(
          `<rect x="${x + 24}" y="${y + 62 + l * 26}" width="${pw - 48 - (l % 3) * 24}" height="9" rx="4.5" fill="${PALETTE.rule}" opacity="${0.9 - l * 0.08}"/>`,
        );
      }
    }
  }
  return parts.join('');
};

/** Checklist rows — testing, observability, process. */
const checklist: Motif = (_rand, accent) => {
  const parts: string[] = [];
  const rows = 5;
  const rw = 340;
  const rh = 44;
  const gap = 16;
  const ox = (W - rw) / 2;
  const oy = (H - (rows * rh + (rows - 1) * gap)) / 2;

  for (let i = 0; i < rows; i++) {
    const y = round(oy + i * (rh + gap));
    const done = i < 3;
    parts.push(
      `<rect x="${ox}" y="${y}" width="${rw}" height="${rh}" rx="4" fill="${PALETTE.card}" stroke="${PALETTE.ink}" stroke-width="2.5"${done ? '' : ' stroke-dasharray="8 7"'}/>`,
      `<rect x="${ox + 14}" y="${y + 10}" width="24" height="24" rx="3" fill="${done ? accent : 'none'}" stroke="${PALETTE.ink}" stroke-width="2"/>`,
    );
    if (done) {
      parts.push(
        `<path d="M ${ox + 20} ${y + 22} l 6 7 l 12 -14" fill="none" stroke="${PALETTE.paper}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
      );
    }
    parts.push(
      `<rect x="${ox + 54}" y="${y + rh / 2 - 5}" width="${rw - 90 - i * 26}" height="10" rx="5" fill="${PALETTE.rule}" opacity="${done ? 0.85 : 0.5}"/>`,
    );
  }
  return parts.join('');
};

// ---------------------------------------------------------------------------
// Topic → motif
// ---------------------------------------------------------------------------

const MOTIFS: Record<string, Motif> = {
  modules,
  workflow,
  payments,
  deploy,
  storefront,
  database,
  search,
  migration,
  compare,
  shield,
  performance,
  globe,
  cycle,
  documents,
  checklist,
};

/**
 * First matching tag wins, so order is priority. Falls back to a hash-selected
 * motif for anything unmapped.
 */
const TAG_MOTIF: [string, keyof typeof MOTIFS][] = [
  ['vape', 'shield'],
  ['compliance', 'shield'],
  ['security', 'shield'],
  ['tax', 'shield'],
  ['high-risk', 'shield'],
  ['migration', 'migration'],
  ['shopify', 'migration'],
  ['woocommerce', 'migration'],
  ['magento', 'migration'],
  ['comparison', 'compare'],
  ['headless', 'compare'],
  ['payments', 'payments'],
  ['stripe', 'payments'],
  ['checkout', 'payments'],
  ['subscriptions', 'cycle'],
  ['marketplace', 'cycle'],
  ['b2b', 'documents'],
  ['cms', 'documents'],
  ['seo', 'documents'],
  ['search', 'search'],
  ['workflows', 'workflow'],
  ['notifications', 'workflow'],
  ['fulfillment', 'workflow'],
  ['modules', 'modules'],
  ['architecture', 'modules'],
  ['plugins', 'modules'],
  ['admin', 'modules'],
  ['medusa-v2', 'modules'],
  ['deployment', 'deploy'],
  ['docker', 'deploy'],
  ['devops', 'deploy'],
  ['database', 'database'],
  ['caching', 'database'],
  ['storefront', 'storefront'],
  ['nextjs', 'storefront'],
  ['i18n', 'globe'],
  ['performance', 'performance'],
  ['observability', 'performance'],
  ['testing', 'checklist'],
  ['process', 'checklist'],
];

const FALLBACK: (keyof typeof MOTIFS)[] = [
  'modules',
  'workflow',
  'storefront',
  'performance',
  'documents',
  'globe',
];

const TAG_MOTIF_LOOKUP = new Map(TAG_MOTIF);

/**
 * Walks the post's tags in order, so the caller controls priority by putting
 * the subject tag first. Iterating the map instead would let its own ordering
 * decide, which is how a post headed "Performance" ended up drawn as servers.
 */
function pickMotif(tags: string[], seed: number): keyof typeof MOTIFS {
  for (const tag of tags) {
    const motif = TAG_MOTIF_LOOKUP.get((tag || '').toLowerCase());
    if (motif) return motif;
  }
  return FALLBACK[seed % FALLBACK.length];
}

// ---------------------------------------------------------------------------
// Composition
// ---------------------------------------------------------------------------

const escapeXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Width of the text column, from the left margin to the motif panel. */
const TEXT_COLUMN = 510;

/** Instrument Serif runs narrow; this ratio matches what librsvg renders. */
const GLYPH_RATIO = 0.46;

/**
 * Fits the display word into the left column: wraps on spaces where it can,
 * then scales the type down until the longest line fits. Long single words such
 * as "Internationalisation" cannot wrap, so they get the size treatment.
 */
function fitDisplay(word: string): { lines: string[]; fontSize: number } {
  const parts = word.split(/[\s/]+/).filter(Boolean);

  const lines =
    parts.length > 1 && word.length > 11
      ? (() => {
          const mid = Math.ceil(parts.length / 2);
          return [parts.slice(0, mid).join(' '), parts.slice(mid).join(' ')];
        })()
      : [word];

  const longest = Math.max(...lines.map((l) => l.length));
  const ideal = lines.length > 1 ? 62 : 82;
  const fitted = Math.floor(TEXT_COLUMN / (longest * GLYPH_RATIO));

  return { lines, fontSize: Math.max(34, Math.min(ideal, fitted)) };
}

export type CoverOptions = {
  /** Seeds palette rotation and motif fallback. */
  slug: string;
  /** Small mono label, top left — the category. */
  label?: string;
  /** Large display word — usually the primary tag. */
  headline?: string;
  /** Drives motif selection. */
  tags?: string[];
};

export function coverSvg({ slug, label, headline, tags = [] }: CoverOptions): string {
  const seed = hashString(slug);
  const rand = mulberry32(seed);

  const accent = [PALETTE.accent, PALETTE.accent, PALETTE.accent, PALETTE.blue, PALETTE.green][
    seed % 5
  ];
  const motif = MOTIFS[pickMotif(tags, seed)];

  const eyebrow = (label || 'Field notes').toUpperCase();
  const { lines, fontSize } = fitDisplay(headline || label || 'Notes');
  // Keep the block optically centred whatever the size and line count.
  const baseY = 336 - (lines.length - 1) * (fontSize * 0.55);

  // Panel holding the motif, on the right.
  const panelX = 620;
  const panelY = 118;
  const panelW = 500;
  const panelH = 400;
  const motifX = panelX + (panelW - W) / 2;
  const motifY = panelY + (panelH - H) / 2;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${COVER_WIDTH}" height="${COVER_HEIGHT}" viewBox="0 0 ${COVER_WIDTH} ${COVER_HEIGHT}" role="img">
  <defs>
    <pattern id="grid" width="34" height="34" patternUnits="userSpaceOnUse">
      <path d="M 34 0 L 0 0 0 34" fill="none" stroke="${PALETTE.rule}" stroke-width="1" opacity="0.3"/>
    </pattern>
    <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="9" stroke="${PALETTE.rule}" stroke-width="1.6" opacity="0.5"/>
    </pattern>
    <clipPath id="panelClip">
      <rect x="${panelX}" y="${panelY}" width="${panelW}" height="${panelH}" rx="6"/>
    </clipPath>
  </defs>

  <rect width="${COVER_WIDTH}" height="${COVER_HEIGHT}" fill="${PALETTE.paper}"/>
  <rect width="${COVER_WIDTH}" height="${COVER_HEIGHT}" fill="url(#grid)"/>

  <!-- hatched corner, for depth -->
  <path d="M ${COVER_WIDTH} 0 L ${COVER_WIDTH} 210 L ${COVER_WIDTH - 210} 0 Z" fill="url(#hatch)"/>

  <!-- motif panel -->
  <rect x="${panelX + 9}" y="${panelY + 9}" width="${panelW}" height="${panelH}" rx="6" fill="${PALETTE.ink}" opacity="0.10"/>
  <rect x="${panelX}" y="${panelY}" width="${panelW}" height="${panelH}" rx="6" fill="${PALETTE.paper2}" stroke="${PALETTE.ink}" stroke-width="2.5"/>
  <g clip-path="url(#panelClip)">
    <g transform="translate(${round(motifX)}, ${round(motifY)})">
      ${motif(rand, accent)}
    </g>
  </g>

  <!-- eyebrow -->
  <rect x="72" y="118" width="15" height="15" fill="${accent}"/>
  <text x="101" y="131" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="19"
        letter-spacing="3" fill="${PALETTE.muted}">${escapeXml(eyebrow)}</text>

  <!-- display word -->
  ${lines
    .map(
      (line, i) =>
        `<text x="72" y="${baseY + i * (fontSize + 6)}" font-family="'Instrument Serif', Georgia, 'Times New Roman', serif"
        font-size="${fontSize}" fill="${PALETTE.ink}">${escapeXml(line)}</text>`,
    )
    .join('\n  ')}

  <!-- accent underline -->
  <rect x="72" y="${baseY + (lines.length - 1) * (fontSize + 6) + 30}" width="118" height="7" fill="${accent}"/>

  <!-- wordmark -->
  <line x1="72" y1="${COVER_HEIGHT - 92}" x2="${COVER_WIDTH - 72}" y2="${COVER_HEIGHT - 92}"
        stroke="${PALETTE.rule}" stroke-width="1.5" stroke-dasharray="6 7"/>
  <text x="72" y="${COVER_HEIGHT - 56}" font-family="'JetBrains Mono', ui-monospace, monospace"
        font-size="17" letter-spacing="2.4" fill="${PALETTE.muted}">ERYX INNOVATIONS LAB</text>
  <text x="${COVER_WIDTH - 72}" y="${COVER_HEIGHT - 56}" text-anchor="end"
        font-family="'JetBrains Mono', ui-monospace, monospace" font-size="17" letter-spacing="2.4"
        fill="${PALETTE.muted}">FIELD NOTES</text>

  <!-- sketch frame -->
  <rect x="30" y="30" width="${COVER_WIDTH - 60}" height="${COVER_HEIGHT - 60}" rx="4" fill="none"
        stroke="${PALETTE.ink}" stroke-width="2.5" stroke-dasharray="13 10" opacity="0.5"/>
</svg>`;
}

/** Filename encodes the art's inputs, so a changed cover uploads as a new asset. */
export function coverFilename(slug: string, label = '', headline = '') {
  return `cover-${slug}-v${ART_VERSION}-${hashString(`${slug}|${label}|${headline}`).toString(36)}.png`;
}

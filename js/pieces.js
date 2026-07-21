// ===== Schattige schaakstukken als SVG =====
// Elk stuk heeft een gezichtje. Wit = roomkleur, zwart = zacht paars-grijs.

const PALETTE = {
  w: { fill: '#fff6e5', stroke: '#8a6d4b', face: '#5a4632', cheek: '#ffc9b5' },
  b: { fill: '#6b5f7d', stroke: '#443a54', face: '#fdf6ff', cheek: '#b89ad1' },
};

function face(cx, cy, scale, p) {
  const s = scale;
  return `
    <circle cx="${cx - 9 * s}" cy="${cy}" r="${3.2 * s}" fill="${p.face}"/>
    <circle cx="${cx + 9 * s}" cy="${cy}" r="${3.2 * s}" fill="${p.face}"/>
    <path d="M ${cx - 5 * s} ${cy + 7 * s} Q ${cx} ${cy + 11 * s} ${cx + 5 * s} ${cy + 7 * s}"
          stroke="${p.face}" stroke-width="${2.2 * s}" fill="none" stroke-linecap="round"/>
    <circle cx="${cx - 14 * s}" cy="${cy + 6 * s}" r="${3 * s}" fill="${p.cheek}" opacity="0.7"/>
    <circle cx="${cx + 14 * s}" cy="${cy + 6 * s}" r="${3 * s}" fill="${p.cheek}" opacity="0.7"/>`;
}

const BODIES = {
  p: (p) => `
    <path d="M 30 88 Q 30 70 40 62 Q 28 54 28 40 Q 28 22 50 22 Q 72 22 72 40 Q 72 54 60 62 Q 70 70 70 88 Z"
          fill="${p.fill}" stroke="${p.stroke}" stroke-width="4"/>
    ${face(50, 40, 0.9, p)}`,

  r: (p) => `
    <path d="M 28 88 L 28 40 L 26 40 L 26 20 L 38 20 L 38 28 L 45 28 L 45 20 L 55 20 L 55 28 L 62 28 L 62 20 L 74 20 L 74 40 L 72 40 L 72 88 Z"
          fill="${p.fill}" stroke="${p.stroke}" stroke-width="4" stroke-linejoin="round"/>
    ${face(50, 52, 0.95, p)}`,

  n: (p) => `
    <path d="M 30 88 Q 26 70 34 58 Q 22 52 24 38 Q 26 24 42 18 L 46 8 L 52 18 Q 74 22 76 46 Q 78 66 70 88 Z"
          fill="${p.fill}" stroke="${p.stroke}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M 24 38 Q 34 42 42 38" stroke="${p.stroke}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="55" cy="34" r="3.4" fill="${p.face}"/>
    <path d="M 56 48 Q 61 51 66 48" stroke="${p.face}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="64" cy="41" r="3" fill="${p.cheek}" opacity="0.7"/>`,

  b: (p) => `
    <path d="M 32 88 Q 30 74 40 66 Q 28 56 30 40 Q 33 22 50 14 Q 67 22 70 40 Q 72 56 60 66 Q 70 74 68 88 Z"
          fill="${p.fill}" stroke="${p.stroke}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="50" cy="12" r="6" fill="${p.fill}" stroke="${p.stroke}" stroke-width="3.5"/>
    ${face(50, 44, 0.9, p)}`,

  q: (p) => `
    <path d="M 30 88 Q 28 72 36 62 L 26 30 L 38 44 L 44 22 L 50 40 L 56 22 L 62 44 L 74 30 L 64 62 Q 72 72 70 88 Z"
          fill="${p.fill}" stroke="${p.stroke}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="26" cy="27" r="4.5" fill="${p.fill}" stroke="${p.stroke}" stroke-width="3"/>
    <circle cx="50" cy="19" r="4.5" fill="${p.fill}" stroke="${p.stroke}" stroke-width="3"/>
    <circle cx="74" cy="27" r="4.5" fill="${p.fill}" stroke="${p.stroke}" stroke-width="3"/>
    ${face(50, 62, 0.85, p)}`,

  k: (p) => `
    <path d="M 30 88 Q 28 72 36 62 Q 28 52 30 40 L 70 40 Q 72 52 64 62 Q 72 72 70 88 Z"
          fill="${p.fill}" stroke="${p.stroke}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M 32 40 L 36 24 L 44 32 L 50 20 L 56 32 L 64 24 L 68 40 Z"
          fill="${p.fill}" stroke="${p.stroke}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M 50 16 L 50 6 M 45 11 L 55 11" stroke="${p.stroke}" stroke-width="4" stroke-linecap="round"/>
    ${face(50, 58, 0.85, p)}`,
};

// pieceSvg('p'|'n'|'b'|'r'|'q'|'k', 'w'|'b') -> svg string
export function pieceSvg(type, color) {
  const p = PALETTE[color];
  return `<svg viewBox="0 0 100 100" class="piece-svg" aria-hidden="true">
    <ellipse cx="50" cy="90" rx="26" ry="5" fill="rgba(0,0,0,0.12)"/>
    ${BODIES[type](p)}
  </svg>`;
}

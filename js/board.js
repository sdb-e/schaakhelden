// ===== Schaakbord: tekenen + aanraken =====
// Tik op een stuk -> zie stipjes waar het heen mag -> tik op een stipje.

import { pieceSvg } from './pieces.js';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

export class Board {
  /**
   * @param {HTMLElement} container
   * @param {(from: string, to: string) => void} onMove  wordt aangeroepen bij een zetpoging
   */
  constructor(container, onMove) {
    this.container = container;
    this.onMove = onMove;
    this.orientation = 'w';     // vanuit wie kijken we
    this.squares = {};          // 'e4' -> div
    this.selected = null;       // geselecteerd veld
    this.legalTargets = [];     // velden waar het geselecteerde stuk heen mag
    this.getLegalTargets = null; // (square) => [targets], gezet door de engine
    this.locked = true;         // geen input tijdens animaties / na afloop
    this._build();
  }

  _build() {
    this.container.innerHTML = '';
    this.container.classList.add('board');
    for (let i = 0; i < 64; i++) {
      const sq = document.createElement('div');
      sq.className = 'square';
      this.container.appendChild(sq);
    }
    this._assignSquares();
    this.container.addEventListener('pointerdown', (e) => {
      const sq = e.target.closest('.square');
      if (sq) this._tap(sq.dataset.square);
    });
  }

  _assignSquares() {
    const cells = this.container.children;
    this.squares = {};
    for (let i = 0; i < 64; i++) {
      const row = Math.floor(i / 8), col = i % 8;
      const file = this.orientation === 'w' ? col : 7 - col;
      const rank = this.orientation === 'w' ? 7 - row : row;
      const name = FILES[file] + (rank + 1);
      const cell = cells[i];
      cell.dataset.square = name;
      cell.classList.toggle('light', (file + rank) % 2 === 1);
      cell.classList.toggle('dark', (file + rank) % 2 === 0);
    }
  }

  setOrientation(color) {
    if (this.orientation !== color) {
      this.orientation = color;
      this._assignSquares();
    }
  }

  /** Zet de stukken neer volgens een chess.js board() array. */
  render(chess) {
    this.clearSelection();
    for (const cell of this.container.children) {
      const piece = chess.get(cell.dataset.square);
      const existing = cell.querySelector('.piece');
      const want = piece ? piece.color + piece.type : null;
      if (existing?.dataset.piece === want) continue;
      if (existing) existing.remove();
      if (piece) {
        const el = document.createElement('div');
        el.className = 'piece';
        el.dataset.piece = want;
        el.innerHTML = pieceSvg(piece.type, piece.color);
        cell.appendChild(el);
      }
    }
  }

  cell(square) {
    return this.container.querySelector(`[data-square="${square}"]`);
  }

  _tap(square) {
    if (this.locked) return;
    this.clearArrow(); // zodra ze het bord aanraakt, mag de hulp-pijl weg
    if (this.selected && this.legalTargets.includes(square)) {
      const from = this.selected;
      this.clearSelection();
      this.onMove(from, square);
      return;
    }
    const targets = this.getLegalTargets ? this.getLegalTargets(square) : [];
    this.clearSelection();
    if (targets.length > 0) {
      this.selected = square;
      this.legalTargets = targets;
      this.cell(square)?.classList.add('selected');
      for (const t of targets) {
        const c = this.cell(t);
        if (!c) continue;
        c.classList.add(c.querySelector('.piece') ? 'target-capture' : 'target');
      }
    }
  }

  clearSelection() {
    this.selected = null;
    this.legalTargets = [];
    for (const cell of this.container.children) {
      cell.classList.remove('selected', 'target', 'target-capture');
    }
  }

  clearMarks(...classes) {
    for (const cell of this.container.children) cell.classList.remove(...classes);
  }

  markLastMove(from, to) {
    this.clearMarks('last-from', 'last-to');
    this.cell(from)?.classList.add('last-from');
    this.cell(to)?.classList.add('last-to');
  }

  markHint(square) {
    this.cell(square)?.classList.add('hint');
  }

  shake() {
    this.container.classList.remove('shake');
    void this.container.offsetWidth; // herstart de animatie
    this.container.classList.add('shake');
  }

  /**
   * Teken een pulserende pijl van a naar b, zodat de zet van de
   * tegenstander zichtbaar blijft terwijl het kind de dialoog leest.
   * Verdwijnt zodra het bord wordt aangeraakt.
   */
  showMoveArrow(from, to) {
    this.clearArrow();
    const a = this.cell(from), b = this.cell(to);
    if (!a || !b) return;
    const br = this.container.getBoundingClientRect();
    const ar = a.getBoundingClientRect(), tr = b.getBoundingClientRect();
    const x1 = ar.left + ar.width / 2 - br.left, y1 = ar.top + ar.height / 2 - br.top;
    const x2 = tr.left + tr.width / 2 - br.left, y2 = tr.top + tr.height / 2 - br.top;
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const head = ar.width * 0.42;           // grootte pijlpunt
    const ex = x2 - Math.cos(angle) * head; // lijn stopt waar de punt begint
    const ey = y2 - Math.sin(angle) * head;
    const p = (px, py) => `${Math.round(px)},${Math.round(py)}`;
    const headPts = [
      p(x2, y2),
      p(x2 - Math.cos(angle - 0.5) * head * 1.25, y2 - Math.sin(angle - 0.5) * head * 1.25),
      p(x2 - Math.cos(angle + 0.5) * head * 1.25, y2 - Math.sin(angle + 0.5) * head * 1.25),
    ].join(' ');
    const w = Math.max(6, ar.width * 0.16);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.classList.add('move-arrow');
    svg.setAttribute('viewBox', `0 0 ${Math.round(br.width)} ${Math.round(br.height)}`);
    svg.innerHTML = `
      <line x1="${x1}" y1="${y1}" x2="${ex}" y2="${ey}"
            stroke="#5d3a17" stroke-width="${w + 5}" stroke-linecap="round"/>
      <polygon points="${headPts}" fill="#5d3a17" stroke="#5d3a17" stroke-width="5" stroke-linejoin="round"/>
      <line x1="${x1}" y1="${y1}" x2="${ex}" y2="${ey}"
            stroke="#ffc93c" stroke-width="${w}" stroke-linecap="round"/>
      <polygon points="${headPts}" fill="#ffc93c"/>`;
    this.container.appendChild(svg);
  }

  clearArrow() {
    this.container.querySelector('.move-arrow')?.remove();
  }

  /**
   * Puur visuele zet voor demo's (bijv. de pionnenrace): verschuift het
   * stuk-element zonder de schaakstelling aan te passen. Bij de volgende
   * puzzel wordt het bord toch opnieuw getekend.
   */
  async demoMove(from, to) {
    await this.animateMove(from, to);
    const piece = this.cell(from)?.querySelector('.piece');
    const target = this.cell(to);
    if (piece && target) {
      target.querySelector('.piece')?.remove();
      target.appendChild(piece);
    }
  }

  /** Laat een pion op dit veld in een dame veranderen (met een plopje). */
  promoteVisual(square, color) {
    const piece = this.cell(square)?.querySelector('.piece');
    if (piece) {
      piece.innerHTML = pieceSvg('q', color);
      piece.classList.add('promoted');
    }
  }

  /** Schuif een stuk zichtbaar van a naar b (voor de zet van de tegenstander). */
  async animateMove(from, to, ms = 900) {
    const fromCell = this.cell(from), toCell = this.cell(to);
    const piece = fromCell?.querySelector('.piece');
    if (!piece || !toCell) return;
    const a = fromCell.getBoundingClientRect();
    const b = toCell.getBoundingClientRect();
    piece.style.transition = `transform ${ms}ms ease`;
    piece.style.zIndex = '10';
    piece.style.transform = `translate(${b.left - a.left}px, ${b.top - a.top}px)`;
    await new Promise((r) => setTimeout(r, ms + 60));
    piece.style.transition = '';
    piece.style.transform = '';
    piece.style.zIndex = '';
  }
}

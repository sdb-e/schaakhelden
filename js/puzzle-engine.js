// ===== Puzzel-engine =====
// Snapt het Lichess-puzzelformaat:
//  - fen   = stelling VOORDAT de tegenstander zijn zet doet
//  - moves = [zet-tegenstander, zet-speler, zet-tegenstander, ...] in UCI ("e2e4")
// De speler moet steeds de juiste zet vinden; het broertje speelt de tegenstander.

import { Chess } from './lib/chess.js';
import { sfx } from './sound.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export class PuzzleEngine {
  /**
   * @param {Board} board
   * @param {object} hooks  { onIntro, onOpponentMoved, onCorrect, onWrong, onSolved }
   */
  constructor(board, hooks) {
    this.board = board;
    this.hooks = hooks;
    this.chess = new Chess();
    this.board.getLegalTargets = (sq) => this._legalTargets(sq);
  }

  async load(puzzle) {
    // Token: als er ondertussen een nieuwe puzzel geladen wordt, stopt
    // deze oude load-flow vanzelf.
    const token = (this._loadToken = (this._loadToken || 0) + 1);
    this.puzzle = puzzle;
    this.moves = puzzle.moves.split(' ');
    this.index = 0;
    this.hintLevel = 0;
    this.solved = false;
    this.board.locked = true;

    this.chess.load(puzzle.fen);
    // De speler is de kleur die ná de eerste (tegenstander)zet aan zet is.
    this.playerColor = this.chess.turn() === 'w' ? 'b' : 'w';
    this.board.setOrientation(this.playerColor);
    this.board.clearMarks('last-from', 'last-to', 'hint');
    this.board.render(this.chess);

    // Eerst de intro-dialoog helemaal laten doorklikken...
    await this.hooks.onIntro?.(puzzle);
    if (token !== this._loadToken) return;
    // ...dan nog even ademhalen, en dan pas Wards openingszet (lekker traag).
    await sleep(1400);
    if (token !== this._loadToken) return;
    await this._playOpponentMove(true);
    if (token !== this._loadToken) return;
    this.board.locked = false;
  }

  _legalTargets(square) {
    if (this.solved || this.chess.turn() !== this.playerColor) return [];
    const piece = this.chess.get(square);
    if (!piece || piece.color !== this.playerColor) return [];
    return [...new Set(this.chess.moves({ square, verbose: true }).map((m) => m.to))];
  }

  async _playOpponentMove(isFirst = false) {
    const uci = this.moves[this.index];
    if (!uci) return;
    const from = uci.slice(0, 2), to = uci.slice(2, 4);
    // De openingszet extra traag, zodat een kind hem goed kan volgen.
    await this.board.animateMove(from, to, isFirst ? 1400 : 900);
    const move = this.chess.move({ from, to, promotion: uci[4] || 'q' });
    if (move?.captured) sfx.capture(); else sfx.move();
    this.index++;
    this.board.render(this.chess);
    this.board.markLastMove(from, to);
    // Pijl blijft pulseren tot het kind het bord aanraakt.
    this.board.showMoveArrow(from, to);
    this.hooks.onOpponentMoved?.(isFirst);
  }

  /** Zetpoging van de speler (vanaf het bord). */
  async tryMove(from, to) {
    if (this.solved || this.board.locked) return;
    const expected = this.moves[this.index];
    const expectedPromo = expected?.length > 4 ? expected[4] : 'q';
    const move = this.chess.move({ from, to, promotion: expectedPromo });
    if (!move) return;

    const uci = from + to + (move.promotion || '');
    const isExpected = expected === uci || expected === from + to;
    // Net als op Lichess: een ándere zet die ook schaakmat is, telt ook goed!
    const isAltMate = !isExpected && this.chess.isCheckmate();

    if (isExpected || isAltMate) {
      if (move.captured) sfx.capture(); else sfx.move();
      this.index++;
      this.board.render(this.chess);
      this.board.markLastMove(from, to);
      this.board.clearMarks('hint');
      this.hintLevel = 0;

      if (isAltMate || this.index >= this.moves.length) {
        this.solved = true;
        this.board.locked = true;
        // Eindigt de puzzel met een pion die niet meer te stoppen is?
        // Dan spelen we de race uit, zodat het kind de dame ziet verschijnen.
        const plan = isAltMate ? null : this._racePlan();
        this.hooks.onSolved?.({ willRace: !!plan });
        if (plan) await this._playRaceDemo(plan);
      } else {
        this.hooks.onCorrect?.();
        this.board.locked = true;
        await sleep(1200);
        await this._playOpponentMove();
        this.board.locked = false;
      }
    } else {
      // Foutje: laat de zet heel even zien, dan terugdraaien.
      this.board.locked = true;
      this.board.render(this.chess);
      await sleep(550);
      this.chess.undo();
      this.board.render(this.chess);
      this.board.shake();
      this.hooks.onWrong?.();
      this.board.locked = false;
    }
  }

  /**
   * Kijk of de laatste spelerzet een pion was die onhoudbaar gaat
   * promoveren: vrije baan, tegenstander heeft alleen koning+pionnen,
   * de koning staat buiten "het vierkant" en geen pion kan hem slaan.
   */
  _racePlan() {
    const hist = this.chess.history({ verbose: true });
    const last = hist[hist.length - 1];
    if (!last || last.piece !== 'p' || last.color !== this.playerColor) return null;
    const file = last.to[0], rank = +last.to[1];
    const dir = last.color === 'w' ? 1 : -1;
    const promoRank = last.color === 'w' ? 8 : 1;
    const steps = Math.abs(promoRank - rank);
    if (steps === 0 || steps > 5) return null;

    // Vrije baan tot de overkant?
    const path = [];
    for (let r = rank + dir; r !== promoRank + dir; r += dir) {
      const sq = file + r;
      if (this.chess.get(sq)) return null;
      path.push(sq);
    }

    const opp = last.color === 'w' ? 'b' : 'w';
    let kingSq = null;
    for (const row of this.chess.board()) {
      for (const p of row) {
        if (!p || p.color !== opp) continue;
        if (p.type !== 'p' && p.type !== 'k') return null; // stukken kunnen ingrijpen
        if (p.type === 'k') kingSq = p.square;
      }
    }
    if (!kingSq) return null;
    // Vierkant-regel: kan de koning de pion nog inhalen?
    const kdist = Math.max(
      Math.abs(kingSq.charCodeAt(0) - file.charCodeAt(0)),
      Math.abs(+kingSq[1] - promoRank),
    );
    if (kdist <= steps) return null;
    // Kan een vijandelijke pion hem onderweg slaan?
    for (const sq of path) {
      const r = +sq[1];
      for (const df of [-1, 1]) {
        const f = String.fromCharCode(sq.charCodeAt(0) + df);
        if (f < 'a' || f > 'h') continue;
        const guard = this.chess.get(f + (r + dir));
        if (guard && guard.color === opp && guard.type === 'p') return null;
      }
    }
    return { from: last.to, path, color: last.color };
  }

  /** Speel de pionnenrace uit: stapje voor stapje naar de overkant, dame! */
  async _playRaceDemo(plan) {
    this.board.locked = true;
    await sleep(1300);
    let cur = plan.from;
    for (const sq of plan.path) {
      await this.board.demoMove(cur, sq);
      cur = sq;
      await sleep(280);
    }
    this.board.promoteVisual(cur, plan.color);
    this.hooks.onRaceFinished?.();
  }

  /** Hulpje: eerst het stuk laten zien, daarna het doelveld. */
  giveHint() {
    // Alleen als de speler echt aan de beurt is (niet tijdens intro/animatie).
    if (this.solved || this.board.locked || this.chess.turn() !== this.playerColor) return null;
    const expected = this.moves[this.index];
    if (!expected) return null;
    this.hintLevel = Math.min(this.hintLevel + 1, 2);
    this.board.clearMarks('hint');
    if (this.hintLevel === 1) {
      this.board.markHint(expected.slice(0, 2));
      return 'piece';
    }
    this.board.markHint(expected.slice(0, 2));
    this.board.markHint(expected.slice(2, 4));
    return 'target';
  }
}

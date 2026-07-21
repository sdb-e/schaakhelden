// Controleert of elke puzzel in js/puzzles.js klopt: alle zetten legaal,
// en bij mat-levels eindigt de oplossing echt in schaakmat.
// Gebruik:  node tools/check-puzzles.mjs
import { Chess } from 'chess.js';
import { LEVELS } from '../js/puzzles.js';

let bad = 0, total = 0;
for (const level of LEVELS) {
  for (const [i, p] of level.puzzles.entries()) {
    total++;
    const chess = new Chess();
    try {
      chess.load(p.fen);
      const moves = p.moves.split(' ');
      for (const uci of moves) {
        const m = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' });
        if (!m) throw new Error(`illegale zet ${uci}`);
      }
      if (level.intro.startsWith('mate') && !chess.isCheckmate()) {
        throw new Error('eindigt niet in mat');
      }
    } catch (e) {
      bad++;
      console.error(`FOUT ${level.id} #${i}: ${e.message} (${p.fen})`);
    }
  }
}
console.log(bad === 0 ? `Alle ${total} puzzels kloppen! ✔` : `${bad}/${total} puzzels fout!`);
process.exit(bad === 0 ? 0 : 1);

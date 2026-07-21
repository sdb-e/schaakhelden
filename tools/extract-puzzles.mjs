// Filtert de Lichess-puzzeldatabase (CC0) tot een klein, kindvriendelijk setje.
// Gebruik:  node tools/extract-puzzles.mjs <pad-naar-lichess_db_puzzle.csv.zst>
// Schrijft: js/puzzles.js

import { openSync, readSync, fstatSync, closeSync, writeFileSync } from 'node:fs';
import { zstdDecompressSync } from 'node:zlib';

const src = process.argv[2];
if (!src) {
  console.error('Geef het pad naar lichess_db_puzzle.csv.zst mee.');
  process.exit(1);
}

// Per level: welke thema's, welke moeilijkheid (Lichess-rating), hoeveel puzzels.
const LEVEL_DEFS = [
  { id: 'slaan',      title: 'Hapjes pakken',    emoji: '😋', intro: 'capture',
    match: (t, r) => t.includes('hangingPiece') && t.includes('oneMove') && r <= 1400 },
  { id: 'mat1',       title: 'Mat in één',       emoji: '👑', intro: 'mate1',
    match: (t, r) => t.includes('mateIn1') && r <= 900 },
  { id: 'vork',       title: 'Vorkjes prikken',  emoji: '🍴', intro: 'fork',
    match: (t, r) => t.includes('fork') && t.includes('short') && r <= 1400 },
  { id: 'pionnenrace', title: 'Pionnenrace',     emoji: '🏁', intro: 'promote',
    match: (t, r) => (t.includes('promotion') || t.includes('advancedPawn')) && t.includes('short') && r <= 1200 },
  { id: 'mat1-plus',  title: 'Mat in één — pro', emoji: '🦸', intro: 'mate1',
    match: (t, r) => t.includes('mateIn1') && r > 900 && r <= 1600 },
  { id: 'redden',     title: 'Stukken redden',   emoji: '🛟', intro: 'defend',
    // géén promotie/pionnenrace-puzzels: die horen bij het race-level,
    // anders is "red je stuk" niet meer te volgen voor een kind
    match: (t, r) => t.includes('defensiveMove') && t.includes('short') && r <= 1500 &&
                     !t.includes('promotion') && !t.includes('advancedPawn') },
  { id: 'mat2',       title: 'Mat in twee',      emoji: '🏆', intro: 'mate2',
    match: (t, r) => t.includes('mateIn2') && r <= 1400 },
];
const PER_LEVEL = 200;

const buckets = LEVEL_DEFS.map(() => []);
let scanned = 0;

function handleLine(line) {
  scanned++;
  if (scanned === 1) return; // kopregel
  // PuzzleId,FEN,Moves,Rating,RatingDeviation,Popularity,NbPlays,Themes,GameUrl,OpeningTags
  const cols = line.split(',');
  if (cols.length < 8) return;
  const [id, fen, moves, ratingS, , popS, playsS, themes] = cols;
  const rating = +ratingS, pop = +popS, plays = +playsS;
  // Alleen bewezen goede puzzels: vaak gespeeld en hoog gewaardeerd.
  if (plays < 300 || pop < 85) return;
  for (let i = 0; i < LEVEL_DEFS.length; i++) {
    if (LEVEL_DEFS[i].match(themes, rating)) {
      buckets[i].push({ id, fen, moves, rating, themes });
      break;
    }
  }
  if (scanned % 500000 === 0) console.log(`... ${scanned} regels bekeken`);
}

// Het bestand is gemaakt met pzstd: blokken van [skippable frame met de
// grootte van het volgende frame][zstd-frame]. Node's streaming-decompressor
// struikelt over de skippable frames, dus we lopen ze zelf langs.
const SKIPPABLE_MIN = 0x184d2a50, SKIPPABLE_MAX = 0x184d2a5f;
const fd = openSync(src, 'r');
const fileSize = fstatSync(fd).size;
let pos = 0;
let carry = '';

function readAt(offset, length) {
  const buf = Buffer.alloc(length);
  readSync(fd, buf, 0, length, offset);
  return buf;
}

while (pos < fileSize) {
  const magic = readAt(pos, 4).readUInt32LE(0);
  if (magic >= SKIPPABLE_MIN && magic <= SKIPPABLE_MAX) {
    const size = readAt(pos + 4, 4).readUInt32LE(0);
    let nextFrameSize = 0;
    if (size === 4) nextFrameSize = readAt(pos + 8, 4).readUInt32LE(0);
    pos += 8 + size;
    if (nextFrameSize > 0) {
      const raw = zstdDecompressSync(readAt(pos, nextFrameSize));
      pos += nextFrameSize;
      const text = carry + raw.toString('utf8');
      const lines = text.split('\n');
      carry = lines.pop();
      for (const line of lines) handleLine(line);
    }
  } else {
    // Gewoon zstd-frame zonder groottehint: decomprimeer de rest in één keer.
    const raw = zstdDecompressSync(readAt(pos, fileSize - pos));
    pos = fileSize;
    const text = carry + raw.toString('utf8');
    const lines = text.split('\n');
    carry = lines.pop();
    for (const line of lines) handleLine(line);
  }
}
if (carry.trim()) handleLine(carry);
closeSync(fd);

// Per level: sorteer op moeilijkheid en kies een mooi oplopend rijtje.
const levels = LEVEL_DEFS.map((def, i) => {
  const all = buckets[i].sort((a, b) => a.rating - b.rating);
  const picked = [];
  if (all.length <= PER_LEVEL) picked.push(...all);
  else {
    const step = (all.length - 1) / (PER_LEVEL - 1);
    for (let k = 0; k < PER_LEVEL; k++) picked.push(all[Math.round(k * step)]);
  }
  console.log(`${def.title}: ${all.length} kandidaten -> ${picked.length} gekozen` +
    (picked.length ? ` (rating ${picked[0].rating} t/m ${picked[picked.length - 1].rating})` : ''));
  return { id: def.id, title: def.title, emoji: def.emoji, intro: def.intro, puzzles: picked };
});

const out = `// Automatisch gemaakt door tools/extract-puzzles.mjs
// Bron: Lichess puzzeldatabase (https://database.lichess.org, CC0 / publiek domein)
export const LEVELS = ${JSON.stringify(levels, null, 1)};
`;
writeFileSync(new URL('../js/puzzles.js', import.meta.url), out);
console.log(`Klaar! ${scanned} regels bekeken, js/puzzles.js geschreven.`);

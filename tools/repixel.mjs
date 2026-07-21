// Route A: bouwt een sprite pixel-voor-pixel opnieuw op, met de oude
// (geknipte) sprite als onderlegger.
//  1. Legt een echt pixelraster over de sprite (rastergrootte instelbaar)
//  2. Kiest per rastercel de gemiddelde kleur van de bedekkende pixels
//  3. Brengt alle kleuren terug naar een klein vast palet (median cut)
//  4. Ruimt losse zwevende pixels op
// Uitvoer: <naam>.px.png (echte resolutie), <naam>.px8.png (8x preview)
//          en <naam>.pxmap.txt (bewerkbare pixelkaart, 1 teken = 1 pixel)
//
// Gebruik:  node tools/repixel.mjs <sprite.png> [rastergrootte=3] [paletgrootte=16]
import { Jimp } from 'jimp';
import { writeFileSync } from 'node:fs';

const [, , srcPath, gridArg, palArg] = process.argv;
if (!srcPath) {
  console.error('Gebruik: node tools/repixel.mjs <sprite.png> [raster=3] [palet=16]');
  process.exit(1);
}
const GRID = Number(gridArg) || 3;
const PALETTE_SIZE = Number(palArg) || 16;
const COVERAGE = 0.45; // minimaal deel gevulde bronpixels om een cel te vullen

const SATURATE = 1.18;  // kleuren van de onderlegger zijn wat flets gemixt
const img = await Jimp.read(srcPath);
const gw = Math.ceil(img.width / GRID);
const gh = Math.ceil(img.height / GRID);

function saturate({ r, g, b }) {
  const avg = (r + g + b) / 3;
  const f = (v) => Math.max(0, Math.min(255, Math.round(avg + (v - avg) * SATURATE)));
  return { r: f(r), g: f(g), b: f(b) };
}

// --- Stap 1+2: rastercellen vullen met de gemiddelde kleur ---
const cells = []; // {x, y, r, g, b} alleen voor gevulde cellen
for (let cy = 0; cy < gh; cy++) {
  for (let cx = 0; cx < gw; cx++) {
    let r = 0, g = 0, b = 0, n = 0, total = 0;
    for (let dy = 0; dy < GRID; dy++) {
      for (let dx = 0; dx < GRID; dx++) {
        const x = cx * GRID + dx, y = cy * GRID + dy;
        if (x >= img.width || y >= img.height) continue;
        total++;
        const idx = (img.width * y + x) * 4;
        const d = img.bitmap.data;
        if (d[idx + 3] > 128) { r += d[idx]; g += d[idx + 1]; b += d[idx + 2]; n++; }
      }
    }
    if (total > 0 && n / total >= COVERAGE) {
      const col = saturate({ r: Math.round(r / n), g: Math.round(g / n), b: Math.round(b / n) });
      cells.push({ x: cx, y: cy, ...col });
    }
  }
}

// --- Stap 3: palet maken met median cut en elke cel eraan koppelen ---
function medianCut(colors, k) {
  let boxes = [colors];
  while (boxes.length < k) {
    // splits de box met de grootste kleurspreiding
    let bi = -1, bRange = -1, bCh = 'r';
    boxes.forEach((box, i) => {
      if (box.length < 2) return;
      for (const ch of ['r', 'g', 'b']) {
        const vals = box.map((c) => c[ch]);
        const range = Math.max(...vals) - Math.min(...vals);
        if (range > bRange) { bRange = range; bi = i; bCh = ch; }
      }
    });
    if (bi < 0) break;
    const box = boxes[bi].slice().sort((a, b2) => a[bCh] - b2[bCh]);
    const mid = box.length >> 1;
    boxes.splice(bi, 1, box.slice(0, mid), box.slice(mid));
  }
  return boxes.map((box) => ({
    r: Math.round(box.reduce((s, c) => s + c.r, 0) / box.length),
    g: Math.round(box.reduce((s, c) => s + c.g, 0) / box.length),
    b: Math.round(box.reduce((s, c) => s + c.b, 0) / box.length),
  }));
}
const palette = medianCut(cells, PALETTE_SIZE);
const nearest = (c) => {
  let best = 0, bd = Infinity;
  palette.forEach((p, i) => {
    const d = (c.r - p.r) ** 2 + (c.g - p.g) ** 2 + (c.b - p.b) ** 2;
    if (d < bd) { bd = d; best = i; }
  });
  return best;
};

// pixelraster: -1 = leeg, anders paletindex
const gridMap = Array.from({ length: gh }, () => Array(gw).fill(-1));
for (const c of cells) gridMap[c.y][c.x] = nearest(c);

// --- Stap 4: opschonen ---
const lum = (i) => palette[i].r * 0.3 + palette[i].g * 0.6 + palette[i].b * 0.1;

// 4a. losse/bijna-losse pixels aan de rand opruimen (2 rondes)
for (let pass = 0; pass < 2; pass++) {
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      if (gridMap[y][x] < 0) continue;
      let buren = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < gw && ny < gh && gridMap[ny][nx] >= 0) buren++;
      }
      if (buren <= 1) gridMap[y][x] = -1;
    }
  }
}

// 4b. spikkels wegfilteren: pixel die afwijkt terwijl zijn buren het eens
// zijn, neemt de meerderheidskleur over. Donkere pixels (ogen, mond,
// omlijning) blijven met rust.
for (let y = 0; y < gh; y++) {
  for (let x = 0; x < gw; x++) {
    const me = gridMap[y][x];
    if (me < 0 || lum(me) < 105) continue;
    const counts = new Map();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue;
      const n = gridMap[ny][nx];
      if (n >= 0) counts.set(n, (counts.get(n) || 0) + 1);
    }
    for (const [color, cnt] of counts) {
      if (color !== me && cnt >= 5 && lum(color) >= 105) { gridMap[y][x] = color; break; }
    }
  }
}

// 4c. strakke donkere omlijning: elke gevulde pixel die aan "leeg" grenst
// krijgt de donkerste paletkleur. Dat geeft de klassieke pixel-art look.
let outlineColor = 0;
palette.forEach((p, i) => { if (lum(i) < lum(outlineColor)) outlineColor = i; });
const isEdge = (x, y) =>
  [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
    const nx = x + dx, ny = y + dy;
    return nx < 0 || ny < 0 || nx >= gw || ny >= gh || gridMap[ny][nx] < 0;
  });
const edges = [];
for (let y = 0; y < gh; y++) {
  for (let x = 0; x < gw; x++) {
    if (gridMap[y][x] >= 0 && isEdge(x, y)) edges.push([x, y]);
  }
}
for (const [x, y] of edges) gridMap[y][x] = outlineColor;

// --- Uitvoer ---
const base = srcPath.replace(/\.png$/i, '');
const out = new Jimp({ width: gw, height: gh, color: 0x00000000 });
for (let y = 0; y < gh; y++) {
  for (let x = 0; x < gw; x++) {
    const pi = gridMap[y][x];
    if (pi < 0) continue;
    const p = palette[pi];
    out.setPixelColor(((p.r << 24) | (p.g << 16) | (p.b << 8) | 0xff) >>> 0, x, y);
  }
}
await out.write(`${base}.px.png`);

const big = out.clone().resize({ w: gw * 8, h: gh * 8, mode: 'nearestNeighbor' });
await big.write(`${base}.px8.png`);

// Bewerkbare pixelkaart: '.' = leeg, letters = paletindex
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWX';
const mapText = [
  '# Pixelkaart — 1 teken = 1 pixel. Bewerk en zet om met tools/pxmap2png.mjs',
  '# Palet:',
  ...palette.map((p, i) => `#  ${CHARS[i]} = rgb(${p.r},${p.g},${p.b})`),
  '',
  ...gridMap.map((row) => row.map((pi) => (pi < 0 ? '.' : CHARS[pi])).join('')),
].join('\n');
writeFileSync(`${base}.pxmap.txt`, mapText);

console.log(`${srcPath}: ${img.width}x${img.height} -> ${gw}x${gh}, palet ${palette.length} kleuren`);
console.log(`Geschreven: ${base}.px.png, ${base}.px8.png, ${base}.pxmap.txt`);

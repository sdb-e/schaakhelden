// Knipt losse frames uit de nieuwe sheets (sheet-eleanor.png / sheet-ward.png).
// Deze sheets hebben strakke pixelranden en een egale magenta achtergrond,
// dus alleen chroma-key + bijsnijden — geen agressieve randopruiming.
// Gebruik:  node tools/slice-sprites2.mjs
import { Jimp } from 'jimp';
import { fileURLToPath } from 'node:url';

const ASSETS = fileURLToPath(new URL('../assets/', import.meta.url));
const OUT = ASSETS + 'sprites\\';

// [sheet, naam, x, y, w, h]
const CROPS = [
  ['sheet-eleanor.png', 'eleanor-idle',      8,   200, 90,  95],
  ['sheet-eleanor.png', 'eleanor-wave',      10,  696, 92,  96],
  ['sheet-eleanor.png', 'eleanor-point',     118, 795, 88,  95],
  ['sheet-eleanor.png', 'eleanor-cheer',     820, 696, 100, 96],
  ['sheet-eleanor.png', 'eleanor-magic',     614, 696, 96,  96],
  ['sheet-eleanor.png', 'eleanor-sad',       1002, 800, 74, 90],
  ['sheet-eleanor.png', 'eleanor-shock',     1082, 696, 90, 96],
  ['sheet-ward.png',    'ward-idle',         222, 243, 76, 114],
  ['sheet-ward.png',    'ward-wave',         6,   948, 84,  98],
  ['sheet-ward.png',    'ward-point',        96,  948, 86,  98],
  ['sheet-ward.png',    'ward-cheer',        92,  542, 88, 122],
  ['sheet-ward.png',    'ward-happy',        548, 1080, 82, 112],
  ['sheet-ward.png',    'ward-sad',          630, 1080, 80, 112],
  ['sheet-ward.png',    'ward-surprised',    710, 1080, 80, 112],
];

const TOL = 60;
const near = (r, g, b, bg) =>
  Math.sqrt((r - bg.r) ** 2 + (g - bg.g) ** 2 + (b - bg.b) ** 2) < TOL;

const sheets = new Map();
for (const [file] of CROPS) {
  if (!sheets.has(file)) sheets.set(file, await Jimp.read(ASSETS + file));
}

for (const [file, name, x, y, w, h] of CROPS) {
  const sheet = sheets.get(file);
  const img = sheet.clone().crop({ x, y, w, h });

  // Magenta-achtige achtergrondkleuren van de rand proeven.
  const bgs = [];
  const W = img.width - 1, H = img.height - 1;
  for (let i = 0; i <= 10; i++) {
    for (const [px, py] of [
      [Math.round((W * i) / 10), 0], [Math.round((W * i) / 10), H],
      [0, Math.round((H * i) / 10)], [W, Math.round((H * i) / 10)],
    ]) {
      const col = img.getPixelColor(px, py);
      const s = { r: (col >>> 24) & 255, g: (col >>> 16) & 255, b: (col >>> 8) & 255 };
      if (!(s.r > s.g + 40 && s.b > s.g + 40)) continue; // alleen magenta
      if (!bgs.some((bg) => near(s.r, s.g, s.b, bg))) bgs.push(s);
    }
  }

  img.scan(0, 0, img.width, img.height, (px, py, idx) => {
    const d = img.bitmap.data;
    if (bgs.some((bg) => near(d[idx], d[idx + 1], d[idx + 2], bg))) d[idx + 3] = 0;
  });

  // Eén zachte pas: magenta-achtige pixels die aan doorzichtig grenzen.
  const kill = [];
  img.scan(0, 0, img.width, img.height, (px, py, idx) => {
    const d = img.bitmap.data;
    if (d[idx + 3] === 0) return;
    const r = d[idx], g = d[idx + 1], b = d[idx + 2];
    if (!(r > g + 40 && b > g + 40)) return;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = px + dx, ny = py + dy;
      if (nx < 0 || ny < 0 || nx >= img.width || ny >= img.height ||
          img.bitmap.data[(img.width * ny + nx) * 4 + 3] === 0) { kill.push(idx); return; }
    }
  });
  for (const idx of kill) img.bitmap.data[idx + 3] = 0;

  // Bijsnijden tot zichtbare pixels.
  let minX = img.width, minY = img.height, maxX = 0, maxY = 0;
  img.scan(0, 0, img.width, img.height, (px, py, idx) => {
    if (img.bitmap.data[idx + 3] > 0) {
      if (px < minX) minX = px; if (px > maxX) maxX = px;
      if (py < minY) minY = py; if (py > maxY) maxY = py;
    }
  });
  if (maxX > minX && maxY > minY) {
    img.crop({ x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 });
  }
  await img.write(OUT + name + '.png');
  console.log(`${name}: ${img.width}x${img.height}`);
}
console.log('Klaar!');

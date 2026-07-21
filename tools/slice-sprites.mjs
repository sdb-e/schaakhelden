// Knipt losse sprites uit assets/spritesheet.png en maakt de roze
// achtergrond transparant. Uitvoer: assets/sprites/<naam>.png
// Gebruik:  node tools/slice-sprites.mjs
import { Jimp } from 'jimp';
import { fileURLToPath } from 'node:url';

const SHEET = fileURLToPath(new URL('../assets/spritesheet.png', import.meta.url));
const OUT_DIR = fileURLToPath(new URL('../assets/sprites/', import.meta.url)) + '\\';

// Naam + uitsnede (x, y, breedte, hoogte) in pixels van de sheet (896x1195).
// Uitsnedes vallen BINNEN een cel, zodat de randpixels achtergrond zijn.
// gentle: true = alleen zachte opschoning; de agressieve randpassen maakten
// de kleine figuurtjes (haar/randen) kapot op grote schermen.
const CROPS = [
  { name: 'idle-pair',         x: 8,   y: 336,  w: 96,  h: 74,  gentle: true },
  { name: 'chess',             x: 40,  y: 784,  w: 196, h: 108 },
  { name: 'jump-up',           x: 8,   y: 624,  w: 96,  h: 104, gentle: true },
  { name: 'jump-peak',         x: 114, y: 624,  w: 78,  h: 104, gentle: true },
  { name: 'pointing',          x: 245, y: 937,  w: 96,  h: 104, gentle: true },
  { name: 'talking',           x: 500, y: 937,  w: 131, h: 104, gentle: true },
  { name: 'happy-ward',        x: 36,  y: 1093, w: 63,  h: 82 },
  { name: 'happy-eleanor',     x: 102, y: 1093, w: 74,  h: 84 },
  { name: 'sad-ward',          x: 265, y: 1093, w: 63,  h: 82 },
  { name: 'sad-eleanor',       x: 330, y: 1093, w: 74,  h: 84 },
  { name: 'surprised-ward',    x: 494, y: 1093, w: 63,  h: 82 },
  { name: 'surprised-eleanor', x: 558, y: 1093, w: 72,  h: 84 },
];

const sheet = await Jimp.read(SHEET);
console.log(`Sheet: ${sheet.width} x ${sheet.height}`);

const TOL = 48;
const near = (r, g, b, bg) =>
  Math.sqrt((r - bg.r) ** 2 + (g - bg.g) ** 2 + (b - bg.b) ** 2) < TOL;

for (const c of CROPS) {
  const img = sheet.clone().crop({ x: c.x, y: c.y, w: c.w, h: c.h });

  // Achtergrondkleuren per crop: proef langs de rand en cluster ze.
  const pts = [];
  const W = img.width - 1, H = img.height - 1;
  for (let i = 0; i <= 8; i++) {
    pts.push([Math.round((W * i) / 8), 0], [Math.round((W * i) / 8), H]);
    pts.push([0, Math.round((H * i) / 8)], [W, Math.round((H * i) / 8)]);
  }
  const bgs = [];
  for (const [x, y] of pts) {
    const col = img.getPixelColor(x, y);
    const s = { r: (col >>> 24) & 255, g: (col >>> 16) & 255, b: (col >>> 8) & 255 };
    // Alleen roze/magenta-achtige kleuren zijn achtergrond; witte celkaders
    // en stukjes sprite op de rand mogen NIET als achtergrond meetellen.
    if (!(s.r > s.g + 30 && s.b > s.g + 30)) continue;
    if (!bgs.some((bg) => near(s.r, s.g, s.b, bg))) bgs.push(s);
  }

  img.scan(0, 0, img.width, img.height, (x, y, idx) => {
    const d = img.bitmap.data;
    if (bgs.some((bg) => near(d[idx], d[idx + 1], d[idx + 2], bg))) d[idx + 3] = 0;
  });

  // Roze randjes (anti-aliasing) weghalen: roze-achtige pixels die aan
  // doorzichtig grenzen worden ook doorzichtig. Een paar rondes.
  const maxPasses = c.gentle ? 1 : 3;
  for (let pass = 0; pass < maxPasses; pass++) {
    const kill = [];
    img.scan(0, 0, img.width, img.height, (x, y, idx) => {
      const d = img.bitmap.data;
      if (d[idx + 3] === 0) return;
      const r = d[idx], g = d[idx + 1], b = d[idx + 2];
      // Donker magenta-achtig randje: rood en blauw sterker dan groen, en
      // niet te licht (lichte huid/jurk blijft zo buiten schot).
      // Bij "gentle" alleen de duidelijk roze randpixels weghalen.
      const magentaish = !c.gentle && r + g + b < 450 && r > g + 25 && b > g + 25;
      const pinkish = r > 140 && b > 110 && g < r * 0.8 && b > g;
      if (!magentaish && !pinkish) return;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= img.width || ny >= img.height) { kill.push(idx); return; }
        if (img.bitmap.data[(img.width * ny + nx) * 4 + 3] === 0) { kill.push(idx); return; }
      }
    });
    for (const idx of kill) img.bitmap.data[idx + 3] = 0;
    if (kill.length === 0) break;
  }
  // Bijsnijden tot de zichtbare pixels (met klein randje).
  let minX = img.width, minY = img.height, maxX = 0, maxY = 0;
  img.scan(0, 0, img.width, img.height, (x, y, idx) => {
    if (img.bitmap.data[idx + 3] > 0) {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  });
  if (maxX > minX && maxY > minY) {
    img.crop({ x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 });
  }
  await img.write(`${OUT_DIR}${c.name}.png`);
  console.log(`${c.name}: ${img.width}x${img.height}`);
}
console.log('Klaar!');

// Erzeugt die PNG-App-Icons (iPhone-Homescreen, Android) aus derselben Geometrie wie icons/icon-maskable.svg.
// Ohne Abhängigkeiten: einfache Rasterung mit 4×4-Supersampling und eigenem PNG-Encoder.
// Aufruf: node tools/make-icons.mjs
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';

const BG = [0x2c, 0x62, 0x67];
const LIGHT = [0xf3, 0xf4, 0xf5];
const ROSE = [0xd9, 0x70, 0x7d];
const WAVE = [0x9c, 0xcf, 0xc4];

// Farbe an einem Punkt im 512er-Koordinatensystem (Reihenfolge wie im SVG)
function colorAt(x, y) {
  let c = BG;
  // gestrichelter Ring: Mittelpunkt (256, 242), r = 96, Breite 24, Strich 47 / Lücke 25
  const dx = x - 256, dy = y - 242;
  const d = Math.hypot(dx, dy);
  if (Math.abs(d - 96) <= 12) {
    let a = Math.atan2(dy, dx);
    if (a < 0) a += 2 * Math.PI;
    if ((a * 96) % 72 < 47) c = LIGHT;
  }
  // Punkt oben: Füllung r 29 (rosé), Kontur 10 px in Grundfarbe
  const dd = Math.hypot(x - 256, y - 146);
  if (dd < 34) c = dd < 24 ? ROSE : BG;
  // Welle: x 130 … 412, Amplitude 15,75, Breite 20, runde Enden
  const f = (t) => 368 - 15.75 * Math.sin((Math.PI * (t - 130)) / 94);
  if (x >= 130 && x <= 412) {
    const slope = (-15.75 * Math.PI / 94) * Math.cos((Math.PI * (x - 130)) / 94);
    if (Math.abs(y - f(x)) / Math.sqrt(1 + slope * slope) <= 10) c = WAVE;
  }
  if (Math.hypot(x - 130, y - 368) <= 10 || Math.hypot(x - 412, y - 368) <= 10) c = WAVE;
  return c;
}

function render(size) {
  const S = 4;
  const px = Buffer.alloc(size * size * 4);
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      let r = 0, g = 0, b = 0;
      for (let sy = 0; sy < S; sy++) {
        for (let sx = 0; sx < S; sx++) {
          const c = colorAt(((i + (sx + 0.5) / S) / size) * 512, ((j + (sy + 0.5) / S) / size) * 512);
          r += c[0]; g += c[1]; b += c[2];
        }
      }
      const o = (j * size + i) * 4;
      px[o] = Math.round(r / (S * S)); px[o + 1] = Math.round(g / (S * S)); px[o + 2] = Math.round(b / (S * S)); px[o + 3] = 255;
    }
  }
  return encodePng(size, size, px);
}

const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function crc32(buf) { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function encodePng(w, h, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

for (const [name, size] of [['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]]) {
  const png = render(size);
  writeFileSync(new URL(`../icons/${name}`, import.meta.url), png);
  console.log(name, size, png.length, 'Bytes');
}

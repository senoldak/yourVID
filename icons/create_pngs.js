const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function generatePNG(width, height, colorFn) {
  const signature = Buffer.from([137, 80, 78, 72, 13, 10, 26, 10]);

  function makeChunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, 'ascii');
    const crcBuf = Buffer.alloc(4);
    const crc = crc32(Buffer.concat([typeBuf, data]));
    crcBuf.writeUInt32BE(crc >>> 0, 0);
    return Buffer.concat([len, typeBuf, data, crcBuf]);
  }

  function crc32(buf) {
    let crc = 0 ^ (-1);
    for (let i = 0; i < buf.length; i++) {
      crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xFF];
    }
    return (crc ^ (-1)) >>> 0;
  }

  const table = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      if (c & 1) c = 0xedb88320 ^ (c >>> 1);
      else c = c >>> 1;
    }
    table[n] = c;
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const ihdrChunk = makeChunk('IHDR', ihdr);

  const rowSize = 1 + width * 4;
  const rawData = Buffer.alloc(rowSize * height);
  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowSize;
    rawData[rowOffset] = 0;
    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 4;
      const [r, g, b, a] = colorFn(x, y, width, height);
      rawData[pxOffset] = r;
      rawData[pxOffset + 1] = g;
      rawData[pxOffset + 2] = b;
      rawData[pxOffset + 3] = a;
    }
  }

  const compressed = zlib.deflateSync(rawData);
  const idatChunk = makeChunk('IDAT', compressed);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

// Pixel generator for yourVID stylish neon logo:
// Dark rounded squircle background with a glowing gradient Play 'V' + Neon Cyan accent dot
function getYourVidPixel(x, y, w, h) {
  // Normalize [0, 1]
  const nx = x / w;
  const ny = y / h;

  // Squircle distance
  const dx = Math.abs(nx - 0.5) * 2;
  const dy = Math.abs(ny - 0.5) * 2;
  const dist = Math.pow(dx, 4) + Math.pow(dy, 4);

  if (dist > 1.0) {
    return [0, 0, 0, 0]; // Transparent outside
  }

  // Play Triangle / 'V' emblem
  const p1x = 0.35, p1y = 0.25;
  const p2x = 0.72, p2y = 0.50;
  const p3x = 0.35, p3y = 0.75;

  // Barycentric or distance check for triangle
  function sign(px, py, ax, ay, bx, by) {
    return (px - bx) * (ay - by) - (ax - bx) * (py - by);
  }
  const d1 = sign(nx, ny, p1x, p1y, p2x, p2y);
  const d2 = sign(nx, ny, p2x, p2y, p3x, p3y);
  const d3 = sign(nx, ny, p3x, p3y, p1x, p1y);
  const hasNeg = (d1 < 0) || (d2 < 0) || (d3 < 0);
  const hasPos = (d1 > 0) || (d2 > 0) || (d3 > 0);
  const inPlayTriangle = !(hasNeg && hasPos);

  // Cyan glowing dot at top right
  const dotDist = Math.sqrt((nx - 0.78) ** 2 + (ny - 0.26) ** 2);
  if (dotDist < 0.10) {
    return [0, 240, 255, 255]; // Neon Cyan
  }

  if (inPlayTriangle) {
    // Sharp crisp white inside play triangle
    return [255, 255, 255, 255];
  }

  // Background: Deep Cyber Dark with Vivid Crimson/Violet Glow
  const grad = ny;
  const r = Math.floor(255 * (1 - grad * 0.4));
  const g = Math.floor(10 + grad * 15);
  const b = Math.floor(80 + grad * 150);

  // Border highlight
  if (dist > 0.85) {
    return [Math.min(255, r + 40), Math.min(255, g + 40), Math.min(255, b + 60), 255];
  }

  return [r, g, b, 255];
}

const iconsDir = path.join(__dirname);
[16, 48, 128].forEach(size => {
  const pngBuf = generatePNG(size, size, getYourVidPixel);
  fs.writeFileSync(path.join(iconsDir, `icon${size}.png`), pngBuf);
});

console.log('yourVID Pro PNG icons generated successfully!');

// Extract all complete embedded images from recovered cache blobs.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const blobs = [
  'T:\\Code\\pizza\\recovered_exact_images\\0yhikwz6ekzb_1764666726416.png',   // 56MB variant
  'T:\\Code\\pizza\\recovered_exact_images\\20gbilf8p5c_1764704357845.webp',  // 73MB variant
];
const outDir = 'T:\\Code\\pizza\\_verify\\embedded';
if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

function pngEnd(data, start) {
  // returns end offset if a complete PNG exists at start, else -1
  if (data.length < start + 8) return -1;
  if (data.readUInt32BE(start) !== data.length - start - 4) {
    // not at buffer end; use chunk walking
  }
  let off = start + 8;
  while (off + 8 <= data.length) {
    const len = data.readUInt32BE(off);
    const type = data.toString('ascii', off + 4, off + 8);
    if (type === 'IEND') return off + 12;
    off += 12 + len;
    if (off > data.length) return -1;
  }
  return -1;
}

function jpegEnd(data, start) {
  let off = start + 2;
  while (off + 4 <= data.length) {
    if (data[off] !== 0xff) { off++; continue; }
    const marker = data[off + 1];
    if (marker === 0xd8 || marker === 0x01) { off += 2; continue; }
    if (marker === 0xd9) return off + 2;
    if (marker >= 0xd0 && marker <= 0xd7) { off += 2; continue; }
    if (off + 4 > data.length) return -1;
    const len = data.readUInt16BE(off + 2);
    off += 2 + len;
    if (off > data.length) return -1;
  }
  return -1;
}

function webpEnd(data, start) {
  if (data.length < start + 12) return -1;
  const len = data.readUInt32LE(start + 4);
  return start + 8 + len <= data.length ? start + 8 + len : -1;
}

const seen = new Map();
for (const blobPath of blobs) {
  const data = readFileSync(blobPath);
  const base = path.basename(blobPath).split('.')[0];
  let found = 0;
  for (let i = 0; i < data.length - 8; i++) {
    let end = -1, ext = null;
    if (data[i] === 0x89 && data[i+1] === 0x50 && data[i+2] === 0x4e && data[i+3] === 0x47) {
      end = pngEnd(data, i); ext = 'png';
    } else if (data[i] === 0xff && data[i+1] === 0xd8 && data[i+2] === 0xff) {
      end = jpegEnd(data, i); ext = 'jpg';
    } else if (data[i] === 0x52 && data[i+1] === 0x49 && data[i+2] === 0x46 && data[i+3] === 0x46 && data.subarray(i+8, i+12).toString() === 'WEBP') {
      end = webpEnd(data, i); ext = 'webp';
    }
    if (end > i + 32 && end - i < 30 * 1024 * 1024) {
      const chunk = data.subarray(i, end);
      const h = crypto.createHash('md5').update(chunk).digest('hex').slice(0, 12);
      if (!seen.has(h)) {
        seen.set(h, true);
        const fn = `${base}__${found}_${chunk.length}_${h}.${ext}`;
        writeFileSync(path.join(outDir, fn), chunk);
        found++;
      }
    }
  }
  console.log(base, 'saved new embedded images:', found);
}
console.log('total unique embedded images:', seen.size);

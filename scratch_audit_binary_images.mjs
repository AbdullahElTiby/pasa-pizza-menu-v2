import fs from 'fs';
import path from 'path';

const dir = 'T:\\Code\\pizza\\public';
const files = fs.readdirSync(dir).filter(f => /_\d+\.(png|jpg|jpeg|webp|heic|heif)$/i.test(f));

console.log(`Auditing ${files.length} image files in public/...`);

let valid = 0;
let corrupted = 0;

for (const file of files) {
  const fullPath = path.join(dir, file);
  const buf = fs.readFileSync(fullPath);
  
  const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47;
  const isJpg = buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF;
  const isWebp = buf.length > 12 && buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 && buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50;
  const isHeic = buf.length > 12 && buf.includes(Buffer.from('ftypheic')) || buf.includes(Buffer.from('ftypmif1'));

  const ext = path.extname(file).toLowerCase();
  
  let formatDetected = 'UNKNOWN';
  if (isPng) formatDetected = 'PNG';
  else if (isJpg) formatDetected = 'JPEG';
  else if (isWebp) formatDetected = 'WEBP';
  else if (isHeic) formatDetected = 'HEIC';

  let matchExt = (ext === '.png' && isPng) || (ext === '.jpg' && isJpg) || (ext === '.jpeg' && isJpg) || (ext === '.webp' && isWebp) || (ext === '.heic' && isHeic);

  if (formatDetected === 'UNKNOWN' || !matchExt) {
    console.log(`❌ MISMATCH / INVALID: ${file} (Ext: ${ext}, Detected: ${formatDetected}, Size: ${buf.length})`);
    corrupted++;
  } else {
    // For PNG, check width/height
    if (isPng) {
      const w = buf.readUInt32BE(16);
      const h = buf.readUInt32BE(20);
      console.log(`✓ VALID PNG: ${file} (${w}x${h}, ${buf.length} bytes)`);
    } else if (isJpg) {
      console.log(`✓ VALID JPG: ${file} (${buf.length} bytes)`);
    } else if (isWebp) {
      console.log(`✓ VALID WEBP: ${file} (${buf.length} bytes)`);
    }
    valid++;
  }
}

console.log(`\nResult: ${valid} valid, ${corrupted} mismatched/corrupted`);

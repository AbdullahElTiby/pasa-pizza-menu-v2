import fs from 'fs';
import path from 'path';

const searchDirs = [
  't:\\Code\\pizza',
  'C:\\Users\\abdul\\.gemini\\antigravity\\brain',
  'C:\\Users\\abdul\\Downloads',
  'C:\\Users\\abdul\\AppData\\Local\\Temp',
];

function findImages(dir, fileList = [], depth = 0) {
  if (depth > 5) return fileList;
  try {
    const files = fs.readdirSync(dir);
    for (const file of files) {
      if (file === 'node_modules' || file === '.git') continue;
      const fullPath = path.join(dir, file);
      try {
        const stats = fs.statSync(fullPath);
        if (stats.isDirectory()) {
          findImages(fullPath, fileList, depth + 1);
        } else if (/\.(png|jpg|jpeg|webp)$/i.test(file)) {
          if (stats.size > 20000) { // Only images > 20KB
            fileList.push({ file, fullPath, size: stats.size, mtime: stats.mtime });
          }
        }
      } catch (e) {}
    }
  } catch (e) {}
  return fileList;
}

console.log('Searching all project, brain, and temporary directories for saved food images...');
let allImages = [];
for (const d of searchDirs) {
  if (fs.existsSync(d)) {
    const imgs = findImages(d);
    allImages = allImages.concat(imgs);
  }
}

console.log(`Found ${allImages.length} images > 20KB total.`);

// Inspect image dimensions for candidates
for (const img of allImages) {
  try {
    const buf = fs.readFileSync(img.fullPath);
    let dims = '';
    // PNG
    if (buf[0] === 0x89 && buf[1] === 0x50) {
      dims = `${buf.readUInt32BE(16)}x${buf.readUInt32BE(20)}`;
    }
    // JPEG
    else if (buf[0] === 0xFF && buf[1] === 0xD8) {
      // search for SOF0 (FF C0)
      let idx = buf.indexOf(Buffer.from([0xFF, 0xC0]));
      if (idx !== -1 && idx + 9 < buf.length) {
        dims = `${buf.readUInt16BE(idx + 7)}x${buf.readUInt16BE(idx + 5)}`;
      }
    }
    console.log(`${img.file} | ${dims} | ${img.size} bytes | ${img.fullPath}`);
  } catch (e) {}
}

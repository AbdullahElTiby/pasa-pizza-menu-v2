import fs from 'fs';
import path from 'path';

const cacheDirs = [
  'C:\\Users\\abdul\\AppData\\Local\\Microsoft\\Edge\\User Data\\Default\\Cache\\Cache_Data',
  'C:\\Users\\abdul\\AppData\\Local\\BraveSoftware\\Brave-Browser\\User Data\\Default\\Cache\\Cache_Data',
  'C:\\Users\\abdul\\AppData\\Local\\Google\\Chrome\\User Data\\Default\\Cache\\Cache_Data'
];

const outDir = 't:\\Code\\pizza\\recovered_images';
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

let count = 0;

for (const dir of cacheDirs) {
  if (!fs.existsSync(dir)) continue;
  console.log(`Scanning cache dir: ${dir}`);
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (file.startsWith('data_') || file.endsWith('.tmp')) continue;
    const fullPath = path.join(dir, file);
    try {
      const stat = fs.statSync(fullPath);
      if (stat.size < 5000 || stat.size > 10000000) continue; // Only image size range (5KB to 10MB)

      const fd = fs.openSync(fullPath, 'r');
      const buf = Buffer.alloc(16);
      fs.readSync(fd, buf, 0, 16, 0);
      fs.closeSync(fd);

      let ext = null;
      if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47) {
        ext = 'png';
      } else if (buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF) {
        ext = 'jpg';
      } else if (buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 && buf[8] === 0x57 && buf[9] === 0x45) {
        ext = 'webp';
      }

      if (ext) {
        count++;
        const targetPath = path.join(outDir, `recovered_${count}.${ext}`);
        fs.copyFileSync(fullPath, targetPath);
      }
    } catch (e) {
      // ignore unreadable
    }
  }
}

console.log(`Recovered ${count} candidate cached images to ${outDir}`);

import fs from 'fs';
import path from 'path';
import os from 'os';

const localAppData = process.env.LOCALAPPDATA || 'C:\\Users\\abdul\\AppData\\Local';
const cacheDirs = [
  path.join(localAppData, 'BraveSoftware', 'Brave-Browser', 'User Data', 'Default', 'Cache', 'Cache_Data'),
  path.join(localAppData, 'Google', 'Chrome', 'User Data', 'Default', 'Cache', 'Cache_Data'),
  path.join(localAppData, 'Microsoft', 'Edge', 'User Data', 'Default', 'Cache', 'Cache_Data'),
];

console.log('Scanning browser cache directories for real image streams...');

for (const dir of cacheDirs) {
  if (!fs.existsSync(dir)) continue;
  console.log(`Checking: ${dir}`);
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (!file.startsWith('f_')) continue;
    const fullPath = path.join(dir, file);
    try {
      const stats = fs.statSync(fullPath);
      if (stats.size < 5000 || stats.size > 20000000) continue; // Images between 5KB and 20MB
      
      const buf = fs.readFileSync(fullPath);
      
      // Look for JPEG magic bytes (FF D8 FF)
      let jpgIdx = buf.indexOf(Buffer.from([0xFF, 0xD8, 0xFF]));
      if (jpgIdx !== -1) {
        // Find JPEG EOF (FF D9)
        let endIdx = buf.lastIndexOf(Buffer.from([0xFF, 0xD9]));
        if (endIdx > jpgIdx + 5000) {
          const imgBuf = buf.subarray(jpgIdx, endIdx + 2);
          // Check if this looks like a dish photo (not tiny icon)
          if (imgBuf.length > 20000) {
            console.log(`Found candidate JPEG in ${file}: offset ${jpgIdx}, size ${imgBuf.length}`);
          }
        }
      }

      // Look for PNG magic bytes (89 50 4E 47 0D 0A 1A 0A)
      let pngIdx = buf.indexOf(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]));
      if (pngIdx !== -1) {
        const iend = buf.indexOf(Buffer.from([0x49, 0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82]), pngIdx);
        if (iend !== -1 && iend > pngIdx + 5000) {
          const imgBuf = buf.subarray(pngIdx, iend + 8);
          if (imgBuf.length > 20000) {
            const width = imgBuf.readUInt32BE(16);
            const height = imgBuf.readUInt32BE(20);
            if (width > 200 && height > 200 && height < 3000) {
              console.log(`Found candidate PNG in ${file}: ${width}x${height}, size ${imgBuf.length}`);
            }
          }
        }
      }

      // Look for WebP magic bytes (RIFF .... WEBP)
      let riffIdx = buf.indexOf(Buffer.from('RIFF'));
      if (riffIdx !== -1 && buf.indexOf(Buffer.from('WEBP'), riffIdx) === riffIdx + 8) {
        const size = buf.readUInt32LE(riffIdx + 4) + 8;
        if (size > 10000 && riffIdx + size <= buf.length) {
          console.log(`Found candidate WebP in ${file}: size ${size}`);
        }
      }
    } catch (e) {}
  }
}

import fs from 'fs';
import path from 'path';

const localAppData = process.env.LOCALAPPDATA || 'C:\\Users\\abdul\\AppData\\Local';
const cacheDirs = [
  path.join(localAppData, 'BraveSoftware', 'Brave-Browser', 'User Data', 'Default', 'Cache', 'Cache_Data'),
  path.join(localAppData, 'Google', 'Chrome', 'User Data', 'Default', 'Cache', 'Cache_Data'),
  path.join(localAppData, 'Microsoft', 'Edge', 'User Data', 'Default', 'Cache', 'Cache_Data'),
];

console.log('Searching Chromium cache entries with matching URLs...');

let matches = [];

for (const dir of cacheDirs) {
  if (!fs.existsSync(dir)) continue;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (!file.startsWith('f_')) continue;
    const fullPath = path.join(dir, file);
    try {
      const buf = fs.readFileSync(fullPath);
      const str = buf.toString('latin1');
      
      // Look for Supabase storage or pizza image URLs
      if (str.includes('storage/v1/object/public') || str.includes('menu_images') || str.includes('menu-images') || str.includes('pasapizzeria')) {
        // Find the URL string
        const urlMatch = str.match(/https?:\/\/[^\s\x00\x01\x02\x03\x04\x05\x06\x07\x08\x0e\x0f"']+(?:png|jpg|jpeg|webp)/i);
        const url = urlMatch ? urlMatch[0] : 'URL found in metadata';
        console.log(`MATCH: ${file} in ${path.basename(path.dirname(path.dirname(dir)))} -> ${url} (file size: ${buf.length})`);
        matches.push({ file, fullPath, url, size: buf.length, buf });
      }
    } catch (e) {}
  }
}

console.log(`\nTotal matched cache files: ${matches.length}`);

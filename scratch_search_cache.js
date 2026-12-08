import fs from 'fs';
import path from 'path';

const searchDirs = [
  'C:\\Users\\abdul\\AppData\\Local\\Google\\Chrome\\User Data\\Default\\Cache\\Cache_Data',
  'C:\\Users\\abdul\\AppData\\Local\\Microsoft\\Edge\\User Data\\Default\\Cache\\Cache_Data',
  'C:\\Users\\abdul\\AppData\\Local\\BraveSoftware\\Brave-Browser\\User Data\\Default\\Cache\\Cache_Data',
  'C:\\Users\\abdul\\AppData\\Local\\Temp',
  'C:\\Users\\abdul\\Downloads',
  't:\\Code'
];

const filenamesToFind = [
  '7dnj775eqxo_1765441156755.png',
  'o3gufgba0vl_1764667717550.png',
  '0yhikwz6ekzb_1764666726416.png',
  'fex07cuxjy_1764665798950.png',
  'dn3pgcwdask_1764665261503.png',
  '86xxwokdiei_1764665919820.png',
  'j3ok47kkq2f_1764667672658.png',
  'q1txklvmnb_1764676849653.png'
];

console.log('Searching for cached images across user directories...');

for (const dir of searchDirs) {
  if (fs.existsSync(dir)) {
    try {
      const files = fs.readdirSync(dir);
      console.log(`Checking ${dir} (${files.length} files)...`);
      for (const f of files) {
        for (const target of filenamesToFind) {
          if (f.toLowerCase().includes(target.toLowerCase())) {
            console.log(`FOUND EXACT MATCH: ${path.join(dir, f)}`);
          }
        }
      }
    } catch (e) {
      console.error(`Error reading ${dir}:`, e.message);
    }
  }
}

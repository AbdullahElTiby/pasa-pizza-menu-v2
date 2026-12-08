import fs from 'fs';
import path from 'path';

const cacheDirs = [
  'C:\\Users\\abdul\\AppData\\Local\\Microsoft\\Edge\\User Data\\Default\\Cache\\Cache_Data',
  'C:\\Users\\abdul\\AppData\\Local\\BraveSoftware\\Brave-Browser\\User Data\\Default\\Cache\\Cache_Data',
  'C:\\Users\\abdul\\AppData\\Local\\Google\\Chrome\\User Data\\Default\\Cache\\Cache_Data'
];

console.log('Searching cache files for adlkrhskhpvbpgptdcmd or menu_images...');

const foundMatches = [];

for (const dir of cacheDirs) {
  if (!fs.existsSync(dir)) continue;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    try {
      const content = fs.readFileSync(fullPath);
      const str = content.toString('latin1');
      if (str.includes('adlkrhskhpvbpgptdcmd') || str.includes('menu_images')) {
        console.log(`FOUND IN CACHE FILE: ${file} (Dir: ${path.basename(path.dirname(dir))})`);
        
        // Extract all URL occurrences
        const matches = str.match(/https?:\/\/[^\s"'\0]+menu_images[^\s"'\0]+/g);
        if (matches) {
          console.log('  URLs in file:', matches);
          foundMatches.push({ file: fullPath, urls: matches });
        }
      }
    } catch (e) {
      // ignore
    }
  }
}

console.log(`\nTotal matched cache files: ${foundMatches.length}`);

import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

const sourceDir = 'T:\\Code\\pizza\\adlkrhskhpvbpgptdcmd\\menu_images';
const destDir = 'T:\\Code\\pizza\\public';

// 1. Copy all original images to public/
console.log('Copying all original images to public/...');
const files = fs.readdirSync(sourceDir);
let copied = 0;
for (const file of files) {
  const src = path.join(sourceDir, file);
  const dest = path.join(destDir, file);
  fs.copyFileSync(src, dest);
  copied++;
}
console.log(`Copied ${copied} files to public/`);

// 2. Read the initial data import SQL to get the exact original image mappings
const sqlPath = 'T:\\Code\\pizza\\supabase\\migrations\\20260725000005_real_data_import.sql';
const sqlContent = fs.readFileSync(sqlPath, 'utf8');

// Match: VALUES ('uuid', 'name', ..., 'https://adlkrhskhpvbpgptdcmd.supabase.co/storage/v1/object/public/menu_images/filename.ext', ...)
const itemImageMap = new Map();

// Match UUID and the image filename
const regex = /VALUES\s*\(\s*'([0-9a-f-]+)'[\s\S]*?https:\/\/adlkrhskhpvbpgptdcmd\.supabase\.co\/storage\/v1\/object\/public\/menu_images\/([^\s'"]+)/gi;
let match;
while ((match = regex.exec(sqlContent)) !== null) {
  const id = match[1];
  const filename = match[2];
  itemImageMap.set(id, filename);
}

console.log(`Extracted original image mappings for ${itemImageMap.size} items from real_data_import.sql`);

// 3. Generate SQL migration to update all items to the exact local static URL
let migrationSql = `-- Restore exact original restaurant images from local storage\n\n`;

for (const [id, filename] of itemImageMap.entries()) {
  const url = `https://pasapizzeria.com/${filename}`;
  migrationSql += `UPDATE menu_items SET image_url = '${url}' WHERE id = '${id}';\n`;
}

fs.writeFileSync('T:\\Code\\pizza\\supabase\\migrations\\20260819000007_restore_exact_original_images.sql', migrationSql);
console.log('Written migration: 20260819000007_restore_exact_original_images.sql');

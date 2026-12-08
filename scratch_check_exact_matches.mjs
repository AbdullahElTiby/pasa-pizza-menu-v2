import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://lendulfwwipyybcfrkrz.supabase.co',
  'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9'
);

const sourceDir = 'T:\\Code\\pizza\\adlkrhskhpvbpgptdcmd\\menu_images';
const availableFiles = fs.readdirSync(sourceDir);

async function inspectMatches() {
  const { data: items } = await supabase.from('menu_items').select('*');
  const sqlContent = fs.readFileSync('T:\\Code\\pizza\\supabase\\migrations\\20260725000005_real_data_import.sql', 'utf8');

  console.log(`Total database items: ${items.length}`);
  console.log(`Total original files in backup: ${availableFiles.length}`);

  let mappedCount = 0;
  let sql = `-- Exact restoration of original restaurant images\n\n`;

  for (const item of items) {
    // Find if item has an image in real_data_import.sql
    const itemRegex = new RegExp(`VALUES\\s*\\(\\s*'${item.id}'[\\s\\S]*?https:\\/\\/adlkrhskhpvbpgptdcmd\\.supabase\\.co\\/storage\\/v1\\/object\\/public\\/menu_images\\/([^\\s'"]+)`, 'i');
    const match = itemRegex.exec(sqlContent);

    if (match && match[1]) {
      const filename = match[1];
      if (availableFiles.includes(filename)) {
        console.log(`✓ EXACT MATCH: [${item.name_ar || item.name}] -> ${filename}`);
        sql += `UPDATE menu_items SET image_url = 'https://pasapizzeria.com/${filename}' WHERE id = '${item.id}';\n`;
        mappedCount++;
      } else {
        console.log(`⚠ File in SQL but not in folder: [${item.name}] -> ${filename}`);
      }
    }
  }

  console.log(`\nMatched ${mappedCount} items with exact original files!`);
  fs.writeFileSync('T:\\Code\\pizza\\supabase\\migrations\\20260819000007_restore_exact_original_images.sql', sql);
}

inspectMatches().catch(console.error);

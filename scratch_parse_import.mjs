// Parse real_data_import.sql: extract per-item image_url (column 7) and cross-ref backup.
import fs from 'fs';

const sql = fs.readFileSync('T:\\Code\\pizza\\supabase\\migrations\\20260725000005_real_data_import.sql', 'utf8');

// Split into menu_items INSERT statements
const inserts = sql.split(/INSERT INTO menu_items/i).slice(1);
console.log('menu_items INSERT statements:', inserts.length);

function splitTuple(s) {
  // s = content between VALUES ( and ) ON CONFLICT ...
  const parts = [];
  let cur = '';
  let inStr = false;
  let depth = 0; // parens
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inStr) {
      cur += c;
      if (c === "'") {
        if (s[i + 1] === "'") { cur += "'"; i++; }
        else inStr = false;
      }
      continue;
    }
    if (c === "'") { inStr = true; cur += c; continue; }
    if (c === '(') { depth++; cur += c; continue; }
    if (c === ')') { depth--; cur += c; continue; }
    if (c === ',' && depth === 0) { parts.push(cur); cur = ''; continue; }
    cur += c;
  }
  parts.push(cur);
  return parts;
}

const itemImages = new Map(); // id -> filename or null
for (const ins of inserts) {
  const m = ins.match(/VALUES\s*\(([\s\S]*?)\)\s*ON CONFLICT/i);
  if (!m) continue;
  const cols = splitTuple(m[1]);
  if (cols.length < 18) continue;
  const id = cols[0].trim().replace(/^'|'$/g, '');
  const imageUrl = cols[6].trim().replace(/^'|'$/g, '');
  const nameAr = (cols[8] || '').trim().replace(/^'|'$/g, '');
  if (imageUrl) {
    const fn = imageUrl.split('/').pop();
    itemImages.set(id, { fn, url: imageUrl, nameAr });
  } else {
    itemImages.set(id, { fn: null, url: null, nameAr });
  }
}
console.log('items parsed from import SQL:', itemImages.size);

const backupDir = 'T:\\Code\\pizza\\adlkrhskhpvbpgptdcmd\\menu_images';
const backup = new Set(fs.readdirSync(backupDir));
console.log('backup files:', backup.size);

const nullItems = [
  'b5bd8a05-f317-446e-bd34-d77192777535','481592a2-7069-45de-8e07-248ff63c9eea','995afc20-2a80-449a-9509-0d66c3b2e97c',
  '7c75378a-0d13-47eb-8af9-c3168fc4f686','3572aad6-aa13-41f4-a002-656c5dcb7a44','37742001-947d-410f-9177-a419949b11f3',
  'a9ec6465-6e45-4c45-85a7-b3ace4cf3af4','72bb4808-9764-4ccd-b8ee-553a70f90da5','e50bd480-77df-46a9-b610-2a372495439d',
  '1754fc87-3e1d-4c22-b00c-7d0f804bb919','804dc178-694a-4cc7-bc1f-f057c4c78714','33d1da14-1400-4804-8cc8-b88b816a7aa9',
  'ce85edc2-649c-4a2c-8d03-7791d46c43b5','fbdbd5e7-3f1c-4700-b748-56c1b9859c49',
];

console.log('\n=== 14 NULL items: what does the import SQL say? ===');
for (const id of nullItems) {
  const rec = itemImages.get(id);
  if (rec) {
    const inBackup = rec.fn ? backup.has(rec.fn) : false;
    console.log(`${id}  ${rec.nameAr || '?'}  ->  ${rec.fn || '(no image in import)'}  inBackup=${inBackup}`);
  } else {
    console.log(`${id}  (NOT FOUND in import SQL)`);
  }
}

console.log('\n=== Items with image in import SQL but file MISSING from backup ===');
let missing = 0;
for (const [id, rec] of itemImages.entries()) {
  if (rec.fn && !backup.has(rec.fn)) {
    console.log(`${id}  ${rec.nameAr}  ->  ${rec.fn}`);
    missing++;
  }
}
console.log('total missing from backup:', missing);

console.log('\n=== Backup files never referenced by import SQL ===');
const referenced = new Set([...itemImages.values()].map(r => r.fn).filter(Boolean));
const unused = [...backup].filter(f => !referenced.has(f));
console.log('unused:', unused.length);
for (const f of unused) console.log('  ', f);

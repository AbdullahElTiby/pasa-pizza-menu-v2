#!/usr/bin/env node
/**
 * sync-images.mjs
 * Downloads all menu images from Supabase Storage into public/menu-images/
 * so they are served from Surge instead of Supabase (saving egress quota).
 *
 * Run before build: node scripts/sync-images.mjs
 */

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'menu-images');

// Load env vars (same as the app uses)
const envPath = path.join(ROOT, '.env');
const envContent = fs.readFileSync(envPath, 'utf-8');
const env = {};
for (const line of envContent.split('\n')) {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) env[match[1].trim()] = match[2].trim();
}

const SUPABASE_URL = env.VITE_SUPABASE_URL;
const SUPABASE_KEY = env.VITE_SUPABASE_ANON_KEY;
const BUCKET = 'menu-images';

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function listAllFiles(folder) {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .list(folder, { limit: 1000 });
  if (error) {
    console.error(`Error listing ${folder}:`, error.message);
    return [];
  }
  // Filter out sub-folders (they have id === null)
  return (data || []).filter(f => f.id).map(f => `${folder}/${f.name}`);
}

async function downloadFile(remotePath, localPath) {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .download(remotePath);
  if (error) {
    console.error(`  ✗ Failed to download ${remotePath}:`, error.message);
    return false;
  }
  const buffer = Buffer.from(await data.arrayBuffer());
  fs.writeFileSync(localPath, buffer);
  return true;
}

async function main() {
  console.log('🔄 Syncing menu images from Supabase Storage...\n');

  // Discover all folders in the bucket
  const { data: rootItems } = await supabase.storage
    .from(BUCKET)
    .list('', { limit: 100 });

  const folders = (rootItems || [])
    .filter(f => !f.id) // folders have no id
    .map(f => f.name);

  console.log(`  Found folders: ${folders.join(', ') || '(none)'}`);

  // Collect all files from all folders
  let allFiles = [];
  for (const folder of folders) {
    const files = await listAllFiles(folder);
    allFiles.push(...files);
  }

  // Also check root-level files
  const rootFiles = (rootItems || []).filter(f => f.id).map(f => f.name);
  allFiles.push(...rootFiles);

  console.log(`  Total files to sync: ${allFiles.length}\n`);

  // Ensure output directory exists
  fs.mkdirSync(OUT_DIR, { recursive: true });

  let downloaded = 0;
  let skipped = 0;

  for (const remotePath of allFiles) {
    // Flatten into a single directory: menu/file.png -> file.png
    const filename = path.basename(remotePath);
    const localPath = path.join(OUT_DIR, filename);

    if (fs.existsSync(localPath)) {
      skipped++;
      continue;
    }

    process.stdout.write(`  ↓ ${filename}...`);
    const ok = await downloadFile(remotePath, localPath);
    if (ok) {
      downloaded++;
      console.log(' ✓');
    }
  }

  console.log(`\n✅ Done! Downloaded: ${downloaded}, Skipped (already exists): ${skipped}`);
  console.log(`   Images are in: public/menu-images/`);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});

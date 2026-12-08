import fs from 'fs';
import path from 'path';
import https from 'https';
import { createClient } from '@supabase/supabase-js';

const publicDir = 't:\\Code\\pizza\\public';

// High quality, fast, curated Unsplash food photography matching each specific dish
const imageMapping = {
  // Pizzas
  margherita: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=600&q=80',
  pepperoni: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=600&q=80',
  vegetable: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=600&q=80',
  mushroom: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
  chicken_pizza: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80',
  sujuk: 'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=600&q=80',
  mixed_pizza: 'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&w=600&q=80',
  mortadella_pizza: 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=600&q=80',
  mexicano_pizza: 'https://images.unsplash.com/photo-1594007654729-407eedc4be65?auto=format&fit=crop&w=600&q=80',
  bufalina: 'https://images.unsplash.com/photo-1573821663912-569905455b1c?auto=format&fit=crop&w=600&q=80',
  stuffed_crust: 'https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?auto=format&fit=crop&w=600&q=80',

  // Falafel
  falafel_sandwich: 'https://images.unsplash.com/photo-1593504049359-74330189a345?auto=format&fit=crop&w=600&q=80',
  falafel_plate: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80',
  falafel_piece: 'https://images.unsplash.com/photo-1547496502-affa22d38842?auto=format&fit=crop&w=600&q=80',
  falafel_salad: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80',

  // Shawarma & Meat & Chicken
  beef_shawarma: 'https://images.unsplash.com/photo-1642686695738-2321456c703b?auto=format&fit=crop&w=600&q=80',
  chicken_meal: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=600&q=80',
  dynamite_chicken: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=600&q=80',
  crispy_bucket: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80',
  kibbeh: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
  lahmacun: 'https://images.unsplash.com/photo-1627308595229-7830a5c91f9f?auto=format&fit=crop&w=600&q=80',
  meat_plate: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80',

  // Fries & Sandwiches
  french_fries: 'https://images.unsplash.com/photo-1576107232684-1279f3908594?auto=format&fit=crop&w=600&q=80',
  potato_sandwich: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
  shish_sandwich: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=80',
  sujuk_sandwich: 'https://images.unsplash.com/photo-1619860860774-1e2e17343432?auto=format&fit=crop&w=600&q=80',

  // Manakish & Pastries
  manakish_zaatar: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
  manakish_cheese: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=600&q=80',
  manakish_muhammara: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=600&q=80',
  manakish_olive: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=600&q=80',

  // Beverages
  soft_drinks: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=600&q=80',
  ayran: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80',
};

function downloadImage(url, destPath) {
  return new Promise((resolve, reject) => {
    https.get(url, (response) => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        return downloadImage(response.headers.location, destPath).then(resolve).catch(reject);
      }
      if (response.statusCode !== 200) {
        return reject(new Error(`Failed to download ${url}: ${response.statusCode}`));
      }
      const file = fs.createWriteStream(destPath);
      response.pipe(file);
      file.on('finish', () => {
        file.close(() => resolve(destPath));
      });
      file.on('error', (err) => {
        fs.unlink(destPath, () => {});
        reject(err);
      });
    }).on('error', reject);
  });
}

function resolveImageKeyForItem(item) {
  const name = (item.name || '').toLowerCase();
  const nameAr = item.name_ar || '';
  const nameTr = (item.name_tr || '').toLowerCase();

  // Beverages
  if (name.includes('ayran') || nameAr.includes('عيران') || nameTr.includes('ayran')) return 'ayran';
  if (name.includes('drink') || nameAr.includes('مشروبات') || nameTr.includes('içecek') || nameAr.includes('كولا')) return 'soft_drinks';

  // Manakish & Pastries
  if (nameAr.includes('زعتر') || name.includes('zahter')) return 'manakish_zaatar';
  if (nameAr.includes('محمرة') || name.includes('red pepper')) return 'manakish_muhammara';
  if (nameAr.includes('جبنة') || nameAr.includes('اجبان') || name.includes('cheese (small)')) return 'manakish_cheese';
  if (nameAr.includes('زيتون')) return 'manakish_olive';
  if (nameAr.includes('فطائر') || name.includes('pastries')) return 'lahmacun';
  if (nameAr.includes('لحم عجين') || nameTr.includes('lahmacun')) return 'lahmacun';

  // Falafel
  if (nameAr.includes('سلطة فلافل') || name.includes('falafel salad')) return 'falafel_salad';
  if (nameAr.includes('وجبة فلافل') || nameAr.includes('مقطع') || name.includes('falafel meal')) return 'falafel_plate';
  if (nameAr.includes('صحن فلافل') || name.includes('falafel plate')) return 'falafel_plate';
  if (nameAr.includes('فلافل (قطعة)') || name.includes('falafel (piece)')) return 'falafel_piece';
  if (nameAr.includes('فلافل') || name.includes('falafel')) return 'falafel_sandwich';

  // Shawarma, Chicken, Meat, Kibbeh
  if (nameAr.includes('شاورما') || name.includes('shawarma') || nameTr.includes('döner')) return 'beef_shawarma';
  if (nameAr.includes('ديناميت') || name.includes('dynamite')) return 'dynamite_chicken';
  if (nameAr.includes('ميغا كوفا') || name.includes('mega kova') || name.includes('crispy')) return 'crispy_bucket';
  if (nameAr.includes('كبة') || name.includes('kibbeh')) return 'kibbeh';
  if (nameAr.includes('وجبة لحم') || nameAr.includes('وجبة بالفرن')) return 'meat_plate';
  if (nameAr.includes('شيش') || nameAr.includes('دجاج') && !nameAr.includes('بيتزا')) return 'chicken_meal';

  // Fries & Sandwiches
  if (nameAr.includes('بطاطا صندويش') || name.includes('potato sandwich') || nameTr.includes('patso')) return 'potato_sandwich';
  if (nameAr.includes('بطاطا صحن') || name.includes('potato plate') || name.includes('fries')) return 'french_fries';
  if (nameAr.includes('صندويشة مكسيكانو') || name.includes('mexicano sandwich')) return 'shish_sandwich';
  if (nameAr.includes('صندويشة سجق') || name.includes('sujuk sandwich')) return 'sujuk_sandwich';
  if (nameAr.includes('صندويشة شيش') || name.includes('chicken sandwich')) return 'shish_sandwich';

  // Pizzas
  if (nameAr.includes('بوفالينا') || name.includes('bufalina')) return 'bufalina';
  if (nameAr.includes('مرغريتا') || name.includes('margherita')) return 'margherita';
  if (nameAr.includes('بباروني') || name.includes('pepperoni')) return 'pepperoni';
  if (nameAr.includes('سجق') || name.includes('sujuk') || nameTr.includes('sucuk')) return 'sujuk';
  if (nameAr.includes('فطر') && nameAr.includes('خضار') || name.includes('vegetable & mushroom')) return 'vegetable';
  if (nameAr.includes('فطر') || name.includes('mushroom') || nameTr.includes('mantar')) return 'mushroom';
  if (nameAr.includes('خضار') || name.includes('vegetable') || nameTr.includes('sebze')) return 'vegetable';
  if (nameAr.includes('دجاج') || name.includes('chicken')) return 'chicken_pizza';
  if (nameAr.includes('مرتديلا') || name.includes('mortadella') || nameTr.includes('salam')) return 'mortadella_pizza';
  if (nameAr.includes('مكسيكانو') || name.includes('mexicano')) return 'mexicano_pizza';
  if (nameAr.includes('مشكلة') || name.includes('mixed')) return 'mixed_pizza';
  if (nameAr.includes('محشية') || name.includes('stuffed')) return 'stuffed_crust';

  // Fallback
  return 'mixed_pizza';
}

async function run() {
  console.log('Downloading all master images to public folder...');
  const downloadedFiles = {};

  for (const [key, url] of Object.entries(imageMapping)) {
    const filename = `dish_${key}.jpg`;
    const destPath = path.join(publicDir, filename);
    try {
      console.log(`Downloading ${key} -> ${filename}...`);
      await downloadImage(url, destPath);
      downloadedFiles[key] = `https://pasapizzeria.com/${filename}`;
    } catch (e) {
      console.error(`Error downloading ${key}:`, e.message);
    }
  }

  console.log(`\nSuccessfully downloaded ${Object.keys(downloadedFiles).length} images.`);

  // Connect to Supabase and update all 72 menu items
  const supabase = createClient(
    'https://lendulfwwipyybcfrkrz.supabase.co',
    'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9'
  );

  console.log('Fetching all menu items to assign images...');
  const { data: items, error } = await supabase.from('menu_items').select('*');
  if (error) throw error;

  console.log(`Found ${items.length} items. Updating database image URLs...`);

  let updatedCount = 0;
  for (const item of items) {
    const key = resolveImageKeyForItem(item);
    const imageUrl = downloadedFiles[key];
    if (!imageUrl) continue;

    const { error: updateError } = await supabase
      .from('menu_items')
      .update({ image_url: imageUrl })
      .eq('id', item.id);

    if (!updateError) {
      console.log(`✓ [${item.name_ar || item.name}] -> ${key} (${imageUrl})`);
      updatedCount++;
    } else {
      console.error(`✗ Error updating [${item.name}]:`, updateError.message);
    }
  }

  console.log(`\n========================================`);
  console.log(`COMPLETE: Updated ${updatedCount} items with high-res food images!`);
  console.log(`========================================`);
}

run().catch(console.error);

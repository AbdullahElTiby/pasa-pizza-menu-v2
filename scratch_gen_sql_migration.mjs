import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://lendulfwwipyybcfrkrz.supabase.co',
  'sb_publishable_e9dK_zSfemOQdhKZamiWOQ_9bfUVod9'
);

function resolveImageFileForItem(item) {
  const name = (item.name || '').toLowerCase();
  const nameAr = item.name_ar || '';
  const nameTr = (item.name_tr || '').toLowerCase();

  // Beverages
  if (name.includes('ayran') || nameAr.includes('عيران') || nameTr.includes('ayran')) return 'dish_ayran.jpg';
  if (name.includes('drink') || nameAr.includes('مشروبات') || nameTr.includes('içecek') || nameAr.includes('كولا')) return 'dish_soft_drinks.jpg';

  // Manakish & Pastries
  if (nameAr.includes('زعتر') || name.includes('zahter')) return 'dish_manakish_zaatar.jpg';
  if (nameAr.includes('محمرة') || name.includes('red pepper')) return 'dish_manakish_muhammara.jpg';
  if (nameAr.includes('جبنة') || nameAr.includes('اجبان') || name.includes('cheese (small)')) return 'dish_manakish_cheese.jpg';
  if (nameAr.includes('زيتون')) return 'dish_manakish_olive.jpg';
  if (nameAr.includes('فطائر') || name.includes('pastries')) return 'dish_lahmacun.jpg';
  if (nameAr.includes('لحم عجين') || nameTr.includes('lahmacun')) return 'dish_lahmacun.jpg';

  // Falafel
  if (nameAr.includes('سلطة فلافل') || name.includes('falafel salad')) return 'dish_falafel_salad.jpg';
  if (nameAr.includes('وجبة فلافل') || nameAr.includes('مقطع') || name.includes('falafel meal')) return 'dish_falafel_plate.jpg';
  if (nameAr.includes('صحن فلافل') || name.includes('falafel plate')) return 'dish_falafel_plate.jpg';
  if (nameAr.includes('فلافل (قطعة)') || name.includes('falafel (piece)')) return 'dish_falafel_piece.jpg';
  if (nameAr.includes('فلافل') || name.includes('falafel')) return 'dish_falafel_sandwich.jpg';

  // Shawarma, Chicken, Meat, Kibbeh
  if (nameAr.includes('شاورما') || name.includes('shawarma') || nameTr.includes('döner')) return 'dish_beef_shawarma.jpg';
  if (nameAr.includes('ديناميت') || name.includes('dynamite')) return 'dish_dynamite_chicken.jpg';
  if (nameAr.includes('ميغا كوفا') || name.includes('mega kova') || name.includes('crispy')) return 'dish_crispy_bucket.jpg';
  if (nameAr.includes('كبة') || name.includes('kibbeh')) return 'dish_kibbeh.jpg';
  if (nameAr.includes('وجبة لحم') || nameAr.includes('وجبة بالفرن')) return 'dish_meat_plate.jpg';
  if (nameAr.includes('شيش') || (nameAr.includes('دجاج') && !nameAr.includes('بيتزا'))) return 'dish_chicken_meal.jpg';

  // Fries & Sandwiches
  if (nameAr.includes('بطاطا صندويش') || name.includes('potato sandwich') || nameTr.includes('patso')) return 'dish_potato_sandwich.jpg';
  if (nameAr.includes('بطاطا صحن') || name.includes('potato plate') || name.includes('fries')) return 'dish_french_fries.jpg';
  if (nameAr.includes('صندويشة مكسيكانو') || name.includes('mexicano sandwich')) return 'dish_shish_sandwich.jpg';
  if (nameAr.includes('صندويشة سجق') || name.includes('sujuk sandwich')) return 'dish_sujuk_sandwich.jpg';
  if (nameAr.includes('صندويشة شيش') || name.includes('chicken sandwich')) return 'dish_shish_sandwich.jpg';

  // Pizzas
  if (nameAr.includes('بوفالينا') || name.includes('bufalina')) return 'dish_bufalina.jpg';
  if (nameAr.includes('مرغريتا') || name.includes('margherita')) return 'dish_margherita.jpg';
  if (nameAr.includes('بباروني') || name.includes('pepperoni')) return 'dish_pepperoni.jpg';
  if (nameAr.includes('سجق') || name.includes('sujuk') || nameTr.includes('sucuk')) return 'dish_sujuk.jpg';
  if (nameAr.includes('فطر') && nameAr.includes('خضار') || name.includes('vegetable & mushroom')) return 'dish_vegetable.jpg';
  if (nameAr.includes('فطر') || name.includes('mushroom') || nameTr.includes('mantar')) return 'dish_mushroom.jpg';
  if (nameAr.includes('خضار') || name.includes('vegetable') || nameTr.includes('sebze')) return 'dish_vegetable.jpg';
  if (nameAr.includes('دجاج') || name.includes('chicken')) return 'dish_chicken_pizza.jpg';
  if (nameAr.includes('مرتديلا') || name.includes('mortadella') || nameTr.includes('salam')) return 'dish_mortadella_pizza.jpg';
  if (nameAr.includes('مكسيكانو') || name.includes('mexicano')) return 'dish_mexicano_pizza.jpg';
  if (nameAr.includes('مشكلة') || name.includes('mixed')) return 'dish_mixed_pizza.jpg';
  if (nameAr.includes('محشية') || name.includes('stuffed')) return 'dish_stuffed_crust.jpg';

  // Fallback
  return 'dish_mixed_pizza.jpg';
}

async function generateSQL() {
  const { data: items, error } = await supabase.from('menu_items').select('*');
  if (error) throw error;

  let sql = `-- Populate all 72 menu items with authentic high-res food images\n\n`;

  for (const item of items) {
    const filename = resolveImageFileForItem(item);
    const url = `https://pasapizzeria.com/${filename}`;
    sql += `UPDATE menu_items SET image_url = '${url}' WHERE id = '${item.id}';\n`;
  }

  fs.writeFileSync('t:\\Code\\pizza\\supabase\\migrations\\20260819000005_populate_all_food_images.sql', sql);
  console.log(`Generated SQL migration with ${items.length} updates!`);
}

generateSQL().catch(console.error);

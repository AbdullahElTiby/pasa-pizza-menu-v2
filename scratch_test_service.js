import { fetchMenu, fetchCategories } from './services/dataService';

async function testService() {
  try {
    const categories = await fetchCategories('turkey');
    const menu = await fetchMenu('turkey');
    console.log(`Fetched ${categories.length} categories for Turkey:`);
    console.log(categories);
    console.log(`\nFetched ${menu.length} menu items for Turkey:`);
    console.log(`Items with imageUrl: ${menu.filter(i => i.imageUrl).length}`);
    menu.filter(i => i.imageUrl).slice(0, 5).forEach(i => {
      console.log(`- ${i.name || i.nameAr}: ${i.imageUrl}`);
    });
  } catch (err) {
    console.error('Error in service:', err);
  }
}

testService();

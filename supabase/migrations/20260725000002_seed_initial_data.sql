-- Insert initial categories for Syria branch
INSERT INTO categories (id, name, name_ar, name_tr, branch_id) VALUES
('Starters', 'Starters', 'مقبلات', 'Başlangıçlar', 'syria'),
('Mains', 'Mains', 'الأطباق الرئيسية', 'Ana Yemekler', 'syria'),
('Desserts', 'Desserts', 'حلويات', 'Tatlılar', 'syria'),
('Drinks', 'Drinks', 'مشروبات', 'İçecekler', 'syria')
ON CONFLICT (id) DO NOTHING;

-- Insert initial categories for Turkey branch
INSERT INTO categories (id, name, name_ar, name_tr, branch_id) VALUES
('Starters', 'Starters', 'مقبلات', 'Başlangıçlar', 'turkey'),
('Mains', 'Mains', 'الأطباق الرئيسية', 'Ana Yemekler', 'turkey'),
('Desserts', 'Desserts', 'حلويات', 'Tatlılar', 'turkey'),
('Drinks', 'Drinks', 'مشروبات', 'İçecekler', 'turkey')
ON CONFLICT (id) DO NOTHING;

-- Insert initial menu items for Syria branch
INSERT INTO menu_items (id, name, description, price, discount_price, category_id, image_url, is_popular, branch_id) VALUES
('1', 'Truffle Arancini', 'Crispy risotto balls infused with black truffle oil, served with a garlic aioli dipping sauce.', 12.00, NULL, 'Starters', 'https://picsum.photos/400/300?random=1', true, 'syria'),
('2', 'Pan-Seared Scallops', 'Jumbo scallops seared to perfection, served on a bed of pea purée with crispy pancetta.', 18.00, NULL, 'Starters', 'https://picsum.photos/400/300?random=2', false, 'syria'),
('3', 'Wagyu Beef Burger', 'Premium Wagyu beef patty, brioche bun, aged cheddar, caramelized onions, and our signature truffle mayo.', 24.00, 19.50, 'Mains', 'https://picsum.photos/400/300?random=3', true, 'syria'),
('4', 'Lobster Ravioli', 'Handmade pasta filled with fresh lobster meat, tossed in a creamy saffron and cherry tomato sauce.', 32.00, NULL, 'Mains', 'https://picsum.photos/400/300?random=4', false, 'syria'),
('5', 'Tiramisu Classico', 'Traditional Italian dessert with layers of espresso-soaked ladyfingers and mascarpone cream.', 10.00, NULL, 'Desserts', 'https://picsum.photos/400/300?random=5', false, 'syria'),
('6', 'Artisan Lemonade', 'Freshly squeezed lemons with a hint of mint and crushed ice.', 6.00, NULL, 'Drinks', 'https://picsum.photos/400/300?random=6', false, 'syria')
ON CONFLICT (id) DO NOTHING;

-- Insert initial menu items for Turkey branch
INSERT INTO menu_items (id, name, description, price, discount_price, category_id, image_url, is_popular, branch_id) VALUES
('tr-1', 'Truffle Arancini', 'Crispy risotto balls infused with black truffle oil, served with a garlic aioli dipping sauce.', 350.00, NULL, 'Starters', 'https://picsum.photos/400/300?random=1', true, 'turkey'),
('tr-2', 'Pan-Seared Scallops', 'Jumbo scallops seared to perfection, served on a bed of pea purée with crispy pancetta.', 500.00, NULL, 'Starters', 'https://picsum.photos/400/300?random=2', false, 'turkey'),
('tr-3', 'Wagyu Beef Burger', 'Premium Wagyu beef patty, brioche bun, aged cheddar, caramelized onions, and our signature truffle mayo.', 650.00, 550.00, 'Mains', 'https://picsum.photos/400/300?random=3', true, 'turkey'),
('tr-4', 'Lobster Ravioli', 'Handmade pasta filled with fresh lobster meat, tossed in a creamy saffron and cherry tomato sauce.', 850.00, NULL, 'Mains', 'https://picsum.photos/400/300?random=4', false, 'turkey'),
('tr-5', 'Tiramisu Classico', 'Traditional Italian dessert with layers of espresso-soaked ladyfingers and mascarpone cream.', 280.00, NULL, 'Desserts', 'https://picsum.photos/400/300?random=5', false, 'turkey'),
('tr-6', 'Artisan Lemonade', 'Freshly squeezed lemons with a hint of mint and crushed ice.', 150.00, NULL, 'Drinks', 'https://picsum.photos/400/300?random=6', false, 'turkey')
ON CONFLICT (id) DO NOTHING;

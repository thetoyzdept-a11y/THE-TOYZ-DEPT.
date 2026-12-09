ALTER TABLE products ADD COLUMN show_in_hero INTEGER NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN show_in_most_searched INTEGER NOT NULL DEFAULT 1;
ALTER TABLE products ADD COLUMN show_in_fan_favourites INTEGER NOT NULL DEFAULT 1;
ALTER TABLE products ADD COLUMN show_in_new_arrivals INTEGER NOT NULL DEFAULT 1;

-- Curated hero drops
UPDATE products SET show_in_hero = 1 WHERE id IN ('prod_001', 'prod_002', 'prod_008');

-- Keep test ₹1/₹5 items hidden from homepage curated showcases (visible in Shop/Admin only)
UPDATE products SET show_in_hero = 0, show_in_most_searched = 0, show_in_fan_favourites = 0, show_in_new_arrivals = 0 WHERE id IN ('prod_test_001', 'prod_test_002');

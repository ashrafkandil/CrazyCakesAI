-- 04_categories.sql
-- Run fourth: Insert categories (6 categories)
-- Run in: turso db shell crazy-cakes

-- CATEGORIES (6)
INSERT OR REPLACE INTO categories (id, slug, title, sort) VALUES
(1, 'celebrations', 'Celebrations', 0),
(2, 'cupcakes-more', 'Cupcakes & more', 1),
(3, 'graduation', 'Graduation', 2),
(4, 'kids', 'Kids', 3),
(5, 'sculpted', 'Sculpted', 4),
(6, 'wedding', 'Wedding', 5);
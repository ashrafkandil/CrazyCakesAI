-- 07_testimonials.sql
-- Run seventh: Insert 3 testimonials
-- Run in: turso db shell crazy-cakes

-- TESTIMONIALS (3)
INSERT OR REPLACE INTO testimonials (id, author, initials, review_date, quote, rating, published, sort) VALUES
(1, 'Heather Vagen', 'H', '9/17/2025', 'We think we had the best wedding cake ever!! Your Legos looked like real Legos!!! The Lego people were so us!!! And the taste of the cake and buttercream, best ever!! We received so many compliments on our cake. You helped make our day perfect, thank you so much!', 5, 1, 0),
(2, 'Margerita Moore', 'M', '8/4/2025', 'Marwa Crazy Cakes came thru again. I have had several cakes and items and was never disappointed.', 5, 1, 1),
(3, 'Ed Moore', 'E', '7/30/2025', 'Seema made a cake that looked exactly like my house because our house is 100 years old this year. What a marvelous cake! Everyone was blown away, and the cake was so delicious as well. Just stunning!', 5, 1, 2);
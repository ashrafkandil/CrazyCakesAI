-- 06_videos.sql
-- Run sixth: Insert 2 videos with R2 URLs
-- Run in: turso db shell crazy-cakes

-- VIDEOS (2)
INSERT OR REPLACE INTO videos (id, src, title, sort, category_id) VALUES
(1, 'https://pub-346af2c7a28648b99cfa8445741dbdb8.r2.dev/assets/videos/0_cake-finish.mp4', 'The finishing touch', 0, 6),
(2, 'https://pub-346af2c7a28648b99cfa8445741dbdb8.r2.dev/assets/videos/1_cake-detail.mp4', 'Sculpting the details', 1, 1);
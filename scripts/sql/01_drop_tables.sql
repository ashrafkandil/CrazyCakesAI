-- 01_drop_tables.sql
-- Run first: Drop all existing tables and indexes (clean slate)
-- Run in: turso db shell crazy-cakes

-- Drop indexes first
DROP INDEX IF EXISTS idx_images_category;
DROP INDEX IF EXISTS idx_videos_category;

-- Drop tables in dependency order (children first, then parents)
DROP TABLE IF EXISTS app_themes;
DROP TABLE IF EXISTS social_links;
DROP TABLE IF EXISTS event_types;
DROP TABLE IF EXISTS content;
DROP TABLE IF EXISTS testimonials;
DROP TABLE IF EXISTS videos;
DROP TABLE IF EXISTS images;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS themes;
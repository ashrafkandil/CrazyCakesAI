-- Migration: Remove category_id from videos
BEGIN;

-- SQLite doesn't support DROP COLUMN directly in all versions, so we use a temp table
CREATE TABLE videos_new (
    id INTEGER PRIMARY KEY,
    src TEXT NOT NULL,
    title TEXT NOT NULL,
    sort INTEGER NOT NULL
);

INSERT INTO videos_new (id, src, title, sort)
SELECT id, src, title, sort FROM videos;

DROP TABLE videos;
ALTER TABLE videos_new RENAME TO videos;

COMMIT;

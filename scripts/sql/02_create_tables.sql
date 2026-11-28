-- 02_create_tables.sql
-- Run second: Create all tables fresh
-- Run in: turso db shell crazy-cakes

-- ============================================================
-- CREATE ALL TABLES (Fresh)
-- ============================================================

-- themes table
CREATE TABLE themes (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    primary_color TEXT NOT NULL,
    primary_foreground TEXT NOT NULL,
    secondary_color TEXT NOT NULL,
    secondary_foreground TEXT NOT NULL,
    background TEXT NOT NULL,
    surface TEXT NOT NULL,
    muted TEXT NOT NULL,
    muted_foreground TEXT NOT NULL,
    border TEXT NOT NULL,
    gold TEXT NOT NULL,
    overlay TEXT NOT NULL,
    blush TEXT NOT NULL,
    is_default INTEGER NOT NULL DEFAULT 0,
    sort INTEGER NOT NULL DEFAULT 0
);

-- categories table
CREATE TABLE categories (
    id INTEGER PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    sort INTEGER NOT NULL DEFAULT 0
);

-- images table
CREATE TABLE images (
    id INTEGER PRIMARY KEY,
    src TEXT NOT NULL,
    alt TEXT NOT NULL,
    category_id INTEGER NOT NULL REFERENCES categories(id),
    width INTEGER,
    height INTEGER,
    sort INTEGER NOT NULL DEFAULT 0,
    featured INTEGER NOT NULL DEFAULT 0
);

-- videos table
CREATE TABLE videos (
    id INTEGER PRIMARY KEY,
    src TEXT NOT NULL,
    title TEXT NOT NULL,
    sort INTEGER NOT NULL DEFAULT 0,
    category_id INTEGER NOT NULL REFERENCES categories(id)
);

-- testimonials table
CREATE TABLE testimonials (
    id INTEGER PRIMARY KEY,
    author TEXT NOT NULL,
    initials TEXT NOT NULL,
    review_date TEXT NOT NULL,
    quote TEXT NOT NULL,
    rating INTEGER NOT NULL DEFAULT 5,
    published INTEGER NOT NULL DEFAULT 1,
    sort INTEGER NOT NULL DEFAULT 0
);

-- content table (stores ALL settings + content)
CREATE TABLE content (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

CREATE TABLE event_types (
    id INTEGER PRIMARY KEY,
    label TEXT NOT NULL UNIQUE,
    sort INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE social_links (
    id INTEGER PRIMARY KEY,
    label TEXT NOT NULL UNIQUE,
    href TEXT NOT NULL,
    icon TEXT NOT NULL,
    sort INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE themes (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    primary_color TEXT NOT NULL,
    primary_foreground TEXT NOT NULL,
    secondary_color TEXT NOT NULL,
    secondary_foreground TEXT NOT NULL,
    background TEXT NOT NULL,
    surface TEXT NOT NULL,
    muted TEXT NOT NULL,
    muted_foreground TEXT NOT NULL,
    border TEXT NOT NULL,
    gold TEXT NOT NULL,
    overlay TEXT NOT NULL,
    blush TEXT NOT NULL,
    is_default INTEGER NOT NULL DEFAULT 0,
    sort INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE app_themes (
    id INTEGER PRIMARY KEY,
    app_id TEXT NOT NULL UNIQUE,
    default_theme_id INTEGER NOT NULL,
    FOREIGN KEY (default_theme_id) REFERENCES themes(id)
);

CREATE TABLE event_types (
    id INTEGER PRIMARY KEY,
    label TEXT NOT NULL UNIQUE,
    sort INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE social_links (
    id INTEGER PRIMARY KEY,
    label TEXT NOT NULL UNIQUE,
    href TEXT NOT NULL,
    icon TEXT NOT NULL,
    sort INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX idx_images_category ON images(category_id);
CREATE INDEX idx_videos_category ON videos(category_id);
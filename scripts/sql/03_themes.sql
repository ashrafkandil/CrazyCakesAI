-- 03_themes.sql
-- Run third: Insert themes (4 themes)
-- Run in: turso db shell crazy-cakes

-- THEMES (4)
INSERT OR REPLACE INTO themes (id, name, primary_color, primary_foreground, secondary_color, secondary_foreground, background, surface, muted, muted_foreground, border, gold, overlay, blush, is_default, sort) VALUES
(1, 'Pink', '#e8b4b8', '#ffffff', '#fce4ec', '#4a2c2e', '#fdf8f8', '#ffffff', '#f5e6e6', '#8b6b6b', '#e8b4b8', '#d4a574', '#00000040', '#ffe4e6', 1, 1),
(2, 'Lilac', '#c8b6e8', '#ffffff', '#e8e0f5', '#3d2f5e', '#faf8fc', '#ffffff', '#f0e8f5', '#7b6b8b', '#c8b6e8', '#d4a574', '#00000040', '#f0e6f8', 0, 2),
(3, 'Terqoise', '#7dd3c0', '#ffffff', '#e0f5f2', '#1e4d45', '#f5fdfb', '#ffffff', '#e8f5f2', '#5a8b82', '#7dd3c0', '#d4a574', '#00000040', '#e6f8f5', 0, 3),
(4, 'Dark', '#1a1a2e', '#eaeaea', '#16213e', '#eaeaea', '#0f0f1a', '#1a1a2e', '#16213e', '#8a8a9a', '#2a2a4e', '#d4a574', '#00000080', '#1a1a2e', 0, 4);
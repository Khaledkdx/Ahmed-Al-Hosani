-- Optional icon chosen by the admin for a category or material (NULL = automatic from the name).
-- Run once: ALTER TABLE fails if the column already exists.
ALTER TABLE store_categories ADD COLUMN icon TEXT;
ALTER TABLE store_items ADD COLUMN icon TEXT;

-- Two starting categories cover several materials; give them the clearest icon.
UPDATE store_categories SET icon = 'paint' WHERE name = 'الصبغ والأسقف المستعارة' AND icon IS NULL;
UPDATE store_categories SET icon = 'tile'  WHERE name = 'التكسية (أرضيات وحوائط ووزرات)' AND icon IS NULL;

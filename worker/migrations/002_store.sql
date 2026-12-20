-- Store (inventory) tables and the starting catalogue from the stock-take sheet.
-- Safe to run more than once.

CREATE TABLE IF NOT EXISTS store_categories (
  id     INTEGER PRIMARY KEY AUTOINCREMENT,
  name   TEXT NOT NULL UNIQUE,
  sort   INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS store_items (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  category_id INTEGER NOT NULL REFERENCES store_categories(id),
  name        TEXT NOT NULL,
  unit        TEXT NOT NULL,
  active      INTEGER NOT NULL DEFAULT 1,
  UNIQUE (category_id, name, unit)
);

-- location_id 0 = main store; any other value is a project id
CREATE TABLE IF NOT EXISTS store_stock (
  item_id     INTEGER NOT NULL REFERENCES store_items(id),
  location_id INTEGER NOT NULL,
  qty         REAL NOT NULL DEFAULT 0 CHECK (qty >= 0),
  PRIMARY KEY (item_id, location_id)
);

CREATE TABLE IF NOT EXISTS store_requests (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at    TEXT NOT NULL,
  engineer_id   INTEGER NOT NULL REFERENCES users(id),
  item_id       INTEGER NOT NULL REFERENCES store_items(id),
  from_location INTEGER NOT NULL,
  to_location   INTEGER NOT NULL,
  qty           REAL NOT NULL CHECK (qty > 0),
  note          TEXT,
  status        TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  decided_by    INTEGER REFERENCES users(id),
  decided_at    TEXT,
  reason        TEXT
);
CREATE INDEX IF NOT EXISTS store_requests_status ON store_requests(status);

-- every change to stock is logged here
CREATE TABLE IF NOT EXISTS store_moves (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at    TEXT NOT NULL,
  user_id       INTEGER NOT NULL REFERENCES users(id),
  type          TEXT NOT NULL CHECK (type IN ('supply','consume','adjust','transfer')),
  item_id       INTEGER NOT NULL REFERENCES store_items(id),
  from_location INTEGER,
  to_location   INTEGER,
  qty           REAL NOT NULL,
  note          TEXT,
  request_id    INTEGER REFERENCES store_requests(id)
);
CREATE INDEX IF NOT EXISTS store_moves_created ON store_moves(created_at);

INSERT OR IGNORE INTO store_categories (name, sort) VALUES
  ('الخرسانة التحتية', 2),
  ('أعمال الطابوق', 4),
  ('الصبغ والأسقف المستعارة', 6),
  ('التكسية (أرضيات وحوائط ووزرات)', 7),
  ('الأعمال الخشبية', 8),
  ('الألومنيوم والهاندريل', 10),
  ('العزل المائي', 11),
  ('الكهرباء والاتصالات', 12),
  ('السباكة والصرف', 13);

INSERT OR IGNORE INTO store_items (category_id, name, unit) VALUES
  ((SELECT id FROM store_categories WHERE name = 'الخرسانة التحتية'), 'رود بيس', 'م3'),
  ((SELECT id FROM store_categories WHERE name = 'الخرسانة التحتية'), 'طابوق', 'م2'),
  ((SELECT id FROM store_categories WHERE name = 'الخرسانة التحتية'), 'شيت بلاستيك', 'مقطوعية'),
  ((SELECT id FROM store_categories WHERE name = 'الخرسانة التحتية'), 'بيتومين سائل', 'مقطوعية'),
  ((SELECT id FROM store_categories WHERE name = 'الخرسانة التحتية'), 'دفان', 'م3'),
  ((SELECT id FROM store_categories WHERE name = 'أعمال الطابوق'), 'طابوق حراري معزول 8 إنش', 'م2'),
  ((SELECT id FROM store_categories WHERE name = 'أعمال الطابوق'), 'طابوق مفرغ 8 إنش', 'م2'),
  ((SELECT id FROM store_categories WHERE name = 'أعمال الطابوق'), 'طابوق مفرغ 4 إنش', 'م2'),
  ((SELECT id FROM store_categories WHERE name = 'أعمال الطابوق'), 'أعتاب (Lintel)', 'مقطوعية'),
  ((SELECT id FROM store_categories WHERE name = 'الصبغ والأسقف المستعارة'), 'صبغ 1', 'م2'),
  ((SELECT id FROM store_categories WHERE name = 'الصبغ والأسقف المستعارة'), 'صبغ 2', 'م2'),
  ((SELECT id FROM store_categories WHERE name = 'الصبغ والأسقف المستعارة'), 'سقف مستعار 60×60', 'م2'),
  ((SELECT id FROM store_categories WHERE name = 'التكسية (أرضيات وحوائط ووزرات)'), 'عتبات رخام', 'م.ط'),
  ((SELECT id FROM store_categories WHERE name = 'التكسية (أرضيات وحوائط ووزرات)'), 'رخام', 'م2'),
  ((SELECT id FROM store_categories WHERE name = 'التكسية (أرضيات وحوائط ووزرات)'), 'رخام', 'م.ط'),
  ((SELECT id FROM store_categories WHERE name = 'التكسية (أرضيات وحوائط ووزرات)'), 'وزرة رخام', 'م.ط'),
  ((SELECT id FROM store_categories WHERE name = 'التكسية (أرضيات وحوائط ووزرات)'), 'جرانيت', 'م2'),
  ((SELECT id FROM store_categories WHERE name = 'التكسية (أرضيات وحوائط ووزرات)'), 'جرانيت', 'م.ط'),
  ((SELECT id FROM store_categories WHERE name = 'التكسية (أرضيات وحوائط ووزرات)'), 'سيراميك 1', 'م2'),
  ((SELECT id FROM store_categories WHERE name = 'التكسية (أرضيات وحوائط ووزرات)'), 'سيراميك 2', 'م2'),
  ((SELECT id FROM store_categories WHERE name = 'التكسية (أرضيات وحوائط ووزرات)'), 'سيراميك / بورسلان', 'م2'),
  ((SELECT id FROM store_categories WHERE name = 'التكسية (أرضيات وحوائط ووزرات)'), 'وزرة سيراميك / بورسلان', 'م.ط'),
  ((SELECT id FROM store_categories WHERE name = 'الأعمال الخشبية'), 'باب رئيسي', 'عدد'),
  ((SELECT id FROM store_categories WHERE name = 'الأعمال الخشبية'), 'أبواب خشبية', 'عدد'),
  ((SELECT id FROM store_categories WHERE name = 'الأعمال الخشبية'), 'أبواب حمامات', 'عدد'),
  ((SELECT id FROM store_categories WHERE name = 'الألومنيوم والهاندريل'), 'نوافذ ألومنيوم', 'م2'),
  ((SELECT id FROM store_categories WHERE name = 'الألومنيوم والهاندريل'), 'هاندريل', 'م.ط'),
  ((SELECT id FROM store_categories WHERE name = 'العزل المائي'), 'عزل', 'مقطوعية'),
  ((SELECT id FROM store_categories WHERE name = 'العزل المائي'), 'عزل', 'م2'),
  ((SELECT id FROM store_categories WHERE name = 'الكهرباء والاتصالات'), 'مراوح شفط', 'عدد'),
  ((SELECT id FROM store_categories WHERE name = 'السباكة والصرف'), 'أطقم صحية', 'عدد'),
  ((SELECT id FROM store_categories WHERE name = 'السباكة والصرف'), 'مغاسل', 'عدد'),
  ((SELECT id FROM store_categories WHERE name = 'السباكة والصرف'), 'خزان صرف (Septic Tank)', 'مقطوعية'),
  ((SELECT id FROM store_categories WHERE name = 'السباكة والصرف'), 'خزانات مياه', 'مقطوعية'),
  ((SELECT id FROM store_categories WHERE name = 'السباكة والصرف'), 'مضخات مياه', 'مقطوعية'),
  ((SELECT id FROM store_categories WHERE name = 'السباكة والصرف'), 'سخانات مياه', 'عدد'),
  ((SELECT id FROM store_categories WHERE name = 'السباكة والصرف'), 'مناهيل و GT ومواسير صرف', 'مقطوعية');

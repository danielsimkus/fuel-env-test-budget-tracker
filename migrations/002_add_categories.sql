CREATE TABLE categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  monthly_limit_cents INTEGER
);
ALTER TABLE transactions ADD COLUMN category_id INTEGER REFERENCES categories(id);

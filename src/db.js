import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

export function databaseFile() {
  return process.env.DATABASE_FILE ?? "budget.db";
}

export function open(file = databaseFile()) {
  return new DatabaseSync(file);
}

export function migrate(db) {
  db.exec("CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY)");
  const done = new Set(db.prepare("SELECT name FROM schema_migrations").all().map((r) => r.name));
  const dir = new URL("../migrations/", import.meta.url);
  const applied = [];
  for (const name of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    if (done.has(name)) continue;
    db.exec("BEGIN");
    db.exec(readFileSync(new URL(name, dir), "utf8"));
    db.prepare("INSERT INTO schema_migrations (name) VALUES (?)").run(name);
    db.exec("COMMIT");
    applied.push(name);
  }
  return applied;
}

export function seed(db) {
  if (db.prepare("SELECT COUNT(*) AS n FROM categories").get().n > 0) return false;
  const category = db.prepare("INSERT INTO categories (name, monthly_limit_cents) VALUES (?, ?) RETURNING id");
  const groceries = category.get("Groceries", 40000).id;
  const transport = category.get("Transport", 12000).id;
  const fun = category.get("Fun", 8000).id;
  const tx = db.prepare("INSERT INTO transactions (occurred_on, description, amount_cents, category_id) VALUES (?, ?, ?, ?)");
  const month = new Date().toISOString().slice(0, 7);
  tx.run(`${month}-02`, "Weekly shop", 8450, groceries);
  tx.run(`${month}-05`, "Train pass", 11000, transport);
  tx.run(`${month}-09`, "Farmers market", 2310, groceries);
  tx.run(`${month}-11`, "Cinema", 2400, fun);
  tx.run(`${month}-14`, "Taxi home", 3150, transport);
  return true;
}

export function monthSummary(db, month) {
  return db
    .prepare(
      `SELECT c.name, c.monthly_limit_cents AS limitCents, COALESCE(SUM(t.amount_cents), 0) AS spentCents
       FROM categories c
       LEFT JOIN transactions t ON t.category_id = c.id AND substr(t.occurred_on, 1, 7) = ?
       GROUP BY c.id ORDER BY c.name`,
    )
    .all(month);
}

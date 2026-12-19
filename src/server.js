import { createServer } from "node:http";
import { monthSummary, open } from "./db.js";

const db = open();
const port = Number(process.env.PORT ?? 3000);
const money = (cents) => `$${(cents / 100).toFixed(2)}`;

createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ ok: true }));
    return;
  }
  if (req.url !== "/") {
    res.writeHead(404).end();
    return;
  }
  const month = new Date().toISOString().slice(0, 7);
  const rows = monthSummary(db, month)
    .map((r) => {
      const over = r.limitCents != null && r.spentCents > r.limitCents;
      return `<tr${over ? ' class="over"' : ""}><td>${r.name}</td><td>${money(r.spentCents)}</td><td>${r.limitCents == null ? "—" : money(r.limitCents)}</td></tr>`;
    })
    .join("");
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(`<!doctype html>
<html><head><meta charset="utf-8"><title>Budget</title>
<style>body{font-family:system-ui;max-width:32rem;margin:3rem auto}td{padding:.3rem 1rem}.over{color:#cf222e}</style></head>
<body><h1>Budget for ${month}</h1><table><tr><th>Category</th><th>Spent</th><th>Limit</th></tr>${rows}</table></body></html>`);
}).listen(port, () => console.log(`budget-tracker on http://localhost:${port}`));

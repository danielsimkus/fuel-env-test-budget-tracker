# Budget tracker

Monthly spending per category against a limit. Node + SQLite.

## Getting started

Requires Node 18+.

```sh
npm install
npm run db:setup     # creates budget.db with the schema and sample data
npm start            # http://localhost:3000
```

## Configuration

- `PORT`: HTTP port (default 3000)
- `DB_FILE`: path to the SQLite database (default `budget.db`)

## Tests

```sh
npm test
```

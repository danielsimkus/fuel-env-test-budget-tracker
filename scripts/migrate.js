import { databaseFile, migrate, open } from "../src/db.js";

const applied = migrate(open());
console.log(applied.length ? `applied ${applied.join(", ")} to ${databaseFile()}` : "database is up to date");

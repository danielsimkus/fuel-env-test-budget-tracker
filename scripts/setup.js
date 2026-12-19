import { databaseFile, migrate, open, seed } from "../src/db.js";

const db = open();
migrate(db);
seed(db);
console.log(`set up ${databaseFile()}`);

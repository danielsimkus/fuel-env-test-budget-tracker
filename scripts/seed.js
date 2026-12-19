import { open, seed } from "../src/db.js";

console.log(seed(open()) ? "seeded sample budget" : "already seeded");

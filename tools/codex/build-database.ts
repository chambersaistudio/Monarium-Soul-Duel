// Writes docs/database from the live game data. Run: npm run codex:database
import { mkdirSync, writeFileSync } from "node:fs";
import { databaseFiles } from "../../v2/database.js";
mkdirSync("docs/database", { recursive: true });
for (const [name, text] of Object.entries(databaseFiles()) as [string, string][]) { writeFileSync("docs/database/" + name, text); console.log(name, text.length); }

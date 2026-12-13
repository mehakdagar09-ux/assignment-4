import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "..", "data");
const dbFile = path.join(dataDir, "db.json");

export function ensureDatabase() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(dbFile)) fs.writeFileSync(dbFile, JSON.stringify({ users: [], notes: [] }, null, 2));
}
export function readDb() {
  ensureDatabase();
  return JSON.parse(fs.readFileSync(dbFile, "utf8"));
}
export function writeDb(db) {
  ensureDatabase();
  fs.writeFileSync(dbFile, JSON.stringify(db, null, 2));
}
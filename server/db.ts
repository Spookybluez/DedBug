import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function loadSchema() {
  const schemaPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "schema.sql");
  return fs.readFileSync(schemaPath, "utf8");
}

export function createDb(filename: string) {
  const db = new Database(filename);
  db.exec(loadSchema());
  return db;
}

export function createInMemoryDb() {
  const db = new Database(":memory:");
  db.exec(loadSchema());
  return db;
}

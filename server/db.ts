import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function loadSchema() {
  const schemaPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "schema.sql");
  return fs.readFileSync(schemaPath, "utf8");
}

function initializeDatabase(filename: string) {
  const db = new Database(filename);
  db.pragma("foreign_keys = ON");
  db.exec(loadSchema());
  return db;
}

export function createDb(filename: string) {
  return initializeDatabase(filename);
}

export function createInMemoryDb() {
  return initializeDatabase(":memory:");
}

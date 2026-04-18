import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

function loadSchema() {
  return fs.readFileSync(path.join(process.cwd(), "server/schema.sql"), "utf8");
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

import type Database from "better-sqlite3";

export function createActivityService(_db: Database.Database) {
  return {
    recordProgramCreated() {
      return undefined;
    },
  };
}

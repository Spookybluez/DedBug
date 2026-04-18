import Fastify from "fastify";
import { createProgramService } from "./services/program-service";
import { registerProgramRoutes } from "./routes/programs";
import type Database from "better-sqlite3";

export function createApp(db: Database.Database) {
  const app = Fastify({
    logger: false,
  });

  app.get("/health", async () => {
    return { ok: true };
  });

  registerProgramRoutes(app, createProgramService(db));

  return app;
}

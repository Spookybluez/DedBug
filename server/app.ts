import Fastify from "fastify";
import { registerProgramRoutes } from "./routes/programs";
import type { AppDependencies } from "./contracts/programs";

export function createApp(deps: AppDependencies) {
  const app = Fastify({
    logger: false,
  });

  app.get("/health", async () => {
    return { ok: true };
  });

  registerProgramRoutes(app, deps.programService);

  return app;
}

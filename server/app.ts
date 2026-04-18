import Fastify from "fastify";
import { registerProgramRoutes } from "./routes/programs";
import { registerFindingRoutes } from "./routes/findings";
import type { ProgramService } from "./contracts/programs";
import type { FindingService } from "./services/finding-service";

type AppDependencies = {
  programService: ProgramService;
  findingService?: FindingService;
};

export function createApp(deps: AppDependencies) {
  const app = Fastify({
    logger: false,
  });

  app.get("/health", async () => {
    return { ok: true };
  });

  registerProgramRoutes(app, deps.programService);
  if (deps.findingService) {
    registerFindingRoutes(app, deps.findingService);
  }

  return app;
}

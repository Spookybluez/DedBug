import Fastify from "fastify";
import { registerProgramRoutes } from "./routes/programs";
import { registerFindingRoutes } from "./routes/findings";
import { registerReportRoutes } from "./routes/reports";
import { registerTaskRoutes } from "./routes/tasks";
import { registerDashboardRoutes } from "./routes/dashboard";
import type { ProgramService } from "./contracts/programs";
import type { FindingService } from "./contracts/findings";
import type { ExportService } from "./services/export-service";
import type { ReportService } from "./services/report-service";
import type { TaskService } from "./services/task-service";

type AppDependencies = {
  programService: ProgramService;
  findingService: FindingService;
  reportService?: ReportService;
  exportService?: ExportService;
  taskService?: TaskService;
};

export function createApp(deps: AppDependencies) {
  const app = Fastify({
    logger: false,
  });

  app.get("/health", async () => {
    return { ok: true };
  });

  registerProgramRoutes(app, deps.programService);
  registerFindingRoutes(app, deps.findingService);

  if (deps.reportService && deps.exportService) {
    registerReportRoutes(app, deps.reportService, deps.exportService);
  }

  if (deps.taskService) {
    registerTaskRoutes(app, deps.taskService);
  }

  if (deps.taskService && deps.reportService) {
    registerDashboardRoutes(app, deps.taskService, deps.reportService);
  }

  return app;
}

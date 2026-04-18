import { createApp } from "./app";
import { createDb } from "./db";
import { createExportService } from "./services/export-service";
import { createFindingService } from "./services/finding-service";
import { createProgramService } from "./services/program-service";
import { createReportService } from "./services/report-service";
import { createTaskService } from "./services/task-service";

const db = createDb("data.sqlite");
const app = createApp({
  programService: createProgramService(db),
  findingService: createFindingService(db),
  reportService: createReportService(db),
  exportService: createExportService(db),
  taskService: createTaskService(db),
});

const start = async () => {
  try {
    await app.listen({ port: 3001, host: "0.0.0.0" });
    console.log("Fastify listening on http://localhost:3001");
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

void start();

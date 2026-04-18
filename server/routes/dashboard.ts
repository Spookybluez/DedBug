import type { FastifyInstance } from "fastify";
import type { ReportService } from "../services/report-service";
import type { TaskService } from "../services/task-service";

export function registerDashboardRoutes(
  app: FastifyInstance,
  taskService: TaskService,
  reportService: ReportService,
) {
  app.get("/dashboard", async () => {
    return {
      overdueFollowUps: taskService.listOverdue(),
      recentlyUpdatedFindings: reportService.listRecentlyUpdatedFindings(),
    };
  });
}

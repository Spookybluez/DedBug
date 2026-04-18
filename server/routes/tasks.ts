import type { FastifyInstance } from "fastify";
import type { TaskService } from "../services/task-service";

export function registerTaskRoutes(app: FastifyInstance, taskService: TaskService) {
  app.get("/tasks", async () => {
    return {
      tasks: taskService.listOpen(),
    };
  });
}

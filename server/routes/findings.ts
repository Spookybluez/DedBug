import type { FastifyInstance } from "fastify";
import type { CreateFindingRequest, FindingResponse, FindingService } from "../services/finding-service";

type FindingsRoute = {
  Body: CreateFindingRequest;
  Reply: FindingResponse;
};

export function registerFindingRoutes(app: FastifyInstance, findingService: FindingService) {
  app.post<FindingsRoute>("/findings", async (request, reply) => {
    const finding = findingService.create(request.body);
    return reply.code(201).send(finding);
  });
}

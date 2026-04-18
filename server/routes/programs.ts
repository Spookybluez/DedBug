import type { FastifyInstance } from "fastify";
import type { CreateProgramRequest, ProgramResponse } from "../contracts/programs";

type ProgramService = {
  create(input: CreateProgramRequest): ProgramResponse;
};

type ProgramsRoute = {
  Body: CreateProgramRequest;
  Reply: ProgramResponse;
};

export function registerProgramRoutes(app: FastifyInstance, programService: ProgramService) {
  app.post<ProgramsRoute>("/programs", async (request, reply) => {
    const program = programService.create(request.body);
    return reply.code(201).send(program);
  });
}

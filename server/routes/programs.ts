import type { FastifyInstance } from "fastify";
import type { CreateProgramInput, ProgramRecord } from "../services/program-service";

type ProgramService = {
  create(input: CreateProgramInput): ProgramRecord;
};

type ProgramsRoute = {
  Body: CreateProgramInput;
  Reply: ProgramRecord;
};

export function registerProgramRoutes(app: FastifyInstance, programService: ProgramService) {
  app.post<ProgramsRoute>("/programs", async (request, reply) => {
    const program = programService.create(request.body);
    return reply.code(201).send(program);
  });
}

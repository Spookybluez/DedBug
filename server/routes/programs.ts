import type { FastifyInstance } from "fastify";
import type { CreateProgramInput } from "../services/program-service";

type ProgramService = {
  create(input: CreateProgramInput): unknown;
};

export function registerProgramRoutes(app: FastifyInstance, programService: ProgramService) {
  app.post("/programs", async (request, reply) => {
    const body = request.body as CreateProgramInput;
    const program = programService.create(body);
    return reply.code(201).send(program);
  });
}

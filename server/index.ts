import { createApp } from "./app";
import { createDb } from "./db";
import { createProgramService } from "./services/program-service";

const db = createDb("data.sqlite");
const app = createApp({
  programService: createProgramService(db),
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

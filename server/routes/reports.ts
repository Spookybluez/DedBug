import type { FastifyInstance } from "fastify";
import type { ExportService } from "../services/export-service";
import type { ReportService } from "../services/report-service";

type ReportExportRoute = {
  Params: {
    findingId: string;
  };
};

export function registerReportRoutes(
  app: FastifyInstance,
  reportService: ReportService,
  exportService: ExportService,
) {
  app.get("/reports", async () => {
    return {
      drafts: reportService.listDrafts(),
    };
  });

  app.post<ReportExportRoute>("/reports/:findingId/export", async (request, reply) => {
    const findingId = Number(request.params.findingId);

    if (Number.isNaN(findingId)) {
      return reply.code(400).send({ message: "findingId must be a number" });
    }

    const exportRecord = exportService.createBundleExport({
      findingId,
      title: `Finding ${findingId} export bundle`,
      exportPath: `exports/finding-${findingId}`,
      reportPath: `exports/finding-${findingId}/report.md`,
      evidence: [],
    });

    return reply.code(201).send(exportRecord);
  });
}

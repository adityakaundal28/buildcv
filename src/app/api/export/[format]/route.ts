import { jsonError, parseJsonBody } from "@/server/http";
import { exportCv, exportFormatSchema, exportRequestSchema } from "@/server/services/export-service";

const MAX_BODY_BYTES = 700_000;

export const maxDuration = 60;

/** POST /api/export/{pdf|docx|txt} with `{ cv, settings }`; responds with the file. */
export async function POST(request: Request, context: RouteContext<"/api/export/[format]">) {
  const { format: rawFormat } = await context.params;
  const format = exportFormatSchema.safeParse(rawFormat);
  if (!format.success) return jsonError(404, "Unknown export format. Use pdf, docx or txt.");

  const body = await parseJsonBody(request, exportRequestSchema, MAX_BODY_BYTES);
  if (!body.ok) return body.response;

  try {
    const file = await exportCv(format.data, body.data.cv, body.data.settings);
    return new Response(new Uint8Array(file.body), {
      headers: {
        "Content-Type": file.contentType,
        "Content-Disposition": `attachment; filename="${file.filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    // Log the failure type only; never the CV itself.
    console.error("export failed", { format: format.data, name: error instanceof Error ? error.name : "unknown" });
    return jsonError(500, "The file could not be created. Try again in a moment.");
  }
}

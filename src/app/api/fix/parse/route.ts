import { MAX_UPLOAD_BYTES, sanitiseFilename } from "@/lib/fix/file";
import { aiConfigured } from "@/server/ai/client";
import { jsonError } from "@/server/http";
import { consumeQuota, quotaKey } from "@/server/quota";
import { FixError, parseUpload } from "@/server/services/fix-service";

export const maxDuration = 90;

/** POST /api/fix/parse (multipart form, field `file`): extract, structure and score an uploaded CV. */
export async function POST(request: Request) {
  // Reject oversized bodies before reading them (allowing a little for multipart framing).
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_UPLOAD_BYTES + 100_000) {
    return jsonError(413, "That file is larger than 5 MB. Export a smaller PDF or remove large images, then try again.");
  }

  let file: File;
  try {
    const form = await request.formData();
    const entry = form.get("file");
    if (!(entry instanceof File)) return jsonError(400, "Choose a PDF or Word (.docx) file to upload.");
    file = entry;
  } catch {
    return jsonError(400, "The upload did not arrive in one piece. Try again.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return jsonError(413, "That file is larger than 5 MB. Export a smaller PDF or remove large images, then try again.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  // AI reading uses one unit of the daily allowance; without it the upload still works in basic mode.
  const quota = aiConfigured() ? await consumeQuota(quotaKey(request)) : { allowed: false, used: 0, limit: 0 };

  try {
    const result = await parseUpload(buffer, quota.allowed);
    return Response.json(
      { ...result, filename: sanitiseFilename(file.name) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof FixError) return jsonError(error.status, error.message);
    console.error("parse failed", { name: error instanceof Error ? error.name : "unknown" });
    return jsonError(500, "Something went wrong while reading that file. Try again in a moment.");
  }
}

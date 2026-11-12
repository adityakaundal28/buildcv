import type { z } from "zod";

export function jsonError(status: number, message: string, details?: unknown): Response {
  return Response.json({ error: message, details }, { status });
}

export type ParsedBody<T> = { ok: true; data: T } | { ok: false; response: Response };

/**
 * Reads a JSON request body with a hard size cap and validates it.
 * Every API route goes through this, so no handler sees unvalidated input.
 */
export async function parseJsonBody<S extends z.ZodType>(
  request: Request,
  schema: S,
  maxBytes: number,
): Promise<ParsedBody<z.output<S>>> {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > maxBytes) return { ok: false, response: jsonError(413, "Request is too large.") };

  const raw = await request.text();
  if (Buffer.byteLength(raw, "utf8") > maxBytes) return { ok: false, response: jsonError(413, "Request is too large.") };

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { ok: false, response: jsonError(400, "Request body is not valid JSON.") };
  }

  const result = schema.safeParse(json);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message }));
    return { ok: false, response: jsonError(422, "Some of the CV data is not valid.", details) };
  }
  return { ok: true, data: result.data };
}

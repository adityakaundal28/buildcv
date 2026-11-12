import { z } from "zod";
import { cvDocumentSchema } from "@/lib/cv/schema";
import { aiConfigured } from "@/server/ai/client";
import { jsonError, parseJsonBody } from "@/server/http";
import { consumeQuota, QUOTA_MESSAGE, quotaKey } from "@/server/quota";
import { FixError, rewriteCv, type RewriteEvent } from "@/server/services/fix-service";

export const maxDuration = 120;

const bodySchema = z.object({ cv: cvDocumentSchema });

type StreamEvent = RewriteEvent | { type: "error"; message: string };

/**
 * POST /api/fix/rewrite with `{ cv }`.
 * Streams newline-delimited JSON events: status, change, note, then done (or error).
 */
export async function POST(request: Request) {
  const body = await parseJsonBody(request, bodySchema, 300_000);
  if (!body.ok) return body.response;

  let useAi = false;
  if (aiConfigured()) {
    const quota = await consumeQuota(quotaKey(request));
    if (!quota.allowed) return jsonError(429, QUOTA_MESSAGE);
    useAi = true;
  }

  const encoder = new TextEncoder();
  const events = rewriteCv(body.data.cv, useAi);
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const send = (event: StreamEvent) => controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      try {
        const next = await events.next();
        if (next.done) controller.close();
        else send(next.value);
      } catch (error) {
        const message = error instanceof FixError ? error.message : "The rewrite stopped unexpectedly. Try again in a moment.";
        if (!(error instanceof FixError)) console.error("rewrite failed", { name: error instanceof Error ? error.name : "unknown" });
        send({ type: "error", message });
        controller.close();
      }
    },
    async cancel() {
      await events.return(undefined);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}

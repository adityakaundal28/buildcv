import { z } from "zod";
import { aiConfigured } from "@/server/ai/client";
import { jsonError, parseJsonBody } from "@/server/http";
import { consumeQuota, QUOTA_MESSAGE, quotaKey } from "@/server/quota";
import { arrangeText, FixError, MAX_ARRANGE_CHARS } from "@/server/services/fix-service";

export const maxDuration = 90;

const bodySchema = z.object({ text: z.string().max(MAX_ARRANGE_CHARS * 2) });

/** POST /api/builder/arrange with `{ text }`: reads pasted text and returns it arranged as a CV. */
export async function POST(request: Request) {
  const body = await parseJsonBody(request, bodySchema, 120_000);
  if (!body.ok) return body.response;

  let useAi = false;
  if (aiConfigured()) {
    const quota = await consumeQuota(quotaKey(request));
    if (!quota.allowed) return jsonError(429, QUOTA_MESSAGE);
    useAi = true;
  }

  try {
    const result = await arrangeText(body.data.text, useAi);
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof FixError) return jsonError(error.status, error.message);
    console.error("arrange failed", { name: error instanceof Error ? error.name : "unknown" });
    return jsonError(500, "Something went wrong while arranging that text. Try again in a moment.");
  }
}

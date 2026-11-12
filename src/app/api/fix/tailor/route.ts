import { z } from "zod";
import { cvDocumentSchema } from "@/lib/cv/schema";
import { aiConfigured } from "@/server/ai/client";
import { jsonError, parseJsonBody } from "@/server/http";
import { consumeQuota, quotaKey } from "@/server/quota";
import { tailorCv } from "@/server/services/fix-service";

export const maxDuration = 90;

const bodySchema = z.object({
  cv: cvDocumentSchema,
  jobAdvert: z.string().trim().min(80, "Paste the full job advert (at least a few sentences).").max(12_000),
});

/** POST /api/fix/tailor with `{ cv, jobAdvert }`: keyword gap analysis plus suggested adjustments. */
export async function POST(request: Request) {
  const body = await parseJsonBody(request, bodySchema, 320_000);
  if (!body.ok) return body.response;

  // The keyword comparison is free and always runs; the AI step needs allowance.
  const quota = aiConfigured() ? await consumeQuota(quotaKey(request)) : { allowed: false };

  try {
    const result = await tailorCv(body.data.cv, body.data.jobAdvert, quota.allowed);
    if (aiConfigured() && !quota.allowed) {
      result.notices.push("Today's free AI allowance is used up, so only the keyword comparison is shown.");
    }
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("tailor failed", { name: error instanceof Error ? error.name : "unknown" });
    return jsonError(500, "The job advert could not be compared right now. Try again in a moment.");
  }
}

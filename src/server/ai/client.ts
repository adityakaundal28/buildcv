import "server-only";
import { createHash } from "node:crypto";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { PROMPT_VERSION } from "./prompts";

/**
 * The only module that talks to the AI provider. The API key is read from
 * the server environment and never reaches the browser.
 */

export type AiTask = "parse" | "rewrite" | "tailor";

type Effort = "low" | "medium" | "high";

const MODELS: Record<AiTask, string> = {
  // Transcription is simple and high volume, so it defaults to the cheapest model.
  parse: process.env.AI_MODEL_PARSE ?? "claude-haiku-5-5",
  rewrite: process.env.AI_MODEL_REWRITE ?? "claude-sonnet-5-5",
  tailor: process.env.AI_MODEL_TAILOR ?? process.env.AI_MODEL_REWRITE ?? "claude-sonnet-5-5",
};

const EFFORT: Record<AiTask, Effort> = {
  parse: "low",
  rewrite: (process.env.AI_EFFORT_REWRITE as Effort | undefined) ?? "medium",
  tailor: (process.env.AI_EFFORT_REWRITE as Effort | undefined) ?? "medium",
};

const TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS ?? 60_000);
const MAX_OUTPUT_TOKENS = 16_000;
// Serverless hosts (Netlify: 10 s default, 26 s max) kill slow requests without a clean reply, so the
// upload-read step gives the AI a short deadline and falls back to the rule-based reader.
const PARSE_TIMEOUT_MS = Number(process.env.AI_PARSE_TIMEOUT_MS ?? 8_000);

export class AiError extends Error {
  constructor(
    readonly code: "not_configured" | "rate_limited" | "refused" | "truncated" | "invalid_output" | "unavailable",
    message: string,
  ) {
    super(message);
    this.name = "AiError";
  }
}

/**
 * Which provider answers. Gemini has a free tier, so it is used when it is asked for
 * (AI_PROVIDER=gemini) or when it is the only key present. Otherwise Anthropic.
 */
function provider(): "gemini" | "anthropic" | "none" {
  const gemini = Boolean(process.env.GEMINI_API_KEY);
  const anthropic = Boolean(process.env.ANTHROPIC_API_KEY);
  if (process.env.AI_PROVIDER === "gemini" && gemini) return "gemini";
  if (process.env.AI_PROVIDER === "anthropic" && anthropic) return "anthropic";
  if (anthropic) return "anthropic";
  if (gemini) return "gemini";
  return "none";
}

export function aiConfigured(): boolean {
  return provider() !== "none";
}

/** Tried in order; a model that is retired (404) or overloaded (503) falls through to the next. */
const GEMINI_MODELS = [process.env.GEMINI_MODEL, "gemini-3.5-flash-lite", "gemini-3.5-flash"].filter(
  (name, index, all): name is string => Boolean(name) && all.indexOf(name) === index,
);
const GEMINI_MODEL = GEMINI_MODELS[0];

let client: Anthropic | undefined;

function getClient(): Anthropic {
  if (provider() !== "anthropic") throw new AiError("not_configured", "AI is not configured.");
  // The SDK retries 408/409/429/5xx and connection errors itself, with backoff.
  client ??= new Anthropic({ timeout: TIMEOUT_MS, maxRetries: 2 });
  return client;
}

// ---- response cache -------------------------------------------------------

const CACHE_MAX = 300;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const cache = new Map<string, { at: number; value: unknown }>();

function cacheGet(key: string): unknown | undefined {
  const hit = cache.get(key);
  if (!hit) return undefined;
  if (Date.now() - hit.at > CACHE_TTL_MS) {
    cache.delete(key);
    return undefined;
  }
  return hit.value;
}

function cacheSet(key: string, value: unknown): void {
  if (cache.size >= CACHE_MAX) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, { at: Date.now(), value });
}

// ---- structured call ------------------------------------------------------

export interface PdfInput {
  /** Raw PDF bytes, sent to the model for scanned CVs with no extractable text. */
  pdf: Buffer;
}

interface StructuredCall<S extends z.ZodType> {
  task: AiTask;
  system: string;
  /** User-turn text. Untrusted content must already be wrapped with wrapUntrusted(). */
  user: string;
  schema: S;
  attachment?: PdfInput;
}

interface GeminiResponse {
  candidates?: { finishReason?: string; content?: { parts?: { text?: string }[] } }[];
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
}

/** One structured request to the Gemini REST API. Returns the parsed JSON, not yet validated. */
async function geminiStructured(call: StructuredCall<z.ZodType>): Promise<unknown> {
  const parts: Record<string, unknown>[] = [];
  if (call.attachment) {
    parts.push({ inlineData: { mimeType: "application/pdf", data: call.attachment.pdf.toString("base64") } });
  }
  parts.push({ text: call.user });

  const { $schema: _ignored, ...jsonSchema } = z.toJSONSchema(call.schema) as Record<string, unknown>;
  void _ignored;
  const started = Date.now();
  const deadline = AbortSignal.timeout(call.task === "parse" && !call.attachment ? PARSE_TIMEOUT_MS : TIMEOUT_MS);
  const requestBody = JSON.stringify({
    systemInstruction: { parts: [{ text: call.system }] },
    contents: [{ role: "user", parts }],
    generationConfig: {
      maxOutputTokens: MAX_OUTPUT_TOKENS,
      responseMimeType: "application/json",
      responseJsonSchema: jsonSchema,
    },
  });
  let response: Response | undefined;
  let usedModel = GEMINI_MODEL;
  for (const name of GEMINI_MODELS) {
    usedModel = name;
    try {
      response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${name}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY ?? "" },
        body: requestBody,
        signal: deadline,
      });
    } catch (error) {
      console.error("ai call failed", { task: call.task, model: name, type: error instanceof Error ? error.name : "unknown" });
      throw new AiError("unavailable", "The AI service could not be reached.");
    }
    if (response.ok || ![404, 429, 503].includes(response.status)) break;
  }
  if (!response || response.status === 429) throw new AiError("rate_limited", "The AI service is busy.");
  if (!response.ok) {
    console.error("ai call failed", { task: call.task, model: usedModel, status: response.status });
    throw new AiError("unavailable", "The AI service returned an error.");
  }

  const body = (await response.json()) as GeminiResponse;
  const candidate = body.candidates?.[0];
  console.info("ai call", {
    task: call.task,
    model: usedModel,
    ms: Date.now() - started,
    input_tokens: body.usageMetadata?.promptTokenCount ?? 0,
    output_tokens: body.usageMetadata?.candidatesTokenCount ?? 0,
    stop_reason: candidate?.finishReason,
  });
  if (candidate?.finishReason === "MAX_TOKENS") throw new AiError("truncated", "The AI response was cut off.");
  const text = candidate?.content?.parts?.map((part) => part.text ?? "").join("");
  if (!text) throw new AiError("refused", "The AI declined this request.");
  try {
    return JSON.parse(text);
  } catch {
    throw new AiError("invalid_output", "The AI response did not match the expected format.");
  }
}

/**
 * One request that must return JSON matching `schema`.
 * Output is constrained by the API and then validated again here.
 * Logs token usage for cost tracking; never logs prompt or response content.
 */
export async function runStructured<S extends z.ZodType>(call: StructuredCall<S>): Promise<z.output<S>> {
  const useGemini = provider() === "gemini";
  const model = useGemini ? GEMINI_MODEL : MODELS[call.task];
  const key = createHash("sha256")
    .update([PROMPT_VERSION, call.task, model, call.system, call.user].join("\u0000"))
    .update(call.attachment?.pdf ?? "")
    .digest("hex");

  const cached = cacheGet(key);
  if (cached !== undefined) {
    console.info("ai call", { task: call.task, model, cached: true });
    return cached as z.output<S>;
  }

  if (useGemini) {
    const validated = call.schema.safeParse(await geminiStructured(call));
    if (!validated.success) throw new AiError("invalid_output", "The AI response did not match the expected format.");
    cacheSet(key, validated.data);
    return validated.data;
  }

  const content: Anthropic.ContentBlockParam[] = [];
  if (call.attachment) {
    content.push({
      type: "document",
      source: { type: "base64", media_type: "application/pdf", data: call.attachment.pdf.toString("base64") },
    });
  }
  content.push({ type: "text", text: call.user });

  const started = Date.now();
  let response;
  try {
    response = await getClient().messages.parse({
      model,
      max_tokens: MAX_OUTPUT_TOKENS,
      // The system prompt is identical on every call for a task, so it is cached.
      system: [{ type: "text", text: call.system, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content }],
      output_config: { effort: EFFORT[call.task], format: zodOutputFormat(call.schema) },
    });
  } catch (error) {
    if (error instanceof AiError) throw error;
    if (error instanceof Anthropic.RateLimitError) {
      throw new AiError("rate_limited", "The AI service is busy.");
    }
    if (error instanceof Anthropic.APIError) {
      console.error("ai call failed", { task: call.task, model, status: error.status, type: error.name });
      throw new AiError("unavailable", "The AI service returned an error.");
    }
    console.error("ai call failed", { task: call.task, model, type: error instanceof Error ? error.name : "unknown" });
    throw new AiError("unavailable", "The AI service could not be reached.");
  }

  const { usage } = response;
  console.info("ai call", {
    task: call.task,
    model,
    ms: Date.now() - started,
    input_tokens: usage.input_tokens,
    output_tokens: usage.output_tokens,
    cache_read_input_tokens: usage.cache_read_input_tokens ?? 0,
    cache_creation_input_tokens: usage.cache_creation_input_tokens ?? 0,
    stop_reason: response.stop_reason,
  });

  if (response.stop_reason === "refusal") throw new AiError("refused", "The AI declined this request.");
  if (response.stop_reason === "max_tokens") throw new AiError("truncated", "The AI response was cut off.");

  // parsed_output is null when the text did not match the schema; validate again regardless.
  const validated = call.schema.safeParse(response.parsed_output);
  if (!validated.success) throw new AiError("invalid_output", "The AI response did not match the expected format.");

  cacheSet(key, validated.data);
  return validated.data;
}

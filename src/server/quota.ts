import { createHash } from "node:crypto";

/**
 * Fair-use limit for AI features. The service is free, and each AI request
 * costs money, so each visitor gets a daily allowance. Non-AI features are
 * never limited here.
 *
 * QuotaStore is an interface so the in-memory store used in development can
 * be replaced by the database-backed UsageQuota table without touching callers.
 */

export interface QuotaStore {
  /** Adds one use for `key` on `day` and returns the new total. */
  increment(key: string, day: string): Promise<number>;
  get(key: string, day: string): Promise<number>;
}

class MemoryQuotaStore implements QuotaStore {
  private readonly counts = new Map<string, number>();
  private day = "";

  private roll(day: string): void {
    if (day !== this.day) {
      this.counts.clear();
      this.day = day;
    }
  }

  async increment(key: string, day: string): Promise<number> {
    this.roll(day);
    const next = (this.counts.get(key) ?? 0) + 1;
    this.counts.set(key, next);
    return next;
  }

  async get(key: string, day: string): Promise<number> {
    this.roll(day);
    return this.counts.get(key) ?? 0;
  }
}

let store: QuotaStore = new MemoryQuotaStore();

export function setQuotaStore(next: QuotaStore): void {
  store = next;
}

export function dailyLimit(): number {
  const parsed = Number(process.env.AI_DAILY_LIMIT ?? 8);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 8;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Identifies the caller for quota purposes. Signed-in users are keyed by id;
 * guests by a salted hash of their IP address, so raw addresses are not stored.
 */
export function quotaKey(request: Request, userId?: string): string {
  if (userId) return `user:${userId}`;
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || request.headers.get("x-real-ip") || "unknown";
  const salt = process.env.QUOTA_SALT ?? "buildcv";
  return `ip:${createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32)}`;
}

export interface QuotaStatus {
  allowed: boolean;
  used: number;
  limit: number;
}

export async function peekQuota(key: string): Promise<QuotaStatus> {
  const limit = dailyLimit();
  const used = await store.get(key, today());
  return { allowed: used < limit, used, limit };
}

/** Uses one unit of today's allowance if any is left. */
export async function consumeQuota(key: string): Promise<QuotaStatus> {
  const limit = dailyLimit();
  const day = today();
  if ((await store.get(key, day)) >= limit) return { allowed: false, used: limit, limit };
  const used = await store.increment(key, day);
  return { allowed: used <= limit, used: Math.min(used, limit), limit };
}

export const QUOTA_MESSAGE =
  "You have used today's free AI rewrites. They reset tomorrow. The builder, scoring and downloads still work in the meantime.";

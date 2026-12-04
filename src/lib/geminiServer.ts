import { GoogleGenAI } from "@google/genai";

/**
 * Server-only Gemini client factory.
 *
 * `GEMINI_API_KEY` is read from the environment and never exposed to the
 * browser. Callers should catch `MISSING_GEMINI_API_KEY` and turn it into a
 * helpful setup message.
 */
export function getServerGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    throw new Error("MISSING_GEMINI_API_KEY");
  }
  return new GoogleGenAI({ apiKey });
}

/**
 * Model shared by every Gemini route. Overridable so a renamed or retired
 * model ID can be swapped without touching code.
 */
export const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || "gemini-3.8-flash";

export function isRateLimitError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const record = err as Record<string, unknown>;
  if (record.status === 429 || record.code === 429) return true;
  const msg = String(record.message ?? "").toLowerCase();
  return (
    msg.includes("429") ||
    msg.includes("resource_exhausted") ||
    msg.includes("rate limit") ||
    msg.includes("quota")
  );
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function withRateLimitRetry<T>(
  operation: () => Promise<T>,
  maxRetries = 3
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (err) {
      lastError = err;
      if (!isRateLimitError(err) || attempt === maxRetries) {
        throw err;
      }
      const backoffMs = 1000 * Math.pow(2, attempt) + Math.floor(Math.random() * 250);
      await sleep(backoffMs);
    }
  }
  throw lastError;
}

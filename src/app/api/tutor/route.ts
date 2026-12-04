import { NextRequest } from "next/server";
import { GoogleGenAI } from "@google/genai";
import type { Content, Part } from "@google/genai";
import {
  executeCalculatorTool,
  TUTOR_FUNCTION_DECLARATIONS,
} from "@/lib/geminiTools";

export const runtime = "nodejs";

const BASE_SYSTEM_INSTRUCTION =
  "You are EngiVerse AI, a patient engineering tutor for diploma and B.Tech students. Explain step by step, from beginner to intermediate level depending on the student's chosen level. Use simple analogies and a short worked example. Never compute numbers yourself: always call the provided calculator functions for any calculation, then explain the returned result in plain language. Reply in the language the student selects. Keep answers concise and well structured.";

interface IncomingHistoryItem {
  role: "user" | "assistant";
  content: string;
}

interface TutorRequestBody {
  message?: string;
  history?: IncomingHistoryItem[];
  level?: "Beginner" | "Intermediate";
  language?: "English" | "Hindi" | "Marathi";
  context?: {
    route?: string;
    track?: string;
    toolName?: string;
  };
}

function isRateLimitError(err: unknown): boolean {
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

async function withRateLimitRetry<T>(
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

export async function POST(req: NextRequest) {
  const encoder = new TextEncoder();

  const sendLine = (
    controller: ReadableStreamDefaultController<Uint8Array>,
    payload: Record<string, unknown>
  ) => {
    controller.enqueue(encoder.encode(`${JSON.stringify(payload)}\n`));
  };

  let body: TutorRequestBody;
  try {
    body = (await req.json()) as TutorRequestBody;
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body." }), {
      status: 400,
    });
  }

  const message = body.message?.trim();
  if (!message) {
    return new Response(JSON.stringify({ error: "Message is required." }), {
      status: 400,
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    return new Response(
      JSON.stringify({
        error:
          "GEMINI_API_KEY is not configured on the server. Add it to .env.local and restart the dev server.",
      }),
      { status: 500 }
    );
  }

  const level = body.level ?? "Beginner";
  const language = body.language ?? "English";
  const track = body.context?.track || "electronics";
  const toolName = body.context?.toolName || "EngiVerse Lab";
  const route = body.context?.route || "/";

  const systemInstruction = `${BASE_SYSTEM_INSTRUCTION}

Student Settings & Context:
- Chosen Level: ${level}
- Chosen Language: ${language} (always reply in ${language})
- Active Engineering Track: ${track}
- Active Tool / Page: ${toolName} (${route})`;

  const ai = new GoogleGenAI({ apiKey });

  // Model is overridable so a renamed/retired model ID can be swapped without a code change.
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.8-flash";

  // Build Content[] conversation history
  const contents: Content[] = (body.history ?? [])
    .filter((h) => h.content?.trim())
    .slice(-10)
    .map((h) => ({
      role: h.role === "assistant" ? "model" : "user",
      parts: [{ text: h.content }],
    }));

  contents.push({
    role: "user",
    parts: [{ text: message }],
  });

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const MAX_TOOL_ROUNDS = 4;

        for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
          const responseStream = await withRateLimitRetry(() =>
            ai.models.generateContentStream({
              model,
              contents,
              config: {
                systemInstruction,
                temperature: 0.4,
                tools: [{ functionDeclarations: TUTOR_FUNCTION_DECLARATIONS }],
              },
            })
          );

          const modelParts: Part[] = [];
          const functionCallsToRun: Array<{
            name: string;
            args: Record<string, unknown>;
          }> = [];

          for await (const chunk of responseStream) {
            // Preserve full candidate parts (including thoughtSignature & functionCall)
            const parts = chunk.candidates?.[0]?.content?.parts ?? [];

            for (const part of parts) {
              // Stream text deltas immediately as the model writes them
              if (typeof part.text === "string" && part.text && !part.thought) {
                sendLine(controller, { type: "text", delta: part.text });
              }
              modelParts.push(part);
              if (part.functionCall?.name) {
                functionCallsToRun.push({
                  name: part.functionCall.name,
                  args: (part.functionCall.args ?? {}) as Record<string, unknown>,
                });
              }
            }
          }

          // No function calls requested -> we are done!
          if (functionCallsToRun.length === 0) {
            break;
          }

          // Append the model's functionCall turn
          contents.push({
            role: "model",
            parts: modelParts,
          });

          // Execute each requested calculator tool on the server & notify UI
          const functionResponseParts: Part[] = [];
          for (const call of functionCallsToRun) {
            const result = executeCalculatorTool(call.name, call.args);

            sendLine(controller, {
              type: "tool_call",
              id: `tc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              name: call.name,
              args: call.args,
              result,
            });

            functionResponseParts.push({
              functionResponse: {
                name: call.name,
                response: result,
              },
            });
          }

          // Send function responses back to Gemini so it explains the result in plain language
          contents.push({
            role: "user",
            parts: functionResponseParts,
          });
        }

        sendLine(controller, { type: "done" });
      } catch (err) {
        console.error("Gemini streaming tutor error:", err);
        const friendly = isRateLimitError(err)
          ? "The AI Tutor hit a rate limit (429) even after 3 retries. Please wait a few seconds and try again."
          : "Sorry, something went wrong while talking to Gemini. Please try again.";
        sendLine(controller, { type: "error", message: friendly });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}

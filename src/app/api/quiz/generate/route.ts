import { NextRequest, NextResponse } from "next/server";
import {
  GEMINI_MODEL,
  getServerGeminiClient,
  isRateLimitError,
  withRateLimitRetry,
} from "@/lib/geminiServer";

export const runtime = "nodejs";

export interface GeneratedQuizQuestion {
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

const QUIZ_JSON_SCHEMA = {
  type: "array",
  minItems: 5,
  maxItems: 5,
  items: {
    type: "object",
    properties: {
      question: {
        type: "string",
        description: "Clear engineering multiple-choice question.",
      },
      options: {
        type: "array",
        items: { type: "string" },
        minItems: 4,
        maxItems: 4,
        description: "Exactly 4 answer choices.",
      },
      correctIndex: {
        type: "integer",
        minimum: 0,
        maximum: 3,
        description: "Zero-based index (0 to 3) of the correct option.",
      },
      explanation: {
        type: "string",
        description: "Concise, plain-language explanation of why the answer is right.",
      },
    },
    required: ["question", "options", "correctIndex", "explanation"],
  },
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      topic?: string;
      level?: "Beginner" | "Intermediate";
      language?: "English" | "Hindi" | "Marathi";
      track?: string;
    };

    const topic = body.topic?.trim() || "Electronics and Computer Science Basics";
    const level = body.level || "Beginner";
    const language = body.language || "English";
    const track = body.track || "electronics";

    const ai = getServerGeminiClient();

    const prompt = `Generate exactly 5 multiple-choice engineering questions for diploma / B.Tech students.
Topic: ${topic}
Track: ${track}
Difficulty Level: ${level}
Language: ${language} (write all questions, options, and explanations in ${language})

Make questions practical and accurate, with 4 plausible options per question and a clear explanation.`;

    const response = await withRateLimitRetry(() =>
      ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          temperature: 0.4,
          responseMimeType: "application/json",
          responseJsonSchema: QUIZ_JSON_SCHEMA,
        },
      })
    );

    const parsed = JSON.parse(response.text || "[]") as unknown[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return NextResponse.json(
        { error: "Gemini returned an empty quiz. Please try again." },
        { status: 502 }
      );
    }

    const questions: GeneratedQuizQuestion[] = parsed.slice(0, 5).map((item) => {
      const q = item as Record<string, unknown>;
      const rawOpts = Array.isArray(q.options)
        ? q.options.map((o) => String(o))
        : ["Option A", "Option B", "Option C", "Option D"];
      while (rawOpts.length < 4) rawOpts.push("None of the above");

      const idx = Number(q.correctIndex);
      const safeIndex = Number.isInteger(idx) && idx >= 0 && idx <= 3 ? idx : 0;

      return {
        question: String(q.question || ""),
        options: [rawOpts[0], rawOpts[1], rawOpts[2], rawOpts[3]],
        correctIndex: safeIndex,
        explanation: String(q.explanation || ""),
      };
    });

    return NextResponse.json({ topic, level, language, questions });
  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }
    if (err instanceof Error && err.message === "MISSING_GEMINI_API_KEY") {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured on the server." },
        { status: 500 }
      );
    }
    if (isRateLimitError(err)) {
      return NextResponse.json(
        {
          error:
            "Rate limit (429) reached after retries. Please wait a few seconds and try again.",
        },
        { status: 429 }
      );
    }
    console.error("Quiz generate error:", err);
    return NextResponse.json(
      { error: "Failed to generate quiz questions." },
      { status: 500 }
    );
  }
}

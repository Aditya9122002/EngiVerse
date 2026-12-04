import { NextRequest, NextResponse } from "next/server";
import {
  GEMINI_MODEL,
  getServerGeminiClient,
  isRateLimitError,
  withRateLimitRetry,
} from "@/lib/geminiServer";

export const runtime = "nodejs";

export interface RecommendedTopic {
  topic: string;
  reason: string;
  suggestedPractice: string;
}

const RECOMMENDATIONS_SCHEMA = {
  type: "array",
  minItems: 3,
  maxItems: 4,
  items: {
    type: "object",
    properties: {
      topic: { type: "string" },
      reason: { type: "string" },
      suggestedPractice: { type: "string" },
    },
    required: ["topic", "reason", "suggestedPractice"],
  },
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      topicsStudied?: string[];
      calculatorsUsed?: string[];
      mistakes?: Array<{ topic: string; question: string; correctAnswer: string }>;
      language?: "English" | "Hindi" | "Marathi";
      level?: "Beginner" | "Intermediate";
    };

    const mistakes = body.mistakes ?? [];
    const topicsStudied = body.topicsStudied ?? [];
    const calculatorsUsed = body.calculatorsUsed ?? [];
    const language = body.language || "English";
    const level = body.level || "Beginner";

    const ai = getServerGeminiClient();

    const prompt = `Based on this diploma/B.Tech engineering student's progress, recommend 3 to 4 focused next topics in ${language} at ${level} level.
Topics studied so far: ${topicsStudied.join(", ") || "None yet"}
Calculators used: ${calculatorsUsed.join(", ") || "None yet"}
Recent mistakes:
${
  mistakes.length
    ? mistakes
        .slice(0, 10)
        .map(
          (m, i) =>
            `${i + 1}. [${m.topic}] ${m.question} (Correct: ${m.correctAnswer})`
        )
        .join("\n")
    : "No mistakes recorded yet — suggest progressive next topics in Electronics and Computer Science."
}

For each recommended topic, explain briefly why it helps fix their weak areas and suggest a practical calculator/lab exercise.`;

    const response = await withRateLimitRetry(() =>
      ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          temperature: 0.4,
          responseMimeType: "application/json",
          responseJsonSchema: RECOMMENDATIONS_SCHEMA,
        },
      })
    );

    const parsed = JSON.parse(response.text || "[]") as unknown;
    const recommendations = (Array.isArray(parsed) ? parsed : [])
      .map((item) => {
        const rec = item as Record<string, unknown>;
        return {
          topic: String(rec.topic || "").trim(),
          reason: String(rec.reason || "").trim(),
          suggestedPractice: String(rec.suggestedPractice || "").trim(),
        };
      })
      .filter((rec) => rec.topic.length > 0)
      .slice(0, 4);

    if (recommendations.length === 0) {
      return NextResponse.json(
        { error: "Gemini returned no recommendations. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ recommendations });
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
            "Rate limit (429) reached. Please try refreshing recommendations shortly.",
        },
        { status: 429 }
      );
    }
    console.error("Recommendations error:", err);
    return NextResponse.json(
      { error: "Failed to generate recommendations." },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import {
  GEMINI_MODEL,
  getServerGeminiClient,
  isRateLimitError,
  withRateLimitRetry,
} from "@/lib/geminiServer";

export const runtime = "nodejs";

interface MistakePayload {
  question: string;
  selectedAnswer: string;
  correctAnswer: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      topic?: string;
      level?: "Beginner" | "Intermediate";
      language?: "English" | "Hindi" | "Marathi";
      score?: number;
      total?: number;
      mistakes?: MistakePayload[];
    };

    const topic = body.topic || "Engineering";
    const level = body.level || "Beginner";
    const language = body.language || "English";
    const score = body.score ?? 0;
    const total = body.total ?? 5;
    const mistakes = body.mistakes ?? [];

    const ai = getServerGeminiClient();

    const mistakesText =
      mistakes.length === 0
        ? "None! The student answered every question correctly."
        : mistakes
            .map(
              (m, i) =>
                `${i + 1}. Question: ${m.question}\n   Student picked: ${m.selectedAnswer}\n   Correct answer: ${m.correctAnswer}`
            )
            .join("\n");

    const prompt = `You are EngiVerse AI, a patient engineering tutor for diploma and B.Tech students.
Write a short (3-5 sentences), encouraging quiz evaluation in ${language}.
Topic: ${topic}
Level: ${level}
Score: ${score} out of ${total}

Wrongly answered questions:
${mistakesText}

Explicitly name the engineering concepts behind the questions the student got wrong (or praise full mastery if there are zero mistakes), and suggest one quick practical step to strengthen understanding.`;

    const response = await withRateLimitRetry(() =>
      ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: { temperature: 0.5 },
      })
    );

    return NextResponse.json({
      evaluation: response.text?.trim() || "Great effort completing the quiz!",
    });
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
            "Rate limit reached while generating feedback. Your score was still saved!",
        },
        { status: 429 }
      );
    }
    console.error("Quiz evaluation error:", err);
    return NextResponse.json(
      { error: "Could not generate evaluation." },
      { status: 500 }
    );
  }
}

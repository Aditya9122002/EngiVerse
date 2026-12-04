"use client";

import React, { useState } from "react";
import { RotateCcw } from "lucide-react";
import { QUIZ_QUESTIONS } from "@/lib/quizData";
import { useProgress } from "@/components/ProgressProvider";

export default function QuizPage() {
  const { recordQuizAttempt } = useProgress();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const score = QUIZ_QUESTIONS.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );

  const allAnswered = Object.keys(answers).length === QUIZ_QUESTIONS.length;

  const handleSubmit = () => {
    if (!allAnswered || submitted) return;
    setSubmitted(true);
    recordQuizAttempt(score, QUIZ_QUESTIONS.length);
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Practice Quiz</h1>
        <p className="mt-1 text-sm text-slate-600">
          Test your practical understanding across Electronics and Computer Science.
        </p>
      </div>

      {submitted && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4">
          <div>
            <p className="text-sm font-semibold text-blue-800">
              Score: {score} / {QUIZ_QUESTIONS.length} (
              {Math.round((score / QUIZ_QUESTIONS.length) * 100)}%)
            </p>
            <p className="text-xs text-blue-700">Saved to your local Progress Report.</p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <RotateCcw className="h-4 w-4" />
            Try Again
          </button>
        </div>
      )}

      <div className="space-y-4">
        {QUIZ_QUESTIONS.map((q, idx) => {
          const picked = answers[q.id];
          return (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                Q{idx + 1} · {q.track}
              </span>
              <h2 className="mt-2 text-base font-bold text-slate-900">{q.question}</h2>

              <div className="mt-3 space-y-2">
                {q.options.map((opt, optIdx) => {
                  const isPicked = picked === optIdx;
                  const isCorrect = q.correctIndex === optIdx;

                  let style = "border-slate-200 bg-white text-slate-800 hover:bg-slate-50";
                  if (submitted) {
                    if (isCorrect) style = "border-emerald-500 bg-emerald-50 text-emerald-900";
                    else if (isPicked) style = "border-rose-400 bg-rose-50 text-rose-900";
                  } else if (isPicked) {
                    style = "border-blue-600 bg-blue-50 text-blue-900";
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={`flex min-h-[44px] w-full items-center rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                  <strong>Explanation:</strong> {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {!submitted && (
        <button
          type="button"
          disabled={!allAnswered}
          onClick={handleSubmit}
          className="min-h-[48px] w-full rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-40"
        >
          {allAnswered ? "Submit Quiz" : "Answer all 5 questions to submit"}
        </button>
      )}
    </div>
  );
}

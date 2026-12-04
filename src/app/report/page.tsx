"use client";

import React from "react";
import { Trash2 } from "lucide-react";
import { useProgress } from "@/components/ProgressProvider";
import { CALCULATOR_LINKS } from "@/lib/tracks";
import { LESSONS } from "@/lib/lessons";

export default function ReportPage() {
  const { progress, resetAll } = useProgress();

  const totalCalculations = Object.values(progress.calculationCounts).reduce(
    (sum, n) => sum + n,
    0
  );

  const bestQuiz = progress.quizAttempts.reduce(
    (best, item) => Math.max(best, Math.round((item.score / item.total) * 100)),
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Learning Report</h1>
          <p className="mt-1 text-sm text-slate-600">
            Stored locally in your browser (`localStorage`). No external database used.
          </p>
        </div>
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
        >
          <Trash2 className="h-4 w-4" />
          Reset Progress
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500 uppercase">Lessons Read</p>
          <p className="mt-1 text-2xl font-bold text-blue-600">
            {progress.completedLessons.length} / {LESSONS.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500 uppercase">Calculations Run</p>
          <p className="mt-1 text-2xl font-bold text-blue-600">{totalCalculations}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500 uppercase">Best Quiz Score</p>
          <p className="mt-1 text-2xl font-bold text-blue-600">
            {progress.quizAttempts.length ? `${bestQuiz}%` : "—"}
          </p>
        </div>
      </div>

      {/* Tool Breakdown */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-bold text-slate-900">Calculator Activity</h2>
        <div className="mt-3 space-y-2.5">
          {CALCULATOR_LINKS.map((tool) => {
            const count = progress.calculationCounts[tool.id] || 0;
            const visited = progress.visitedTools.includes(tool.id);
            return (
              <div
                key={tool.id}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm"
              >
                <span className="font-medium text-slate-800">{tool.title}</span>
                <span className="text-xs font-semibold text-slate-600">
                  {count} runs {visited ? "• Explored" : ""}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quiz History */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-bold text-slate-900">Recent Quiz Attempts</h2>
        {progress.quizAttempts.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">
            No quizzes completed yet. Head over to the Quiz tab to practice!
          </p>
        ) : (
          <div className="mt-3 space-y-2">
            {progress.quizAttempts.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm"
              >
                <span className="font-semibold text-slate-800">
                  {a.score} / {a.total} ({Math.round((a.score / a.total) * 100)}%)
                </span>
                <span className="text-xs text-slate-500">
                  {new Date(a.timestamp).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

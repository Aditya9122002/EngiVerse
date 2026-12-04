"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Circle } from "lucide-react";
import { LESSONS } from "@/lib/lessons";
import { useProgress } from "@/components/ProgressProvider";

export default function LearnPage() {
  const { progress, toggleLessonCompleted } = useProgress();
  const [filter, setFilter] = useState<"all" | "electronics" | "computer-science">("all");

  const filtered = LESSONS.filter((l) => filter === "all" || l.track === filter);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Concept Lessons</h1>
        <p className="mt-1 text-sm text-slate-600">
          Build intuition first, then jump straight into the calculator to experiment.
        </p>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: "all", label: "All Tracks" },
          { key: "electronics", label: "Electronics" },
          { key: "computer-science", label: "Computer Science" },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key as typeof filter)}
            className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold transition ${
              filter === tab.key
                ? "bg-blue-600 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.map((lesson) => {
          const done = progress.completedLessons.includes(lesson.id);
          return (
            <article
              key={lesson.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 uppercase">
                    {lesson.track === "electronics" ? "Electronics" : "Computer Science"}
                  </span>
                  <h2 className="mt-2 text-lg font-bold text-slate-900">{lesson.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => toggleLessonCompleted(lesson.id)}
                  className={`flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    done
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {done ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Done
                    </>
                  ) : (
                    <>
                      <Circle className="h-4 w-4" />
                      Mark Read
                    </>
                  )}
                </button>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {lesson.summary}
              </p>

              <div className="mt-3 rounded-xl bg-slate-50 p-3 font-mono text-xs text-slate-800 break-words">
                {lesson.formulaOrRule}
              </div>

              <p className="mt-3 text-xs text-slate-600">
                <strong className="text-slate-800">Key takeaway:</strong> {lesson.keyTakeaway}
              </p>

              <div className="mt-4">
                <Link
                  href={lesson.calculatorHref}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  {lesson.calculatorLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

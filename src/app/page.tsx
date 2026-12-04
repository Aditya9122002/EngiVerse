import React from "react";
import { ArrowRight } from "lucide-react";
import { TrackPicker } from "@/components/TrackPicker";

const LEARNING_FLOW = ["Learn", "Calculate", "Experiment", "Understand", "Practice"];

export default function HomePage() {
  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-600 to-blue-700 p-5 text-white shadow-sm sm:p-6">
        <p className="text-xs font-semibold tracking-wider text-blue-100 uppercase">
          Interactive Engineering Learning Lab
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          EngiVerse AI
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-blue-50 sm:text-base">
          From engineering concepts to practical understanding, powered by Gemini.
        </p>

        {/* Learning Flow */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 rounded-xl bg-white/15 p-3">
          {LEARNING_FLOW.map((step, idx) => (
            <React.Fragment key={step}>
              <span className="rounded-lg bg-white/20 px-2.5 py-1 text-xs font-semibold text-white">
                {step}
              </span>
              {idx < LEARNING_FLOW.length - 1 && (
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-blue-100" />
              )}
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* Track Picker */}
      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Choose Your Engineering Track</h2>
          <p className="text-sm text-slate-600">
            Pick a discipline to explore tools, formulas, and guided practice.
          </p>
        </div>
        <TrackPicker />
      </section>
    </div>
  );
}

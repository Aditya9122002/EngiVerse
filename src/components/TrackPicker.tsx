"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BrainCircuit,
  Building2,
  Cog,
  Cpu,
  Sparkles,
  Terminal,
} from "lucide-react";
import { TRACKS, TrackId, CALCULATOR_LINKS } from "@/lib/tracks";
import { useProgress } from "./ProgressProvider";
import { useTutor } from "./TutorContext";

const TRACK_ICONS: Record<TrackId, React.ComponentType<{ className?: string }>> = {
  electronics: Cpu,
  "computer-science": Terminal,
  mechanical: Cog,
  civil: Building2,
  "ai-ml": BrainCircuit,
};

export function TrackPicker() {
  const { progress, setSelectedTrack } = useProgress();
  const { askTutorFromPage, isStreaming } = useTutor();

  const activeTrack = TRACKS.find((t) => t.id === progress.selectedTrack) || TRACKS[0];
  const activeTools = CALCULATOR_LINKS.filter((c) => c.track === activeTrack.id);

  return (
    <div className="space-y-6">
      {/* 5 Track Cards (Single column on 375px phone, 2-col on larger screens) */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {TRACKS.map((track) => {
          const Icon = TRACK_ICONS[track.id];
          const isSelected = progress.selectedTrack === track.id;

          return (
            <button
              key={track.id}
              type="button"
              onClick={() => setSelectedTrack(track.id)}
              className={`flex w-full flex-col items-start rounded-2xl border p-4 text-left transition ${
                isSelected
                  ? "border-blue-600 bg-white ring-2 ring-blue-100 shadow-sm"
                  : "border-slate-200 bg-white hover:border-blue-300"
              }`}
            >
              <div className="flex w-full items-start justify-between gap-2">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${track.accentBg} ${track.accentText}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                {track.available ? (
                  <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                    {isSelected ? "Selected" : "Active Track"}
                  </span>
                ) : (
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                    Coming soon
                  </span>
                )}
              </div>

              <h3 className="mt-3 text-base font-bold text-slate-900">{track.name}</h3>
              <p className="mt-1 text-sm text-slate-600">{track.shortDesc}</p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {track.exampleTools.map((tool) => (
                  <span
                    key={tool}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Track Action Panel */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        {activeTrack.available ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold tracking-wide text-blue-600 uppercase">
                  Active Workspace
                </p>
                <h3 className="text-lg font-bold text-slate-900">
                  {activeTrack.name} Tools
                </h3>
              </div>
              <Link
                href="/learn"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
              >
                Read Concepts
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Electronics Quick-Start Chip */}
            {activeTrack.id === "electronics" && (
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-blue-100 bg-blue-50/60 p-3">
                <span className="text-xs font-semibold text-blue-800">Quick-start:</span>
                <button
                  type="button"
                  disabled={isStreaming}
                  onClick={() =>
                    askTutorFromPage(
                      "Teach me CRC-16 from beginner to intermediate level"
                    )
                  }
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-blue-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-blue-700 shadow-2xs transition hover:bg-blue-600 hover:text-white disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  Teach me CRC-16 from beginner to intermediate level
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {activeTools.map((tool) => (
                <Link
                  key={tool.id}
                  href={tool.href}
                  className="flex min-h-[44px] items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 transition hover:border-blue-400 hover:bg-blue-50/40"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">{tool.title}</p>
                    <p className="mt-0.5 text-xs text-slate-600">{tool.description}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-blue-600" />
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              Coming soon
            </span>
            <h3 className="text-lg font-bold text-slate-900">
              {activeTrack.name} Lab is in Development
            </h3>
            <p className="text-sm text-slate-600">
              Planned interactive modules include{" "}
              <strong className="font-semibold text-slate-800">
                {activeTrack.exampleTools.join(" and ")}
              </strong>
              . Select <strong>Electronics</strong> or{" "}
              <strong>Computer Science</strong> above to launch live calculators now.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

import React from "react";
import Link from "next/link";
import { ArrowRight, Cpu, Terminal } from "lucide-react";
import { CALCULATOR_LINKS } from "@/lib/tracks";

export default function CalculateHubPage() {
  const electronics = CALCULATOR_LINKS.filter((c) => c.track === "electronics");
  const cs = CALCULATOR_LINKS.filter((c) => c.track === "computer-science");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Engineering Calculators</h1>
        <p className="mt-1 text-sm text-slate-600">
          Deterministic, pure TypeScript engineering labs. Select any tool to launch its dedicated page.
        </p>
      </div>

      {/* Electronics Track */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Cpu className="h-5 w-5 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">Electronics Track</h2>
        </div>
        <div className="grid grid-cols-1 gap-3.5">
          {electronics.map((tool) => (
            <Link
              key={tool.id}
              href={tool.href}
              className="flex min-h-[64px] items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-blue-400"
            >
              <div>
                <h3 className="text-base font-bold text-slate-900">{tool.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{tool.description}</p>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-blue-600" />
            </Link>
          ))}
        </div>
      </section>

      {/* Computer Science Track */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Terminal className="h-5 w-5 text-sky-600" />
          <h2 className="text-lg font-bold text-slate-900">Computer Science Track</h2>
        </div>
        <div className="grid grid-cols-1 gap-3.5">
          {cs.map((tool) => (
            <Link
              key={tool.id}
              href={tool.href}
              className="flex min-h-[64px] items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-blue-400"
            >
              <div>
                <h3 className="text-base font-bold text-slate-900">{tool.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{tool.description}</p>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-blue-600" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

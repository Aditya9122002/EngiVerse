"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Calculator,
  CheckSquare,
  Cpu,
} from "lucide-react";
import { AiTutorPanel } from "./AiTutorPanel";

const NAV_ITEMS = [
  { label: "Learn", href: "/", matchPaths: ["/", "/learn"], icon: BookOpen },
  { label: "Calculate", href: "/calculate", matchPaths: ["/calculate"], icon: Calculator },
  { label: "Quiz", href: "/quiz", matchPaths: ["/quiz"], icon: CheckSquare },
  { label: "Report", href: "/report", matchPaths: ["/report"], icon: BarChart3 },
];

function isNavActive(pathname: string, matchPaths: string[]) {
  return matchPaths.some((p) =>
    p === "/" ? pathname === "/" : pathname.startsWith(p)
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-dvh w-full max-w-full overflow-x-hidden bg-slate-50">
      {/* Desktop Left Sidebar (>= 768px) */}
      <aside className="hidden md:flex md:w-60 md:shrink-0 md:flex-col md:border-r md:border-slate-200 md:bg-white md:sticky md:top-0 md:h-dvh">
        <Link
          href="/"
          className="flex items-center gap-2.5 border-b border-slate-200 px-5 py-4"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-slate-900">
              EngiVerse AI
            </span>
            <span className="block text-[11px] font-medium text-blue-600">
              Engineering Lab
            </span>
          </div>
        </Link>

        <nav className="flex-1 space-y-1.5 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(pathname, item.matchPaths);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4 text-xs text-slate-500">
          Progress saved locally in browser storage.
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar (< 768px) */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur md:hidden">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Cpu className="h-4 w-4" />
            </div>
            <span className="text-base font-bold tracking-tight text-slate-900">
              EngiVerse AI
            </span>
          </Link>
          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
            Lab Beta
          </span>
        </header>

        <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-5 pb-28 md:px-8 md:py-8">
          {children}
        </main>
      </div>

      {/* Persistent AI Tutor (Right Panel on Laptop / Bottom Sheet on Phone) */}
      <AiTutorPanel />

      {/* Mobile Bottom Tab Bar (< 768px) */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-slate-200 bg-white md:hidden">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isNavActive(pathname, item.matchPaths);
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex min-h-[60px] flex-col items-center justify-center gap-1 text-xs font-semibold transition ${
                active ? "text-blue-600" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

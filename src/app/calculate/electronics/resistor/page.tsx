"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  decodeResistorColorCode,
  DIGIT_VALUES,
  MULTIPLIER_VALUES,
  ResistorColor,
  TOLERANCE_VALUES,
} from "@/calculators/resistorColorCode";
import { useProgress } from "@/components/ProgressProvider";

const COLOR_HEX: Record<ResistorColor, string> = {
  black: "#111827",
  brown: "#78350f",
  red: "#dc2626",
  orange: "#f97316",
  yellow: "#eab308",
  green: "#16a34a",
  blue: "#2563eb",
  violet: "#7c3aed",
  grey: "#64748b",
  white: "#f8fafc",
  gold: "#d97706",
  silver: "#cbd5e1",
  none: "#e2e8f0",
};

const DIGIT_COLORS = Object.keys(DIGIT_VALUES) as ResistorColor[];
const MULTIPLIER_COLORS = Object.keys(MULTIPLIER_VALUES) as ResistorColor[];
const TOLERANCE_COLORS = Object.keys(TOLERANCE_VALUES) as ResistorColor[];

export default function ResistorPage() {
  const { recordToolVisit, recordCalculation } = useProgress();
  const [bands, setBands] = useState<4 | 5>(4);
  const [band1, setBand1] = useState<ResistorColor>("yellow");
  const [band2, setBand2] = useState<ResistorColor>("violet");
  const [band3, setBand3] = useState<ResistorColor>("black");
  const [multiplier, setMultiplier] = useState<ResistorColor>("red");
  const [tolerance, setTolerance] = useState<ResistorColor>("gold");

  useEffect(() => {
    recordToolVisit("resistor");
  }, [recordToolVisit]);

  const result = decodeResistorColorCode({
    bands,
    band1,
    band2,
    band3,
    multiplier,
    tolerance,
  });

  const renderSelect = (
    id: string,
    label: string,
    value: ResistorColor,
    options: ResistorColor[],
    onChange: (c: ResistorColor) => void
  ) => (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-slate-800">
        {label}
      </label>
      <div className="mt-1.5 flex items-center gap-2.5">
        <span
          className="h-10 w-10 shrink-0 rounded-xl border border-slate-300"
          style={{ backgroundColor: COLOR_HEX[value] }}
          aria-hidden="true"
        />
        <select
          id={id}
          value={value}
          onChange={(e) => {
            onChange(e.target.value as ResistorColor);
            recordCalculation("resistor");
          }}
          className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm capitalize text-slate-900 focus:border-blue-500 focus:outline-none"
        >
          {options.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <Link
        href="/calculate"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        All Calculators
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-5">
        <div>
          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
            Electronics Track
          </span>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Resistor Colour Code Decoder
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Switch between 4-band and 5-band resistors and pick band colours.
          </p>
        </div>

        {/* 4-Band / 5-Band Toggle */}
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
          {([4, 5] as const).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => {
                setBands(b);
                recordCalculation("resistor");
              }}
              className={`min-h-[44px] rounded-lg text-sm font-semibold transition ${
                bands === b
                  ? "bg-white text-blue-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {b}-Band Resistor
            </button>
          ))}
        </div>

        {/* Visual Resistor Body */}
        <div className="flex items-center justify-center rounded-2xl bg-slate-50 py-6 px-3">
          <div className="h-1.5 w-10 bg-slate-400" />
          <div className="flex h-16 items-center gap-3 rounded-2xl border-2 border-amber-300 bg-amber-100 px-5 shadow-inner">
            {result.colors.map((c, idx) => (
              <div
                key={`${c}-${idx}`}
                className={`h-full w-4 border-x border-black/10 ${
                  idx === result.colors.length - 1 ? "ml-3" : ""
                }`}
                style={{ backgroundColor: COLOR_HEX[c] }}
                title={c}
              />
            ))}
          </div>
          <div className="h-1.5 w-10 bg-slate-400" />
        </div>

        {/* Colour Pickers */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {renderSelect("band1", "Band 1 (1st Digit)", band1, DIGIT_COLORS, setBand1)}
          {renderSelect("band2", "Band 2 (2nd Digit)", band2, DIGIT_COLORS, setBand2)}
          {bands === 5 &&
            renderSelect("band3", "Band 3 (3rd Digit)", band3, DIGIT_COLORS, setBand3)}
          {renderSelect("multiplier", "Multiplier", multiplier, MULTIPLIER_COLORS, setMultiplier)}
          {renderSelect("tolerance", "Tolerance", tolerance, TOLERANCE_COLORS, setTolerance)}
        </div>

        {/* Result */}
        <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-blue-700 uppercase">
                Decoded Resistance
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {result.formattedResistance}{" "}
                <span className="text-base font-semibold text-blue-700">
                  ±{result.tolerancePercent}%
                </span>
              </p>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-600">
            <strong>Tolerance Range:</strong> {result.formattedRange}
          </p>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { calculateOhmsLaw } from "@/calculators/ohmsLaw";
import { useProgress } from "@/components/ProgressProvider";

export default function OhmsLawPage() {
  const { recordToolVisit, recordCalculation } = useProgress();
  const [voltage, setVoltage] = useState("12");
  const [current, setCurrent] = useState("");
  const [resistance, setResistance] = useState("220");
  const [power, setPower] = useState("");

  useEffect(() => {
    recordToolVisit("ohms-law");
  }, [recordToolVisit]);

  const parseOpt = (v: string) => (v.trim() === "" ? undefined : Number(v));

  let result: ReturnType<typeof calculateOhmsLaw> | null = null;
  let error: string | null = null;

  try {
    result = calculateOhmsLaw({
      voltage: parseOpt(voltage),
      current: parseOpt(current),
      resistance: parseOpt(resistance),
      power: parseOpt(power),
    });
  } catch (e) {
    error = e instanceof Error ? e.message : "Invalid inputs";
  }

  const handleClear = () => {
    setVoltage("");
    setCurrent("");
    setResistance("");
    setPower("");
  };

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
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
              Electronics Track
            </span>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">
              Ohm&apos;s Law Calculator
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Enter any <strong>two</strong> values among V, I, R, and P. Leave the other two blank.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[
            { id: "voltage", label: "Voltage (V)", unit: "Volts (V)", value: voltage, setter: setVoltage },
            { id: "current", label: "Current (I)", unit: "Amps (A)", value: current, setter: setCurrent },
            { id: "resistance", label: "Resistance (R)", unit: "Ohms (Ω)", value: resistance, setter: setResistance },
            { id: "power", label: "Power (P)", unit: "Watts (W)", value: power, setter: setPower },
          ].map((field) => (
            <div key={field.id}>
              <label
                htmlFor={`ohms-${field.id}`}
                className="block text-sm font-semibold text-slate-800"
              >
                {field.label}
              </label>
              <input
                id={`ohms-${field.id}`}
                type="number"
                step="any"
                min="0"
                value={field.value}
                onChange={(e) => field.setter(e.target.value)}
                onBlur={() => recordCalculation("ohms-law")}
                placeholder={field.unit}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
          ))}
        </div>

        {error ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-800">
            {error}
          </div>
        ) : (
          result && (
            <div className="space-y-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
              <p className="text-xs font-semibold text-blue-700 uppercase">
                Solved Circuit Values
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-white p-3">
                  <span className="text-xs text-slate-500">Voltage (V)</span>
                  <p className="font-mono text-lg font-bold text-slate-900">
                    {result.voltage} V
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3">
                  <span className="text-xs text-slate-500">Current (I)</span>
                  <p className="font-mono text-lg font-bold text-slate-900">
                    {result.current} A
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3">
                  <span className="text-xs text-slate-500">Resistance (R)</span>
                  <p className="font-mono text-lg font-bold text-slate-900">
                    {result.resistance} Ω
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3">
                  <span className="text-xs text-slate-500">Power (P)</span>
                  <p className="font-mono text-lg font-bold text-slate-900">
                    {result.power} W
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-600">
                <strong>Formulas applied:</strong> {result.formulasUsed.join("  •  ")}
              </p>
            </div>
          )
        )}
      </div>
    </div>
  );
}

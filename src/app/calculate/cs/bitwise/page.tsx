"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  BitwiseInputBase,
  BitWidth,
  computeBitwiseOperations,
} from "@/calculators/bitwiseOps";
import { useProgress } from "@/components/ProgressProvider";

export default function BitwisePage() {
  const { recordToolVisit, recordCalculation } = useProgress();
  const [operandA, setOperandA] = useState("10101100");
  const [operandB, setOperandB] = useState("11110000");
  const [inputBase, setInputBase] = useState<BitwiseInputBase>(2);
  const [bitWidth, setBitWidth] = useState<BitWidth>(8);
  const [shiftAmount, setShiftAmount] = useState(2);

  useEffect(() => {
    recordToolVisit("bitwise");
  }, [recordToolVisit]);

  let result: ReturnType<typeof computeBitwiseOperations> | null = null;
  let error: string | null = null;

  try {
    result = computeBitwiseOperations({
      operandA,
      operandB,
      inputBase,
      bitWidth,
      shiftAmount,
    });
  } catch (e) {
    error = e instanceof Error ? e.message : "Invalid input";
  }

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
          <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700">
            Computer Science Track
          </span>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Bitwise Operations Lab
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Explore AND, OR, XOR, NOT, and bit shifts rendered in aligned binary.
          </p>
        </div>

        {/* Settings Row */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label
              htmlFor="bitwise-input-base"
              className="block text-xs font-semibold text-slate-700 uppercase"
            >
              Input Base
            </label>
            <select
              id="bitwise-input-base"
              value={inputBase}
              onChange={(e) => {
                const nextBase = Number(e.target.value) as BitwiseInputBase;
                setInputBase(nextBase);
                if (nextBase === 2) {
                  setOperandA("10101100");
                  setOperandB("11110000");
                } else if (nextBase === 16) {
                  setOperandA("AC");
                  setOperandB("F0");
                } else {
                  setOperandA("172");
                  setOperandB("240");
                }
                recordCalculation("bitwise");
              }}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              <option value={2}>Binary (Base 2)</option>
              <option value={10}>Decimal (Base 10)</option>
              <option value={16}>Hex (Base 16)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="bitwise-bit-width"
              className="block text-xs font-semibold text-slate-700 uppercase"
            >
              Bit Width
            </label>
            <select
              id="bitwise-bit-width"
              value={bitWidth}
              onChange={(e) => {
                setBitWidth(Number(e.target.value) as BitWidth);
                recordCalculation("bitwise");
              }}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              <option value={8}>8-bit</option>
              <option value={16}>16-bit</option>
              <option value={32}>32-bit</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="bitwise-shift"
              className="block text-xs font-semibold text-slate-700 uppercase"
            >
              Shift Bits (n)
            </label>
            <input
              id="bitwise-shift"
              type="number"
              min={0}
              max={bitWidth - 1}
              value={shiftAmount}
              onChange={(e) => {
                setShiftAmount(Number(e.target.value));
                recordCalculation("bitwise");
              }}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
            />
          </div>
        </div>

        {/* Operands */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="bitwise-operand-a"
              className="block text-sm font-semibold text-slate-800"
            >
              Operand A
            </label>
            <input
              id="bitwise-operand-a"
              type="text"
              value={operandA}
              onChange={(e) => setOperandA(e.target.value)}
              onBlur={() => recordCalculation("bitwise")}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="bitwise-operand-b"
              className="block text-sm font-semibold text-slate-800"
            >
              Operand B
            </label>
            <input
              id="bitwise-operand-b"
              type="text"
              value={operandB}
              onChange={(e) => setOperandB(e.target.value)}
              onBlur={() => recordCalculation("bitwise")}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
            {error}
          </div>
        ) : (
          result && (
            <div className="space-y-2.5">
              {[result.operandA, result.operandB, ...result.operations].map((row, idx) => (
                <div
                  key={row.label}
                  className={`rounded-xl border p-3.5 ${
                    idx < 2
                      ? "border-slate-200 bg-slate-50"
                      : "border-blue-100 bg-blue-50/50"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      {row.label}{" "}
                      <span className="font-mono text-xs font-normal text-slate-500">
                        ({row.expression})
                      </span>
                    </span>
                    <span className="font-mono text-xs font-semibold text-blue-700">
                      {row.hex} • Dec {row.decimal}
                    </span>
                  </div>
                  <p className="mt-1.5 font-mono text-xs text-slate-800 break-all sm:text-sm">
                    {row.binary}
                  </p>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}

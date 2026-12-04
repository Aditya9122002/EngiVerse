"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { calculateCrc16, Crc16Algorithm } from "@/calculators/crc16";
import { useProgress } from "@/components/ProgressProvider";

const ALGORITHMS: Crc16Algorithm[] = [
  "CRC-16/MODBUS",
  "CRC-16/CCITT-FALSE",
  "CRC-16/XMODEM",
  "CRC-16/ARC",
];

export default function CrcCalculatorPage() {
  const { recordToolVisit, recordCalculation } = useProgress();
  const [hexBytes, setHexBytes] = useState("31 32 33 34 35 36 37 38 39");
  const [algorithm, setAlgorithm] = useState<Crc16Algorithm>("CRC-16/MODBUS");

  useEffect(() => {
    recordToolVisit("crc");
  }, [recordToolVisit]);

  let result: ReturnType<typeof calculateCrc16> | null = null;
  let error: string | null = null;

  try {
    result = calculateCrc16({ hexBytes, algorithm });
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
          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
            Electronics Track
          </span>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">CRC-16 Calculator</h1>
          <p className="mt-1 text-sm text-slate-600">
            Enter hexadecimal bytes and choose an industry CRC-16 standard.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="crc-algorithm"
              className="block text-sm font-semibold text-slate-800"
            >
              Algorithm
            </label>
            <select
              id="crc-algorithm"
              value={algorithm}
              onChange={(e) => {
                setAlgorithm(e.target.value as Crc16Algorithm);
                recordCalculation("crc");
              }}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              {ALGORITHMS.map((alg) => (
                <option key={alg} value={alg}>
                  {alg}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="crc-bytes"
              className="block text-sm font-semibold text-slate-800"
            >
              Hex Bytes (space or comma separated)
            </label>
            <textarea
              id="crc-bytes"
              rows={3}
              value={hexBytes}
              onChange={(e) => setHexBytes(e.target.value)}
              onBlur={() => recordCalculation("crc")}
              placeholder="e.g. 01 03 00 00 00 0A"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setHexBytes("31 32 33 34 35 36 37 38 39");
                  recordCalculation("crc");
                }}
                className="min-h-[36px] rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                Test &quot;123456789&quot;
              </button>
              <button
                type="button"
                onClick={() => {
                  setHexBytes("01 03 00 00 00 0A");
                  recordCalculation("crc");
                }}
                className="min-h-[36px] rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                MODBUS Read Frame
              </button>
            </div>
          </div>
        </div>

        {error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
            {error}
          </div>
        ) : (
          result && (
            <div className="space-y-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-xs font-semibold text-blue-700 uppercase">
                  CRC Result ({result.algorithm})
                </span>
                <span className="font-mono text-2xl font-bold text-blue-700">
                  {result.crcHex}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 text-xs text-slate-700 sm:grid-cols-2">
                <div className="rounded-xl bg-white p-3">
                  <span className="block text-slate-500">Binary (16-bit)</span>
                  <span className="mt-0.5 block font-mono font-semibold break-all">
                    {result.crcBinary}
                  </span>
                </div>
                <div className="rounded-xl bg-white p-3">
                  <span className="block text-slate-500">Decimal / Byte Count</span>
                  <span className="mt-0.5 block font-mono font-semibold">
                    {result.crcDecimal} ({result.byteCount} bytes)
                  </span>
                </div>
                <div className="rounded-xl bg-white p-3">
                  <span className="block text-slate-500">Polynomial / Init</span>
                  <span className="mt-0.5 block font-mono font-semibold">
                    {result.polynomialHex} / {result.initHex}
                  </span>
                </div>
                <div className="rounded-xl bg-white p-3">
                  <span className="block text-slate-500">Parsed Bytes</span>
                  <span className="mt-0.5 block font-mono font-semibold break-words">
                    {result.bytesParsed.join(" ")}
                  </span>
                </div>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}

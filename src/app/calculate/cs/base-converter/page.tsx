"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { convertNumberBase, NumberBase } from "@/calculators/numberBase";
import { useProgress } from "@/components/ProgressProvider";

export default function BaseConverterPage() {
  const { recordToolVisit, recordCalculation } = useProgress();
  const [fields, setFields] = useState({
    binary: "10101100",
    octal: "254",
    decimal: "172",
    hexadecimal: "AC",
  });
  const [bitLength, setBitLength] = useState(8);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    recordToolVisit("base-converter");
  }, [recordToolVisit]);

  const handleChange = (
    key: "binary" | "octal" | "decimal" | "hexadecimal",
    fromBase: NumberBase,
    raw: string
  ) => {
    setFields((prev) => ({ ...prev, [key]: raw }));

    if (!raw.trim()) {
      setError(null);
      return;
    }

    try {
      const converted = convertNumberBase({ value: raw, fromBase });
      setFields({
        binary: key === "binary" ? raw : converted.binary,
        octal: key === "octal" ? raw : converted.octal,
        decimal: key === "decimal" ? raw : converted.decimal,
        hexadecimal: key === "hexadecimal" ? raw : converted.hexadecimal,
      });
      setBitLength(converted.bitLength);
      setError(null);
      recordCalculation("base-converter");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid input");
    }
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
        <div>
          <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700">
            Computer Science Track
          </span>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Number Base Converter
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Edit any field below—all four number systems update live.
          </p>
        </div>

        <div className="space-y-4">
          {[
            { key: "decimal" as const, base: 10 as NumberBase, label: "Decimal (Base 10)", placeholder: "e.g. 172" },
            { key: "binary" as const, base: 2 as NumberBase, label: "Binary (Base 2)", placeholder: "e.g. 10101100" },
            { key: "hexadecimal" as const, base: 16 as NumberBase, label: "Hexadecimal (Base 16)", placeholder: "e.g. AC" },
            { key: "octal" as const, base: 8 as NumberBase, label: "Octal (Base 8)", placeholder: "e.g. 254" },
          ].map((item) => (
            <div key={item.key}>
              <label
                htmlFor={`base-${item.key}`}
                className="block text-sm font-semibold text-slate-800"
              >
                {item.label}
              </label>
              <input
                id={`base-${item.key}`}
                type="text"
                value={fields[item.key]}
                onChange={(e) => handleChange(item.key, item.base, e.target.value)}
                placeholder={item.placeholder}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
          ))}
        </div>

        {error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
            {error}
          </div>
        ) : (
          <div className="rounded-xl bg-blue-50 px-4 py-3 text-xs font-semibold text-blue-800">
            Minimum unsigned bit width: {bitLength} bit{bitLength === 1 ? "" : "s"}
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { FlaskConical, Sparkles } from "lucide-react";
import { calculate_crc } from "@/calculators/crc16";
import { useTutor } from "./TutorContext";
import { useProgress } from "./ProgressProvider";

type ByteRole = "slave" | "function" | "data" | "crc-low" | "crc-high";

interface FrameByteItem {
  index: number;
  hex: string;
  decimal: number;
  binary: string;
  role: ByteRole;
  roleLabel: string;
  blockClass: string;
  barColor: string;
}

const ROLE_STYLES: Record<
  ByteRole,
  { label: string; blockClass: string; barColor: string }
> = {
  slave: {
    label: "Slave Addr",
    blockClass: "border-indigo-300 bg-indigo-50 text-indigo-900",
    barColor: "#6366f1",
  },
  function: {
    label: "Func Code",
    blockClass: "border-sky-300 bg-sky-50 text-sky-900",
    barColor: "#0ea5e9",
  },
  data: {
    label: "Data Byte",
    blockClass: "border-emerald-300 bg-emerald-50 text-emerald-900",
    barColor: "#10b981",
  },
  "crc-low": {
    label: "CRC Lo (1st)",
    blockClass: "border-amber-300 bg-amber-50 text-amber-900",
    barColor: "#f59e0b",
  },
  "crc-high": {
    label: "CRC Hi (2nd)",
    blockClass: "border-orange-300 bg-orange-50 text-orange-900",
    barColor: "#f97316",
  },
};

const FUNCTION_OPTIONS = [
  { code: "03", label: "03 — Read Holding Registers" },
  { code: "04", label: "04 — Read Input Registers" },
  { code: "06", label: "06 — Write Single Register" },
  { code: "01", label: "01 — Read Coils" },
];

export function CrcModbusExperiment() {
  const { askTutorFromPage, isStreaming } = useTutor();
  const { recordCalculation } = useProgress();

  const [slaveAddr, setSlaveAddr] = useState("01");
  const [funcCode, setFuncCode] = useState("03");
  const [dataBytesHex, setDataBytesHex] = useState("00 00 00 0A");

  const computed = useMemo(() => {
    const cleanSlave = slaveAddr.replace(/0x/gi, "").trim();
    const cleanFunc = funcCode.replace(/0x/gi, "").trim();

    if (!/^[0-9a-fA-F]{2}$/.test(cleanSlave)) {
      return { error: "Slave Address must be 1 hex byte (2 hex digits, e.g. 01)." };
    }
    if (!/^[0-9a-fA-F]{2}$/.test(cleanFunc)) {
      return { error: "Function Code must be 1 hex byte (2 hex digits, e.g. 03)." };
    }

    try {
      // Validate data bytes alone first so empty/odd data gives a clear message
      const dataOnly = calculate_crc(dataBytesHex, "CRC-16/MODBUS");
      const payloadHex = `${cleanSlave} ${cleanFunc} ${dataOnly.bytesParsed.join(" ")}`;
      const fullCrc = calculate_crc(payloadHex, "CRC-16/MODBUS");

      // Modbus RTU sends CRC Low Byte first, then High Byte
      const crcValue = fullCrc.crcDecimal;
      const crcLow = crcValue & 0xff;
      const crcHigh = (crcValue >> 8) & 0xff;
      const crcLowHex = crcLow.toString(16).toUpperCase().padStart(2, "0");
      const crcHighHex = crcHigh.toString(16).toUpperCase().padStart(2, "0");

      const makeByte = (
        index: number,
        hex: string,
        role: ByteRole,
        customLabel?: string
      ): FrameByteItem => {
        const decimal = parseInt(hex, 16);
        const style = ROLE_STYLES[role];
        return {
          index,
          hex,
          decimal,
          binary: decimal.toString(2).padStart(8, "0"),
          role,
          roleLabel: customLabel ?? style.label,
          blockClass: style.blockClass,
          barColor: style.barColor,
        };
      };

      const frameBytes: FrameByteItem[] = [
        makeByte(0, cleanSlave.toUpperCase(), "slave"),
        makeByte(1, cleanFunc.toUpperCase(), "function"),
        ...dataOnly.bytesParsed.map((hex, i) =>
          makeByte(2 + i, hex, "data", `Data ${i + 1}`)
        ),
        makeByte(2 + dataOnly.bytesParsed.length, crcLowHex, "crc-low"),
        makeByte(3 + dataOnly.bytesParsed.length, crcHighHex, "crc-high"),
      ];

      return {
        error: null,
        crcHex: fullCrc.crcHex,
        crcLowHex,
        crcHighHex,
        payloadHex,
        wireFrameHex: frameBytes.map((b) => b.hex).join(" "),
        frameBytes,
      };
    } catch (e) {
      return {
        error: e instanceof Error ? e.message : "Invalid data bytes.",
      };
    }
  }, [slaveAddr, funcCode, dataBytesHex]);

  const handleExplainFrame = () => {
    if (computed.error || !computed.wireFrameHex) return;
    recordCalculation("crc");
    const prompt = `Explain this Modbus RTU frame step by step:
- Slave Address: 0x${slaveAddr.toUpperCase()}
- Function Code: 0x${funcCode.toUpperCase()}
- Data Bytes: ${dataBytesHex.trim().toUpperCase()}
- Computed CRC-16/MODBUS: ${computed.crcHex} (transmitted low byte first: ${computed.crcLowHex} ${computed.crcHighHex})
- Full Wire Frame: ${computed.wireFrameHex}

Verify the CRC with calculate_crc on "${computed.payloadHex}" and explain what each field means and why the CRC bytes are sent low-byte first.`;

    askTutorFromPage(prompt);
  };

  return (
    <section
      id="experiment"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
            <FlaskConical className="h-3.5 w-3.5" />
            Experiment · Modbus RTU Protocol
          </div>
          <h2 className="mt-2 text-xl font-bold text-slate-900">
            Live Modbus RTU Frame Builder
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Edit the data bytes below to see how a real industrial frame wraps Slave Address,
            Function Code, Data, and a <strong>low-byte-first CRC-16/MODBUS</strong> checksum.
          </p>
        </div>
      </div>

      {/* Editable Frame Inputs */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase">
            Slave Addr (Hex)
          </label>
          <input
            type="text"
            maxLength={4}
            value={slaveAddr}
            onChange={(e) => setSlaveAddr(e.target.value)}
            placeholder="01"
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-3">
          <label className="block text-xs font-semibold text-slate-700 uppercase">
            Function Code
          </label>
          <select
            value={funcCode}
            onChange={(e) => setFuncCode(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          >
            {FUNCTION_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 uppercase">
          Editable Data Bytes (Hex)
        </label>
        <input
          type="text"
          value={dataBytesHex}
          onChange={(e) => setDataBytesHex(e.target.value)}
          onBlur={() => recordCalculation("crc")}
          placeholder="00 00 00 0A"
          className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
        />

        {/* Quick Experiment Presets */}
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setSlaveAddr("01");
              setFuncCode("03");
              setDataBytesHex("00 00 00 0A");
              recordCalculation("crc");
            }}
            className="min-h-[36px] rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
          >
            Read 10 Regs (00 00 00 0A)
          </button>
          <button
            type="button"
            onClick={() => {
              setSlaveAddr("01");
              setFuncCode("03");
              setDataBytesHex("00 00 00 0B");
              recordCalculation("crc");
            }}
            className="min-h-[36px] rounded-lg bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100"
          >
            Flip 1 Bit (00 00 00 0B)
          </button>
          <button
            type="button"
            onClick={() => {
              setSlaveAddr("01");
              setFuncCode("06");
              setDataBytesHex("00 01 01 F4");
              recordCalculation("crc");
            }}
            className="min-h-[36px] rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
          >
            Write Reg = 500 (00 01 01 F4)
          </button>
        </div>
      </div>

      {computed.error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
          {computed.error}
        </div>
      ) : (
        computed.frameBytes && (
          <>
            {/* Coloured Frame Blocks */}
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700 uppercase">
                  Transmitted Wire Frame (Low Byte First CRC)
                </span>
                <span className="font-mono text-xs font-bold text-blue-700">
                  CRC-16 = {computed.crcHex} → Sent as {computed.crcLowHex} {computed.crcHighHex}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {computed.frameBytes.map((b) => (
                  <div
                    key={`${b.index}-${b.hex}`}
                    className={`flex min-w-[68px] flex-col items-center rounded-xl border px-2.5 py-2 text-center ${b.blockClass}`}
                  >
                    <span className="text-[10px] font-semibold uppercase opacity-80">
                      {b.roleLabel}
                    </span>
                    <span className="mt-0.5 font-mono text-base font-bold">
                      {b.hex}
                    </span>
                    <span className="font-mono text-[10px] opacity-75">
                      Dec {b.decimal}
                    </span>
                  </div>
                ))}
              </div>

              {/* Compact Legend */}
              <div className="flex flex-wrap gap-3 pt-1 text-[11px] font-medium text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-indigo-500" /> Slave Address
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-sky-500" /> Function Code
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" /> Data Bytes
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-amber-500" /> CRC Low Byte
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-orange-500" /> CRC High Byte
                </span>
              </div>
            </div>

            {/* Responsive Chart of Frame Bytes */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">
                  Frame Byte Values (0–255)
                </h3>
                <span className="font-mono text-xs text-slate-500 break-all">
                  {computed.wireFrameHex}
                </span>
              </div>
              <div className="mt-3 h-52 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={computed.frameBytes}
                    margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="hex"
                      tick={{ fontSize: 11, fill: "#475569" }}
                      interval={0}
                    />
                    <YAxis
                      domain={[0, 255]}
                      ticks={[0, 64, 128, 192, 255]}
                      tick={{ fontSize: 11, fill: "#475569" }}
                    />
                    <Tooltip
                      formatter={(_value, _name, item) => {
                        const p = item.payload as FrameByteItem;
                        return [
                          `0x${p.hex} (Dec ${p.decimal}, 0b${p.binary})`,
                          p.roleLabel,
                        ];
                      }}
                      contentStyle={{
                        borderRadius: "12px",
                        borderColor: "#cbd5e1",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="decimal" radius={[6, 6, 0, 0]} maxBarSize={40}>
                      {computed.frameBytes.map((entry) => (
                        <Cell key={`cell-${entry.index}`} fill={entry.barColor} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Explain this frame button */}
            <button
              type="button"
              disabled={isStreaming}
              onClick={handleExplainFrame}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition:hover:bg-blue-700 disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              Explain this frame
            </button>
          </>
        )
      )}
    </section>
  );
}
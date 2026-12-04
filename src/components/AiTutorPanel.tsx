"use client";

import React, { useEffect, useRef, useState } from "react";
import { Bot, Calculator, Send, Sparkles, X } from "lucide-react";
import { useProgress } from "./ProgressProvider";
import { useTutor } from "./TutorContext";
import type {
  ToolCallRecord,
  TutorLanguage,
  TutorLevel,
} from "./TutorContext";

function formatToolSummary(tc: ToolCallRecord): {
  title: string;
  inputText: string;
  outputText: string;
} {
  const r = tc.result;
  switch (tc.name) {
    case "calculate_crc":
      return {
        title: "CRC-16 Calculator",
        inputText: `${tc.args.algorithm} · ${tc.args.data_hex}`,
        outputText: r.ok ? `${r.crcHex} (Dec ${r.crcDecimal})` : String(r.error),
      };
    case "ohms_law":
      return {
        title: "Ohm's Law Calculator",
        inputText: Object.entries(tc.args)
          .filter(([, v]) => v !== undefined && v !== null)
          .map(([k, v]) => `${k}=${v}`)
          .join(", "),
        outputText: r.ok
          ? `V=${r.voltage}V, I=${r.current}A, R=${r.resistance}Ω, P=${r.power}W`
          : String(r.error),
      };
    case "decode_resistor":
      return {
        title: "Resistor Colour Decoder",
        inputText: Array.isArray(tc.args.bands)
          ? tc.args.bands.join(" · ")
          : String(tc.args.bands),
        outputText: r.ok
          ? `${r.formattedResistance} ±${r.tolerancePercent}%`
          : String(r.error),
      };
    case "convert_number_base":
      return {
        title: "Number Base Converter",
        inputText: `${tc.args.value} (base ${tc.args.from_base} → base ${tc.args.to_base})`,
        outputText: r.ok ? String(r.converted_value) : String(r.error),
      };
    case "bitwise_operation": {
      const resObj = r.result as
        | { hex?: string; decimal?: number; binary?: string }
        | undefined;
      return {
        title: "Bitwise Operations Lab",
        inputText: `${tc.args.operation}(${tc.args.a}${
          tc.args.b !== undefined ? `, ${tc.args.b}` : ""
        })`,
        outputText:
          r.ok && resObj
            ? `${resObj.binary} (${resObj.hex}, Dec ${resObj.decimal})`
            : String(r.error),
      };
    }
    default:
      return {
        title: tc.name,
        inputText: JSON.stringify(tc.args),
        outputText: JSON.stringify(tc.result),
      };
  }
}

export function AiTutorPanel() {
  const { progress } = useProgress();
  const {
    messages,
    level,
    setLevel,
    language,
    setLanguage,
    mobileOpen,
    setMobileOpen,
    isStreaming,
    currentToolName,
    sendMessage,
  } = useTutor();

  const [input, setInput] = useState("");
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, mobileOpen, isStreaming]);

  const quickPrompts =
    progress.selectedTrack === "electronics"
      ? [
          "Teach me CRC-16 from beginner to intermediate level",
          "Solve Ohm's law for V=12V and R=220Ω",
          "Decode resistor yellow, violet, red, gold",
        ]
      : [
          "Convert 172 to binary and hex",
          "Explain bitwise XOR with 0b10101100 and 0b11110000",
          "Teach me CRC-16 from beginner to intermediate level",
        ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;
    const text = input;
    setInput("");
    sendMessage(text);
  };

  const renderChatBody = (isMobileSheet: boolean) => {
    // Desktop panel and mobile sheet can be mounted at once, so ids must differ
    const idPrefix = isMobileSheet ? "mobile" : "desktop";

    return (
    <div className="flex h-full flex-col bg-white">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
            <Bot className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-slate-900">EngiVerse AI Tutor</h2>
            <p className="truncate text-xs text-slate-500">
              {progress.selectedTrack} · {currentToolName}
            </p>
          </div>
        </div>
        {isMobileSheet && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close AI Tutor"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Level & Language Controls above chat */}
      <div className="grid grid-cols-2 gap-2 border-b border-slate-200 bg-slate-50/70 px-3 py-2.5">
        <div>
          <label
            htmlFor={`${idPrefix}-tutor-level`}
            className="block text-[10px] font-semibold text-slate-500 uppercase"
          >
            Level
          </label>
          <select
            id={`${idPrefix}-tutor-level`}
            value={level}
            onChange={(e) => setLevel(e.target.value as TutorLevel)}
            className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none"
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
          </select>
        </div>
        <div>
          <label
            htmlFor={`${idPrefix}-tutor-language`}
            className="block text-[10px] font-semibold text-slate-500 uppercase"
          >
            Language
          </label>
          <select
            id={`${idPrefix}-tutor-language`}
            value={language}
            onChange={(e) => setLanguage(e.target.value as TutorLanguage)}
            className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none"
          >
            <option value="English">English</option>
            <option value="Hindi">Hindi (हिन्दी)</option>
            <option value="Marathi">Marathi (मराठी)</option>
          </select>
        </div>
      </div>

      {/* Quick-Start Chips */}
      <div className="flex gap-2 overflow-x-auto border-b border-slate-100 px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-wrap md:overflow-visible">
        {quickPrompts.map((q) => (
          <button
            key={q}
            type="button"
            disabled={isStreaming}
            onClick={() => sendMessage(q)}
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-full border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100 disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Message List */}
      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((msg, index) => {
          const isLastAssistant =
            msg.role === "assistant" && index === messages.length - 1;
          const showTypingHere =
            isLastAssistant && isStreaming && !msg.content.trim();

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === "user" ? "items-end" : "items-start"
              }`}
            >
              {/* Calculator Used Cards (when Gemini invokes a tool) */}
              {msg.toolCalls && msg.toolCalls.length > 0 && (
                <div className="mb-2 w-full max-w-[92%] space-y-2">
                  {msg.toolCalls.map((tc) => {
                    const summary = formatToolSummary(tc);
                    return (
                      <div
                        key={tc.id}
                        className="rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-xs"
                      >
                        <div className="flex items-center gap-1.5 font-semibold text-blue-800">
                          <Calculator className="h-3.5 w-3.5 shrink-0" />
                          <span>Calculator used: {summary.title}</span>
                        </div>
                        <div className="mt-1.5 space-y-1 text-slate-700">
                          <p className="break-words">
                            <span className="font-semibold text-slate-900">Inputs:</span>{" "}
                            <span className="font-mono">{summary.inputText}</span>
                          </p>
                          <p className="break-words">
                            <span className="font-semibold text-slate-900">Result:</span>{" "}
                            <span className="font-mono font-semibold text-blue-700">
                              {summary.outputText}
                            </span>
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Message Bubble or Typing Indicator */}
              {showTypingHere ? (
                <div className="flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500 [animation-delay:-0.3s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500 [animation-delay:-0.15s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500" />
                </div>
              ) : (
                msg.content && (
                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words ${
                      msg.role === "user"
                        ? "bg-blue-600 text-white"
                        : msg.isError
                        ? "border border-amber-200 bg-amber-50 text-amber-900"
                        : "border border-slate-200 bg-slate-50 text-slate-800"
                    }`}
                  >
                    {msg.content}
                  </div>
                )
              )}
            </div>
          );
        })}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-slate-200 p-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask in ${language}...`}
          aria-label="Ask the AI Tutor a question"
          className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim() || isStreaming}
          aria-label="Send message"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-700 disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
    );
  };

  return (
    <>
      {/* Desktop (>= 768px) Persistent Right Panel */}
      <aside className="hidden md:flex md:w-80 lg:w-96 md:shrink-0 md:flex-col md:border-l md:border-slate-200 md:bg-white md:h-dvh md:sticky md:top-0">
        {renderChatBody(false)}
      </aside>

      {/* Mobile (< 768px) Floating Trigger */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="fixed right-4 bottom-20 z-30 flex h-12 items-center gap-2 rounded-full bg-blue-600 px-4 text-sm font-semibold text-white shadow-lg transition hover:bg-blue-700 md:hidden"
      >
        <Sparkles className="h-4 w-4" />
        AI Tutor
      </button>

      {/* Mobile (< 768px) Bottom Sheet */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-slate-900/40 md:hidden">
          <div
            className="flex-1"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="h-[82dvh] w-full overflow-hidden rounded-t-3xl bg-white shadow-2xl">
            <div className="mx-auto mt-2 h-1.5 w-12 rounded-full bg-slate-300" />
            <div className="h-[calc(82dvh-14px)]">{renderChatBody(true)}</div>
          </div>
        </div>
      )}
    </>
  );
}

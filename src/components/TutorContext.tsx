"use client";

import React, { createContext, useContext, useState } from "react";
import { usePathname } from "next/navigation";
import { useProgress } from "./ProgressProvider";

export type TutorLevel = "Beginner" | "Intermediate";
export type TutorLanguage = "English" | "Hindi" | "Marathi";

export interface ToolCallRecord {
  id: string;
  name: string;
  args: Record<string, unknown>;
  result: Record<string, unknown>;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  toolCalls?: ToolCallRecord[];
  isError?: boolean;
}

const ROUTE_TOOL_LABELS: Record<string, string> = {
  "/calculate/electronics/crc": "CRC-16 Calculator",
  "/calculate/electronics/ohms-law": "Ohm's Law Calculator",
  "/calculate/electronics/resistor": "Resistor Colour Code Decoder",
  "/calculate/cs/base-converter": "Number Base Converter",
  "/calculate/cs/bitwise": "Bitwise Operations Lab",
  "/quiz": "Practice Quiz",
  "/report": "Progress Report",
  "/learn": "Concept Lessons",
};

interface TutorContextValue {
  messages: ChatMessage[];
  level: TutorLevel;
  setLevel: (level: TutorLevel) => void;
  language: TutorLanguage;
  setLanguage: (lang: TutorLanguage) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  isStreaming: boolean;
  currentToolName: string;
  sendMessage: (prompt: string) => Promise<void>;
  askTutorFromPage: (prompt: string) => Promise<void>;
}

const TutorContext = createContext<TutorContextValue | null>(null);

export function TutorProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { progress } = useProgress();

  const [level, setLevel] = useState<TutorLevel>("Beginner");
  const [language, setLanguage] = useState<TutorLanguage>("English");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! I'm EngiVerse AI. Choose your level and language above, and ask me to explain any concept or run a calculation for you.",
    },
  ]);

  const currentToolName = ROUTE_TOOL_LABELS[pathname] || "EngiVerse Lab";

  const sendMessage = async (prompt: string) => {
    const trimmed = prompt.trim();
    if (!trimmed || isStreaming) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const assistantId = `a-${Date.now() + 1}`;
    const placeholderAssistant: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      toolCalls: [],
    };

    const historySnapshot = messages
      .filter((m) => m.id !== "welcome" && m.content.trim())
      .map(({ role, content }) => ({ role, content }));

    setMessages((prev) => [...prev, userMsg, placeholderAssistant]);
    setIsStreaming(true);

    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: historySnapshot,
          level,
          language,
          context: {
            route: pathname,
            track: progress.selectedTrack,
            toolName: currentToolName,
          },
        }),
      });

      if (!res.ok || !res.body) {
        let errorMsg = "Unable to connect to the AI Tutor right now.";
        try {
          const errJson = await res.json();
          if (errJson.error) errorMsg = errJson.error;
        } catch {
          // ignore
        }
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, content: errorMsg, isError: true } : m
          )
        );
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line) as
            | { type: "text"; delta: string }
            | {
                type: "tool_call";
                id: string;
                name: string;
                args: Record<string, unknown>;
                result: Record<string, unknown>;
              }
            | { type: "error"; message: string }
            | { type: "done" };

          if (event.type === "text") {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? { ...m, content: m.content + event.delta }
                  : m
              )
            );
          } else if (event.type === "tool_call") {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? {
                      ...m,
                      toolCalls: [
                        ...(m.toolCalls ?? []),
                        {
                          id: event.id,
                          name: event.name,
                          args: event.args,
                          result: event.result,
                        },
                      ],
                    }
                  : m
              )
            );
          } else if (event.type === "error") {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? {
                      ...m,
                      content: m.content
                        ? `${m.content}\n\n${event.message}`
                        : event.message,
                      isError: true,
                    }
                  : m
              )
            );
          }
        }
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: "Network error while streaming reply. Please try again.",
                isError: true,
              }
            : m
        )
      );
    } finally {
      setIsStreaming(false);
    }
  };

  const askTutorFromPage = async (prompt: string) => {
    setMobileOpen(true);
    await sendMessage(prompt);
  };

  return (
    <TutorContext.Provider
      value={{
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
        askTutorFromPage,
      }}
    >
      {children}
    </TutorContext.Provider>
  );
}

export function useTutor() {
  const ctx = useContext(TutorContext);
  if (!ctx) throw new Error("useTutor must be used within TutorProvider");
  return ctx;
}

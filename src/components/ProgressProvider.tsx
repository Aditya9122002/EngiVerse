"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  DEFAULT_PROGRESS,
  EngiProgress,
  loadProgress,
  mergeProgress,
  resetStoredProgress,
  saveProgress,
} from "@/lib/progress";
import type { TrackId } from "@/lib/tracks";

interface ProgressContextValue {
  progress: EngiProgress;
  setSelectedTrack: (track: TrackId) => void;
  recordToolVisit: (toolId: string) => void;
  recordCalculation: (toolId: string) => void;
  toggleLessonCompleted: (lessonId: string) => void;
  recordQuizAttempt: (score: number, total: number) => void;
  resetAll: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<EngiProgress>(DEFAULT_PROGRESS);
  const [hydrated, setHydrated] = useState(false);
  const hydratedOnce = useRef(false);

  useEffect(() => {
    // React StrictMode re-runs effects in development; merging twice would
    // double-count anything recorded before hydration.
    if (hydratedOnce.current) return;
    hydratedOnce.current = true;

    const stored = loadProgress();
    // Merge so tool visits recorded by children before hydration are not lost.
    setProgress((pending) => mergeProgress(stored, pending));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      saveProgress(progress);
    }
  }, [progress, hydrated]);

  const setSelectedTrack = useCallback((track: TrackId) => {
    setProgress((prev) => ({ ...prev, selectedTrack: track }));
  }, []);

  const recordToolVisit = useCallback((toolId: string) => {
    setProgress((prev) => {
      if (prev.visitedTools.includes(toolId)) return prev;
      return { ...prev, visitedTools: [...prev.visitedTools, toolId] };
    });
  }, []);

  const recordCalculation = useCallback((toolId: string) => {
    setProgress((prev) => ({
      ...prev,
      visitedTools: prev.visitedTools.includes(toolId)
        ? prev.visitedTools
        : [...prev.visitedTools, toolId],
      calculationCounts: {
        ...prev.calculationCounts,
        [toolId]: (prev.calculationCounts[toolId] || 0) + 1,
      },
    }));
  }, []);

  const toggleLessonCompleted = useCallback((lessonId: string) => {
    setProgress((prev) => {
      const exists = prev.completedLessons.includes(lessonId);
      return {
        ...prev,
        completedLessons: exists
          ? prev.completedLessons.filter((id) => id !== lessonId)
          : [...prev.completedLessons, lessonId],
      };
    });
  }, []);

  const recordQuizAttempt = useCallback((score: number, total: number) => {
    setProgress((prev) => ({
      ...prev,
      quizAttempts: [
        {
          id: `${Date.now()}`,
          score,
          total,
          timestamp: new Date().toISOString(),
        },
        ...prev.quizAttempts,
      ].slice(0, 20),
    }));
  }, []);

  const resetAll = useCallback(() => {
    setProgress(resetStoredProgress());
  }, []);

  const value = useMemo(
    () => ({
      progress,
      setSelectedTrack,
      recordToolVisit,
      recordCalculation,
      toggleLessonCompleted,
      recordQuizAttempt,
      resetAll,
    }),
    [
      progress,
      setSelectedTrack,
      recordToolVisit,
      recordCalculation,
      toggleLessonCompleted,
      recordQuizAttempt,
      resetAll,
    ]
  );

  return (
    <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used within ProgressProvider");
  return ctx;
}

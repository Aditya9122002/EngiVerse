import type { TrackId } from "./tracks";

export interface QuizAttempt {
  id: string;
  score: number;
  total: number;
  timestamp: string;
}

export interface EngiProgress {
  selectedTrack: TrackId;
  visitedTools: string[];
  calculationCounts: Record<string, number>;
  completedLessons: string[];
  quizAttempts: QuizAttempt[];
}

const STORAGE_KEY = "engiverse_progress_v1";

export const DEFAULT_PROGRESS: EngiProgress = {
  selectedTrack: "electronics",
  visitedTools: [],
  calculationCounts: {},
  completedLessons: [],
  quizAttempts: [],
};

export function loadProgress(): EngiProgress {
  if (typeof window === "undefined") return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    return { ...DEFAULT_PROGRESS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: EngiProgress): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetStoredProgress(): EngiProgress {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  return DEFAULT_PROGRESS;
}

/**
 * Combine persisted progress with anything recorded before hydration finished.
 *
 * Child components can record a tool visit on mount, and React runs child effects
 * before the provider's hydration effect. Merging (instead of replacing) keeps
 * those early records while still restoring everything from storage.
 */
export function mergeProgress(
  stored: EngiProgress,
  pending: EngiProgress
): EngiProgress {
  const calculationCounts: Record<string, number> = {
    ...stored.calculationCounts,
  };
  for (const [toolId, count] of Object.entries(pending.calculationCounts)) {
    calculationCounts[toolId] = (calculationCounts[toolId] ?? 0) + count;
  }

  const seenAttempts = new Set<string>();
  const quizAttempts = [...pending.quizAttempts, ...stored.quizAttempts]
    .filter((attempt) => {
      if (seenAttempts.has(attempt.id)) return false;
      seenAttempts.add(attempt.id);
      return true;
    })
    .slice(0, 20);

  return {
    selectedTrack:
      pending.selectedTrack !== DEFAULT_PROGRESS.selectedTrack
        ? pending.selectedTrack
        : stored.selectedTrack,
    visitedTools: Array.from(
      new Set([...stored.visitedTools, ...pending.visitedTools])
    ),
    calculationCounts,
    completedLessons: Array.from(
      new Set([...stored.completedLessons, ...pending.completedLessons])
    ),
    quizAttempts,
  };
}

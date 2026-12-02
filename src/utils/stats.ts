export interface TestSessionRecord {
  id: string;
  listId?: string;
  totalWords: number;
  correctCount: number;
  accuracy: number;
  timeTaken: number;
  completedAt: string;
  dayKey: string;
}

export interface ComputedStats {
  totalTests: number;
  totalAnswered: number;
  totalCorrect: number;
  avgAccuracy: number;
  bestScore: number | null;
  lastScore: number | null;
  totalXp: number;
  level: number;
  xpInCurrentLevel: number;
  xpPerLevel: number;
  todayTests: number;
  todayWords: number;
  todayAccuracy: number;
}

const STATS_STORAGE_KEY = 'sozyodlash_test_sessions_v1';
const XP_PER_CORRECT = 25;
const XP_PER_LEVEL = 500;

export function getLocalDayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadTestSessions(): TestSessionRecord[] {
  try {
    const raw = localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is TestSessionRecord =>
        item &&
        typeof item.id === 'string' &&
        typeof item.totalWords === 'number' &&
        typeof item.correctCount === 'number' &&
        typeof item.accuracy === 'number' &&
        typeof item.dayKey === 'string'
    );
  } catch {
    return [];
  }
}

export function recordTestSession(input: {
  listId?: string;
  totalWords: number;
  correctCount: number;
  timeTaken: number;
}): TestSessionRecord[] {
  const now = new Date();
  const accuracy =
    input.totalWords > 0
      ? Math.round((input.correctCount / input.totalWords) * 100)
      : 0;

  const newRecord: TestSessionRecord = {
    id: `session-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    listId: input.listId,
    totalWords: input.totalWords,
    correctCount: input.correctCount,
    accuracy,
    timeTaken: input.timeTaken,
    completedAt: now.toISOString(),
    dayKey: getLocalDayKey(now),
  };

  const existing = loadTestSessions();
  const updated = [newRecord, ...existing].slice(0, 500);
  try {
    localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn('Could not persist test stats to localStorage:', e);
  }
  return updated;
}

export function computeStats(sessions: TestSessionRecord[]): ComputedStats {
  const totalTests = sessions.length;
  const totalAnswered = sessions.reduce((acc, s) => acc + s.totalWords, 0);
  const totalCorrect = sessions.reduce((acc, s) => acc + s.correctCount, 0);
  const avgAccuracy =
    totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const bestScore =
    totalTests > 0 ? Math.max(...sessions.map((s) => s.accuracy)) : null;
  const lastScore = totalTests > 0 ? sessions[0].accuracy : null;

  const totalXp = totalCorrect * XP_PER_CORRECT;
  const level = Math.floor(totalXp / XP_PER_LEVEL) + 1;
  const xpInCurrentLevel = totalXp % XP_PER_LEVEL;

  const todayKey = getLocalDayKey();
  const todaySessions = sessions.filter((s) => s.dayKey === todayKey);
  const todayTests = todaySessions.length;
  const todayWords = todaySessions.reduce((acc, s) => acc + s.totalWords, 0);
  const todayCorrect = todaySessions.reduce((acc, s) => acc + s.correctCount, 0);
  const todayAccuracy =
    todayWords > 0 ? Math.round((todayCorrect / todayWords) * 100) : 0;

  return {
    totalTests,
    totalAnswered,
    totalCorrect,
    avgAccuracy,
    bestScore,
    lastScore,
    totalXp,
    level,
    xpInCurrentLevel,
    xpPerLevel: XP_PER_LEVEL,
    todayTests,
    todayWords,
    todayAccuracy,
  };
}

export interface ListPerformanceAnalysis {
  listId: string;
  consecutiveHighCount: number;
  consecutiveGoodCount: number;
  recentAvg: number;
  totalAttempts: number;
  lastScore: number;
  bestScore: number;
}

export interface AnalyzableList {
  id: string;
  lastScore?: number;
  bestScore?: number;
  attemptsCount?: number;
  recentScores?: number[];
}

/**
 * Analyzes all lists to identify which list(s) achieved the best consecutive results.
 * Prioritizes consecutive high-accuracy (>= 80%) streaks from the most recent test backwards,
 * then recent average, then good (>= 60%) streak, then last/best score.
 */
export function analyzeListsPerformance(
  lists: AnalyzableList[],
  sessions: TestSessionRecord[]
): {
  bestListIds: Set<string>;
  analysisMap: Record<string, ListPerformanceAnalysis>;
} {
  const analysisMap: Record<string, ListPerformanceAnalysis> = {};
  const candidates: ListPerformanceAnalysis[] = [];

  for (const list of lists) {
    const localScores = sessions
      .filter((s) => s.listId === list.id)
      .map((s) => s.accuracy);

    const scores =
      localScores.length > 0
        ? localScores
        : Array.isArray(list.recentScores) && list.recentScores.length > 0
        ? list.recentScores
        : typeof list.lastScore === 'number'
        ? [list.lastScore]
        : [];

    if (scores.length === 0) continue;

    let consecutiveHighCount = 0;
    for (const s of scores) {
      if (s >= 80) consecutiveHighCount++;
      else break;
    }

    let consecutiveGoodCount = 0;
    for (const s of scores) {
      if (s >= 60) consecutiveGoodCount++;
      else break;
    }

    const windowSize = Math.max(consecutiveHighCount, Math.min(scores.length, 3));
    const recentSlice = scores.slice(0, windowSize);
    const recentAvg = Math.round(
      recentSlice.reduce((sum, val) => sum + val, 0) / recentSlice.length
    );

    const entry: ListPerformanceAnalysis = {
      listId: list.id,
      consecutiveHighCount,
      consecutiveGoodCount,
      recentAvg,
      totalAttempts: Math.max(scores.length, list.attemptsCount ?? 0),
      lastScore: scores[0],
      bestScore: Math.max(...scores, list.bestScore ?? 0),
    };

    analysisMap[list.id] = entry;
    if (entry.bestScore > 0) {
      candidates.push(entry);
    }
  }

  const bestListIds = new Set<string>();
  if (candidates.length === 0) {
    return { bestListIds, analysisMap };
  }

  const comparePerf = (a: ListPerformanceAnalysis, b: ListPerformanceAnalysis): number => {
    if (b.consecutiveHighCount !== a.consecutiveHighCount) {
      return b.consecutiveHighCount - a.consecutiveHighCount;
    }
    if (b.recentAvg !== a.recentAvg) {
      return b.recentAvg - a.recentAvg;
    }
    if (b.consecutiveGoodCount !== a.consecutiveGoodCount) {
      return b.consecutiveGoodCount - a.consecutiveGoodCount;
    }
    if (b.lastScore !== a.lastScore) {
      return b.lastScore - a.lastScore;
    }
    return b.bestScore - a.bestScore;
  };

  candidates.sort(comparePerf);
  const top = candidates[0];
  for (const c of candidates) {
    if (comparePerf(top, c) === 0) {
      bestListIds.add(c.listId);
    }
  }

  return { bestListIds, analysisMap };
}

export function extractTimestampMs(createdAt: unknown): number {
  if (!createdAt) return 0;
  if (createdAt instanceof Date) return createdAt.getTime();
  if (typeof createdAt === 'number') return createdAt;
  if (typeof createdAt === 'string') {
    const parsed = Date.parse(createdAt);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  if (typeof createdAt === 'object') {
    const maybe = createdAt as { toDate?: () => Date; seconds?: number };
    if (typeof maybe.toDate === 'function') {
      return maybe.toDate().getTime();
    }
    if (typeof maybe.seconds === 'number') {
      return maybe.seconds * 1000;
    }
  }
  return 0;
}

export function formatCreatedAt(createdAt: unknown, lang: 'uz' | 'en'): string {
  const ms = extractTimestampMs(createdAt);
  if (!ms) return '';
  return new Date(ms).toLocaleString(lang === 'uz' ? 'uz-UZ' : 'en-US', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

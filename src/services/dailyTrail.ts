import { createRng, shuffle } from '../engine/random';
import type { PuzzleType } from '../engine/types';
import { storage } from './storage';

export interface DailyTrailState {
  date: string;
  completedIds: string[];
  streak: number;
  lastCompletedDate: string | null;
  graceUsed: boolean;
}

export function todayKey(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function getDailyPuzzlePlan(date = todayKey()): { id: string; type: PuzzleType; seed: string }[] {
  const rng = createRng(`daily:${date}`);
  const pool: PuzzleType[] = ['sudoku', 'pattern', 'riddle', 'maze'];
  const types: PuzzleType[] = shuffle(pool, rng).slice(0, 3);
  return types.map((type, idx) => ({
    id: `${date}-${idx}-${type}`,
    type,
    seed: `daily-${date}-${idx}`,
  }));
}

function daysBetween(a: string, b: string): number {
  const msA = Date.parse(`${a}T00:00:00Z`);
  const msB = Date.parse(`${b}T00:00:00Z`);
  return Math.round((msB - msA) / 86_400_000);
}

export function loadDailyState(date = todayKey()): DailyTrailState {
  const saved = storage.get<DailyTrailState | null>('daily', null);
  if (!saved) {
    return { date, completedIds: [], streak: 0, lastCompletedDate: null, graceUsed: false };
  }
  if (saved.date === date) return saved;
  return {
    date,
    completedIds: [],
    streak: saved.streak,
    lastCompletedDate: saved.lastCompletedDate,
    graceUsed: saved.graceUsed,
  };
}

export function markDailyCompleted(
  state: DailyTrailState,
  puzzleId: string,
  totalInTrail = 3,
): DailyTrailState {
  const completedIds = state.completedIds.includes(puzzleId)
    ? state.completedIds
    : [...state.completedIds, puzzleId];

  let streak = state.streak;
  let lastCompletedDate = state.lastCompletedDate;
  let graceUsed = state.graceUsed;

  if (completedIds.length >= totalInTrail && lastCompletedDate !== state.date) {
    if (!lastCompletedDate) {
      streak = 1;
      graceUsed = false;
    } else {
      const gap = daysBetween(lastCompletedDate, state.date);
      if (gap === 1) {
        streak += 1;
        graceUsed = false;
      } else if (gap === 2 && !graceUsed) {
        // Kind streak: allow one missed day
        streak += 1;
        graceUsed = true;
      } else {
        streak = 1;
        graceUsed = false;
      }
    }
    lastCompletedDate = state.date;
  }

  const next: DailyTrailState = {
    date: state.date,
    completedIds,
    streak,
    lastCompletedDate,
    graceUsed,
  };
  storage.set('daily', next);
  return next;
}

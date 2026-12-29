import type { PuzzleType } from '../engine/types';
import { startLevelForAgeBand, type AgeBand } from '../types/profile';
import { storage } from './storage';

export interface TypeProgress {
  unlockedLevel: number;
  starsByLevel: Record<number, number>;
  attemptsByLevel: Record<number, number>;
}

export type ProgressMap = Record<PuzzleType, TypeProgress>;

const TYPES: PuzzleType[] = ['sudoku', 'pattern', 'riddle', 'maze'];

export function defaultProgress(ageBand: AgeBand): ProgressMap {
  const start = startLevelForAgeBand(ageBand);
  return TYPES.reduce((acc, type) => {
    acc[type] = { unlockedLevel: start, starsByLevel: {}, attemptsByLevel: {} };
    return acc;
  }, {} as ProgressMap);
}

export function loadProgress(ageBand: AgeBand): ProgressMap {
  const saved = storage.get<Partial<ProgressMap>>('progress', {});
  const base = defaultProgress(ageBand);
  for (const type of TYPES) {
    if (saved[type]) {
      base[type] = {
        unlockedLevel: Math.max(base[type].unlockedLevel, saved[type]!.unlockedLevel),
        starsByLevel: saved[type]!.starsByLevel ?? {},
        attemptsByLevel: saved[type]!.attemptsByLevel ?? {},
      };
    }
  }
  return base;
}

export function recordLevelResult(
  progress: ProgressMap,
  type: PuzzleType,
  level: number,
  stars: number,
): ProgressMap {
  const current = progress[type];
  const next: ProgressMap = {
    ...progress,
    [type]: {
      unlockedLevel: Math.min(10, Math.max(current.unlockedLevel, level + 1)),
      starsByLevel: {
        ...current.starsByLevel,
        [level]: Math.max(current.starsByLevel[level] ?? 0, stars),
      },
      attemptsByLevel: {
        ...current.attemptsByLevel,
        [level]: (current.attemptsByLevel[level] ?? 0) + 1,
      },
    },
  };
  storage.set('progress', next);
  return next;
}

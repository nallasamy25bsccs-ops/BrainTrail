import type { PuzzleType } from '../engine/types';

export interface Badge {
  id: string;
  label: string;
  icon: string;
  description: string;
}

export const ALL_BADGES: Badge[] = [
  { id: 'first-solve', label: 'First Step', icon: '🌱', description: 'Solved your first puzzle' },
  { id: 'no-hint', label: 'Solo Thinker', icon: '🧠', description: 'Solved without using hints' },
  { id: 'try-again', label: 'Keep Going', icon: '💪', description: 'Solved after trying again' },
  { id: 'type-sudoku', label: 'Grid Guide', icon: '🧩', description: 'Solved a Sudoku puzzle' },
  { id: 'type-pattern', label: 'Pattern Spotter', icon: '🔢', description: 'Solved a Pattern puzzle' },
  { id: 'type-riddle', label: 'Riddle Reader', icon: '💡', description: 'Solved a Riddle' },
  { id: 'type-maze', label: 'Trail Finder', icon: '🧭', description: 'Solved a Maze' },
];

export function evaluateNewBadges(
  existing: string[],
  event: { type: PuzzleType; hintsUsed: number; mistakes: number },
): string[] {
  const earned = new Set(existing);
  earned.add('first-solve');
  if (event.hintsUsed === 0) earned.add('no-hint');
  if (event.mistakes > 0) earned.add('try-again');
  earned.add(`type-${event.type}`);
  return Array.from(earned);
}

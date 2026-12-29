import riddlesRaw from '../data/riddles.json';
import { createRng, shuffle } from '../engine/random';
import { clampLevel, registerPuzzle, type Puzzle } from '../engine/types';

export interface RiddleEntry {
  id: string;
  band: '8-10' | '11-12' | '13-15';
  question: string;
  choices: string[];
  answer: string;
  hints: [string, string, string];
}

export const RIDDLES = riddlesRaw as RiddleEntry[];

export function generateRiddlePuzzle(levelInput: number, seed: string): Puzzle<RiddleEntry, string> {
  const level = clampLevel(levelInput);
  const band = level <= 3 ? '8-10' : level <= 6 ? '11-12' : '13-15';
  const pool = RIDDLES.filter((r) => r.band === band);
  const rng = createRng(`riddle:${level}:${seed}`);
  const picked = pool[Math.floor(rng() * pool.length)] ?? RIDDLES[0];
  const entry: RiddleEntry = {
    ...picked,
    choices: shuffle(picked.choices, rng),
  };

  return {
    id: `riddle-${picked.id}-${seed}`,
    type: 'riddle',
    level,
    seed,
    title: `Riddle · Level ${level}`,
    data: entry,
    hints: [
      { step: 1, label: 'Strategy', text: entry.hints[0] },
      { step: 2, label: 'Where to look', text: entry.hints[1] },
      { step: 3, label: 'Worked example', text: entry.hints[2] },
    ],
    solution: entry.answer,
  };
}

registerPuzzle({
  type: 'riddle',
  name: 'Riddles',
  description: 'Clever word & logic riddles',
  icon: '💡',
  generate: generateRiddlePuzzle,
});

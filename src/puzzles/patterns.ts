import { createRng, randInt, shuffle } from '../engine/random';
import { clampLevel, registerPuzzle, type Puzzle } from '../engine/types';

export interface PatternData {
  kind: 'number' | 'shape';
  prompt: string;
  sequence: string[];
  choices: string[];
}

const SHAPES = ['▲', '●', '■', '◆', '★', '⬟'];

export function generatePatternPuzzle(levelInput: number, seed: string): Puzzle<PatternData, string> {
  const level = clampLevel(levelInput);
  const rng = createRng(`pattern:${level}:${seed}`);
  const isShape = level % 2 === 0;

  if (isShape) {
    const cycleLen = level <= 4 ? 2 : level <= 7 ? 3 : 4;
    const pool = shuffle(SHAPES, rng).slice(0, cycleLen);
    const full = Array.from({ length: cycleLen * 2 + 1 }, (_, i) => pool[i % cycleLen]);
    const answer = full[full.length - 1];
    const sequence = [...full.slice(0, -1), '?'];
    const distractors = SHAPES.filter((s) => s !== answer).slice(0, 3);
    return {
      id: `pattern-${level}-${seed}`,
      type: 'pattern',
      level,
      seed,
      title: `Shape Pattern · Level ${level}`,
      data: {
        kind: 'shape',
        prompt: 'Which shape comes next?',
        sequence,
        choices: shuffle([answer, ...distractors], rng),
      },
      hints: [
        { step: 1, label: 'Strategy', text: 'Look for a repeating group of shapes.' },
        { step: 2, label: 'Where to look', text: 'Check the first few shapes and see where the order starts over.' },
        { step: 3, label: 'Worked example', text: 'In ▲, ●, ▲, ●, ? the pair ▲ ● repeats, so ▲ comes next.' },
      ],
      solution: answer,
    };
  }

  const start = randInt(rng, 1, 8 + level);
  let full: number[];
  if (level <= 3) {
    const step = randInt(rng, 2, 5);
    full = Array.from({ length: 5 }, (_, i) => start + i * step);
  } else if (level <= 7) {
    const stepA = randInt(rng, 2, 4);
    const stepB = randInt(rng, 1, 3);
    full = [start];
    for (let i = 1; i < 6; i++) {
      full.push(full[i - 1] + (i % 2 === 1 ? stepA : stepB));
    }
  } else {
    full = [start, start + 1];
    for (let i = 2; i < 6; i++) {
      full.push(full[i - 1] + full[i - 2]);
    }
  }

  const answerNum = full[full.length - 1];
  const answer = String(answerNum);
  const sequence = [...full.slice(0, -1).map(String), '?'];
  const wrongSet = new Set<string>([answer]);
  while (wrongSet.size < 4) {
    const delta = randInt(rng, -5, 6) || 2;
    wrongSet.add(String(Math.max(1, answerNum + delta)));
  }

  return {
    id: `pattern-${level}-${seed}`,
    type: 'pattern',
    level,
    seed,
    title: `Number Pattern · Level ${level}`,
    data: {
      kind: 'number',
      prompt: 'Which number comes next?',
      sequence,
      choices: shuffle(Array.from(wrongSet), rng),
    },
    hints: [
      { step: 1, label: 'Strategy', text: 'Find the jump between neighboring numbers.' },
      { step: 2, label: 'Where to look', text: 'Subtract the first number from the second, then check the next pair.' },
      { step: 3, label: 'Worked example', text: 'In 3, 6, 9, ? each jump is +3, so the next number is 12.' },
    ],
    solution: answer,
  };
}

registerPuzzle({
  type: 'pattern',
  name: 'Patterns',
  description: 'Number & shape sequences',
  icon: '🔢',
  generate: generatePatternPuzzle,
});

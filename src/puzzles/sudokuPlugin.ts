import { generateSudoku, getSudokuSpec, type SudokuGrid } from './sudoku';
import { clampLevel, registerPuzzle, type Puzzle } from '../engine/types';

export interface SudokuPuzzleData {
  grid: SudokuGrid;
  size: number;
}

export function generateSudokuPuzzle(
  levelInput: number,
  seed: string,
): Puzzle<SudokuPuzzleData, SudokuGrid> {
  const level = clampLevel(levelInput);
  const spec = getSudokuSpec(level);
  const { puzzle, solution } = generateSudoku(spec.size, spec.cluesToKeep, `sudoku:${level}:${seed}`);
  return {
    id: `sudoku-${level}-${seed}`,
    type: 'sudoku',
    level,
    seed,
    title: `Sudoku ${spec.size}×${spec.size} · Level ${level}`,
    data: { grid: puzzle, size: spec.size },
    hints: [
      { step: 1, label: 'Strategy', text: 'Look for a row, column, or box with only one empty spot.' },
      { step: 2, label: 'Where to look', text: 'Scan the numbers that already appear most often across the grid.' },
      { step: 3, label: 'Worked example', text: 'In a 4×4 row [1, 2, ?, 4], only 3 is missing, so 3 goes in the gap.' },
    ],
    solution,
  };
}

registerPuzzle({
  type: 'sudoku',
  name: 'Sudoku',
  description: '4×4, 6×6 & 9×9 number grids',
  icon: '🧩',
  generate: generateSudokuPuzzle,
});

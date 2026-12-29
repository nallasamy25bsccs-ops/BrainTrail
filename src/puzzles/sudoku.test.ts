import { describe, expect, it } from 'vitest';
import { countSolutions, findConflicts, generateSudoku, isSolved } from './sudoku';

describe('sudoku logic', () => {
  it('generates valid unique-solution 4x4 sudoku deterministically', () => {
    const a = generateSudoku(4, 8, 'seed-4x4');
    const b = generateSudoku(4, 8, 'seed-4x4');
    expect(a.puzzle).toEqual(b.puzzle);
    expect(isSolved(a.solution)).toBe(true);
    expect(countSolutions(a.puzzle, 2)).toBe(1);
  });

  it('generates valid unique-solution 6x6 sudoku', () => {
    const { puzzle, solution } = generateSudoku(6, 18, 'seed-6x6');
    expect(isSolved(solution)).toBe(true);
    expect(countSolutions(puzzle, 2)).toBe(1);
  });

  it('generates valid unique-solution 9x9 sudoku', () => {
    const { puzzle, solution } = generateSudoku(9, 36, 'seed-9x9');
    expect(isSolved(solution)).toBe(true);
    expect(countSolutions(puzzle, 2)).toBe(1);
  });

  it('detects row/col/box conflicts', () => {
    const bad = [
      [1, 1, 3, 4],
      [3, 4, 1, 2],
      [2, 3, 4, 1],
      [4, 2, 2, 3],
    ];
    expect(findConflicts(bad).has('0,0')).toBe(true);
    expect(findConflicts(bad).has('0,1')).toBe(true);
    expect(isSolved(bad)).toBe(false);
  });
});

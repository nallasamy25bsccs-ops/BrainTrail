import { createRng, shuffle } from '../engine/random';

export type SudokuSize = 4 | 6 | 9;
export type SudokuGrid = number[][];

export interface SudokuSpec {
  size: SudokuSize;
  boxRows: number;
  boxCols: number;
  cluesToKeep: number;
}

export function getSudokuSpec(level: number): SudokuSpec {
  if (level <= 3) {
    return { size: 4, boxRows: 2, boxCols: 2, cluesToKeep: Math.max(6, 10 - level) };
  }
  if (level <= 6) {
    return { size: 6, boxRows: 2, boxCols: 3, cluesToKeep: Math.max(14, 24 - (level - 3) * 3) };
  }
  return { size: 9, boxRows: 3, boxCols: 3, cluesToKeep: Math.max(28, 42 - (level - 6) * 3) };
}

export function getBoxDims(size: SudokuSize): { boxRows: number; boxCols: number } {
  if (size === 4) return { boxRows: 2, boxCols: 2 };
  if (size === 6) return { boxRows: 2, boxCols: 3 };
  return { boxRows: 3, boxCols: 3 };
}

export function cloneGrid(grid: SudokuGrid): SudokuGrid {
  return grid.map((row) => [...row]);
}

export function isValidPlacement(
  grid: SudokuGrid,
  row: number,
  col: number,
  value: number,
): boolean {
  const size = grid.length as SudokuSize;
  const { boxRows, boxCols } = getBoxDims(size);
  for (let i = 0; i < size; i++) {
    if (i !== col && grid[row][i] === value) return false;
    if (i !== row && grid[i][col] === value) return false;
  }
  const r0 = Math.floor(row / boxRows) * boxRows;
  const c0 = Math.floor(col / boxCols) * boxCols;
  for (let r = r0; r < r0 + boxRows; r++) {
    for (let c = c0; c < c0 + boxCols; c++) {
      if ((r !== row || c !== col) && grid[r][c] === value) return false;
    }
  }
  return true;
}

export function findConflicts(grid: SudokuGrid): Set<string> {
  const conflicts = new Set<string>();
  const size = grid.length;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const val = grid[r][c];
      if (val !== 0 && !isValidPlacement(grid, r, c, val)) {
        conflicts.add(`${r},${c}`);
      }
    }
  }
  return conflicts;
}

export function isSolved(grid: SudokuGrid): boolean {
  const size = grid.length;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const val = grid[r][c];
      if (val < 1 || val > size || !isValidPlacement(grid, r, c, val)) {
        return false;
      }
    }
  }
  return true;
}

export function solveSudoku(grid: SudokuGrid, rng?: () => number): SudokuGrid | null {
  const size = grid.length;
  const board = cloneGrid(grid);
  const candidates = Array.from({ length: size }, (_, i) => i + 1);

  const backtrack = (): boolean => {
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (board[r][c] === 0) {
          const order = rng ? shuffle(candidates, rng) : candidates;
          for (const val of order) {
            if (isValidPlacement(board, r, c, val)) {
              board[r][c] = val;
              if (backtrack()) return true;
              board[r][c] = 0;
            }
          }
          return false;
        }
      }
    }
    return true;
  };

  return backtrack() ? board : null;
}

export function countSolutions(grid: SudokuGrid, limit = 2): number {
  const size = grid.length;
  const board = cloneGrid(grid);
  let count = 0;

  const backtrack = (): void => {
    if (count >= limit) return;
    let targetR = -1;
    let targetC = -1;
    let bestCount = size + 1;

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (board[r][c] === 0) {
          let options = 0;
          for (let v = 1; v <= size; v++) {
            if (isValidPlacement(board, r, c, v)) options++;
          }
          if (options === 0) return;
          if (options < bestCount) {
            bestCount = options;
            targetR = r;
            targetC = c;
          }
        }
      }
    }

    if (targetR === -1) {
      count++;
      return;
    }

    for (let v = 1; v <= size; v++) {
      if (isValidPlacement(board, targetR, targetC, v)) {
        board[targetR][targetC] = v;
        backtrack();
        board[targetR][targetC] = 0;
        if (count >= limit) return;
      }
    }
  };

  backtrack();
  return count;
}

export function generateSudoku(
  size: SudokuSize,
  cluesToKeep: number,
  seed: string,
): { puzzle: SudokuGrid; solution: SudokuGrid } {
  const rng = createRng(seed);
  const empty: SudokuGrid = Array.from({ length: size }, () => Array<number>(size).fill(0));
  const solution = solveSudoku(empty, rng)!;
  const puzzle = cloneGrid(solution);

  const cells: [number, number][] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      cells.push([r, c]);
    }
  }

  let filled = size * size;
  for (const [r, c] of shuffle(cells, rng)) {
    if (filled <= cluesToKeep) break;
    const backup = puzzle[r][c];
    puzzle[r][c] = 0;
    if (countSolutions(puzzle, 2) !== 1) {
      puzzle[r][c] = backup;
    } else {
      filled--;
    }
  }

  return { puzzle, solution };
}

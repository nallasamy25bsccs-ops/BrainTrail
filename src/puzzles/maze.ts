import { createRng, shuffle } from '../engine/random';
import { clampLevel, registerPuzzle, type Puzzle } from '../engine/types';

export interface MazeCell {
  row: number;
  col: number;
  walls: { top: boolean; right: boolean; bottom: boolean; left: boolean };
}

export interface MazeData {
  size: number;
  cells: MazeCell[][];
  start: [number, number];
  goal: [number, number];
}

export type Direction = 'up' | 'right' | 'down' | 'left';

const DIRS: { dir: Direction; dr: number; dc: number; wall: keyof MazeCell['walls']; opp: keyof MazeCell['walls'] }[] = [
  { dir: 'up', dr: -1, dc: 0, wall: 'top', opp: 'bottom' },
  { dir: 'right', dr: 0, dc: 1, wall: 'right', opp: 'left' },
  { dir: 'down', dr: 1, dc: 0, wall: 'bottom', opp: 'top' },
  { dir: 'left', dr: 0, dc: -1, wall: 'left', opp: 'right' },
];

export function mazeSizeForLevel(level: number): number {
  const lvl = clampLevel(level);
  return Math.min(11, 4 + Math.floor((lvl + 1) * 0.7));
}

export function generateMaze(size: number, seed: string): MazeData {
  const rng = createRng(`maze:${size}:${seed}`);
  const cells: MazeCell[][] = Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, col) => ({
      row,
      col,
      walls: { top: true, right: true, bottom: true, left: true },
    })),
  );

  const visited = new Set<string>();
  const stack: [number, number][] = [[0, 0]];
  visited.add('0,0');

  while (stack.length > 0) {
    const [r, c] = stack[stack.length - 1];
    const neighbors = shuffle(DIRS, rng).filter(({ dr, dc }) => {
      const nr = r + dr;
      const nc = c + dc;
      return nr >= 0 && nr < size && nc >= 0 && nc < size && !visited.has(`${nr},${nc}`);
    });

    if (neighbors.length === 0) {
      stack.pop();
      continue;
    }

    const next = neighbors[0];
    const nr = r + next.dr;
    const nc = c + next.dc;
    cells[r][c].walls[next.wall] = false;
    cells[nr][nc].walls[next.opp] = false;
    visited.add(`${nr},${nc}`);
    stack.push([nr, nc]);
  }

  return { size, cells, start: [0, 0], goal: [size - 1, size - 1] };
}

export function isMazeSolvable(maze: MazeData): boolean {
  const { size, cells, start, goal } = maze;
  const queue: [number, number][] = [start];
  const seen = new Set<string>([`${start[0]},${start[1]}`]);

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    if (r === goal[0] && c === goal[1]) return true;
    const cell = cells[r][c];
    for (const { dr, dc, wall } of DIRS) {
      if (cell.walls[wall]) continue;
      const nr = r + dr;
      const nc = c + dc;
      const key = `${nr},${nc}`;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size && !seen.has(key)) {
        seen.add(key);
        queue.push([nr, nc]);
      }
    }
  }
  return false;
}

export function canMove(maze: MazeData, pos: [number, number], dir: Direction): [number, number] {
  const [r, c] = pos;
  const spec = DIRS.find((d) => d.dir === dir)!;
  if (maze.cells[r][c].walls[spec.wall]) return pos;
  const nr = r + spec.dr;
  const nc = c + spec.dc;
  if (nr < 0 || nr >= maze.size || nc < 0 || nc >= maze.size) return pos;
  return [nr, nc];
}

export function generateMazePuzzle(levelInput: number, seed: string): Puzzle<MazeData, [number, number]> {
  const level = clampLevel(levelInput);
  const size = mazeSizeForLevel(level);
  const data = generateMaze(size, seed);
  return {
    id: `maze-${level}-${seed}`,
    type: 'maze',
    level,
    seed,
    title: `Maze ${size}×${size} · Level ${level}`,
    data,
    hints: [
      { step: 1, label: 'Strategy', text: 'Follow one wall with your imagination to avoid going in circles.' },
      { step: 2, label: 'Where to look', text: 'Start from the finish flag and trace backward for one or two turns.' },
      { step: 3, label: 'Worked example', text: 'If a hallway ends at a dead end, back up to the last fork and try the other turn.' },
    ],
    solution: data.goal,
  };
}

registerPuzzle({
  type: 'maze',
  name: 'Mazes',
  description: 'Navigate tricky paths',
  icon: '🧭',
  generate: generateMazePuzzle,
});

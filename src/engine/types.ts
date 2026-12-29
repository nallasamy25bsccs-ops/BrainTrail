export type PuzzleType = 'sudoku' | 'pattern' | 'riddle' | 'maze';

export interface StrategyHint {
  step: 1 | 2 | 3;
  label: string;
  text: string;
}

export interface Puzzle<TData = unknown, TSolution = unknown> {
  id: string;
  type: PuzzleType;
  level: number;
  seed: string;
  title: string;
  data: TData;
  hints: [StrategyHint, StrategyHint, StrategyHint];
  solution: TSolution;
}

export interface PuzzlePlugin<TData = unknown, TSolution = unknown> {
  type: PuzzleType;
  name: string;
  description: string;
  icon: string;
  generate: (level: number, seed: string) => Puzzle<TData, TSolution>;
}

const registry = new Map<PuzzleType, PuzzlePlugin>();

export function registerPuzzle<TData, TSolution>(
  plugin: PuzzlePlugin<TData, TSolution>,
): void {
  registry.set(plugin.type, plugin as PuzzlePlugin);
}

export function getPuzzlePlugin(type: PuzzleType): PuzzlePlugin | undefined {
  return registry.get(type);
}

export function listPuzzlePlugins(): PuzzlePlugin[] {
  return Array.from(registry.values());
}

export function clampLevel(level: number): number {
  return Math.max(1, Math.min(10, Math.round(level)));
}

import { storage } from './storage';

export interface StrategyOption {
  id: string;
  label: string;
  icon: string;
}

export const STRATEGY_OPTIONS: StrategyOption[] = [
  { id: 'eliminate', label: 'Ruled out wrong options', icon: '✂️' },
  { id: 'pattern', label: 'Spotted a repeating pattern', icon: '🔁' },
  { id: 'backtrack', label: 'Tried a path and backed up', icon: '↩️' },
  { id: 'smaller', label: 'Checked a smaller part first', icon: '🔍' },
  { id: 'wordplay', label: 'Looked for double meanings', icon: '💬' },
  { id: 'backward', label: 'Worked backward from the goal', icon: '⏪' },
];

export type StrategyJournal = Record<string, number>;

export function loadJournal(): StrategyJournal {
  return storage.get<StrategyJournal>('journal', {});
}

export function recordStrategy(strategyId: string): StrategyJournal {
  const current = loadJournal();
  const next: StrategyJournal = {
    ...current,
    [strategyId]: (current[strategyId] ?? 0) + 1,
  };
  storage.set('journal', next);
  return next;
}

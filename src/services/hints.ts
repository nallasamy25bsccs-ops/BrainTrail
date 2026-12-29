import type { StrategyHint } from '../engine/types';

export function getHintSteps(hints: readonly StrategyHint[]): StrategyHint[] {
  return [...hints].sort((a, b) => a.step - b.step).slice(0, 3);
}

export function hintDoesNotRevealAnswer(hintText: string, answer: unknown): boolean {
  if (typeof answer !== 'string') return true;
  const trimmed = answer.trim().toLowerCase();
  if (trimmed.length < 3) return true;
  return !hintText.toLowerCase().includes(trimmed);
}

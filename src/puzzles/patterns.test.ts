import { describe, expect, it } from 'vitest';
import { getPuzzlePlugin } from '../engine/types';
import { generatePatternPuzzle } from './patterns';

describe('pattern puzzles', () => {
  it('registers pattern plugin and generates deterministically across levels 1-10', () => {
    expect(getPuzzlePlugin('pattern')).toBeDefined();
    for (let lvl = 1; lvl <= 10; lvl++) {
      const a = generatePatternPuzzle(lvl, 'test-seed');
      const b = generatePatternPuzzle(lvl, 'test-seed');
      expect(a).toEqual(b);
      expect(a.data.choices).toContain(a.solution);
      expect(a.hints).toHaveLength(3);
    }
  });
});

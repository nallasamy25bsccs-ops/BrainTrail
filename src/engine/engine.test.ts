import { describe, expect, it } from 'vitest';
import { createRng, randInt, shuffle } from './random';
import { clampLevel, getPuzzlePlugin, registerPuzzle } from './types';

describe('puzzle engine core', () => {
  it('produces deterministic seeded numbers', () => {
    const a = createRng('braintrail-42');
    const b = createRng('braintrail-42');
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('keeps randInt within bounds and shuffles deterministically', () => {
    const rng = createRng('bounds');
    for (let i = 0; i < 25; i++) {
      const val = randInt(rng, 2, 5);
      expect(val).toBeGreaterThanOrEqual(2);
      expect(val).toBeLessThanOrEqual(5);
    }
    expect(shuffle([1, 2, 3, 4], createRng('s'))).toEqual(
      shuffle([1, 2, 3, 4], createRng('s')),
    );
  });

  it('registers plugins and clamps levels 1-10', () => {
    registerPuzzle({
      type: 'pattern',
      name: 'Patterns',
      description: 'Test plugin',
      icon: '🔢',
      generate: (level, seed) => ({
        id: `test-${level}-${seed}`,
        type: 'pattern',
        level: clampLevel(level),
        seed,
        title: 'Test',
        data: {},
        hints: [
          { step: 1, label: 'Strategy', text: 'Look for a rule' },
          { step: 2, label: 'Where to look', text: 'Compare pairs' },
          { step: 3, label: 'Example', text: '2, 4, 6 adds 2' },
        ],
        solution: 0,
      }),
    });
    expect(getPuzzlePlugin('pattern')?.name).toBe('Patterns');
    expect(clampLevel(0)).toBe(1);
    expect(clampLevel(99)).toBe(10);
  });
});

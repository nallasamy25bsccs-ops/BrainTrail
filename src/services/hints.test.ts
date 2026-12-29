import { describe, expect, it } from 'vitest';
import { RIDDLES } from '../puzzles/riddles';
import { hintDoesNotRevealAnswer } from './hints';

describe('strategy hints', () => {
  it('has 3 hints per riddle that do not reveal the answer', () => {
    expect(RIDDLES.length).toBe(30);
    for (const riddle of RIDDLES) {
      expect(riddle.hints).toHaveLength(3);
      for (const hint of riddle.hints) {
        expect(hintDoesNotRevealAnswer(hint, riddle.answer)).toBe(true);
      }
    }
  });
});

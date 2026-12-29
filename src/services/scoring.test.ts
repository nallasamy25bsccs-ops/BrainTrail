import { describe, expect, it } from 'vitest';
import { calculateScore } from './scoring';

describe('scoring', () => {
  it('awards 3 stars for a clean fast solve', () => {
    const res = calculateScore({ mistakes: 0, hintsUsed: 0, seconds: 20 });
    expect(res.stars).toBe(3);
    expect(res.score).toBe(100);
  });

  it('never drops below 1 star or uses harsh wording', () => {
    const res = calculateScore({ mistakes: 10, hintsUsed: 3, seconds: 600 });
    expect(res.stars).toBe(1);
    expect(res.score).toBeGreaterThanOrEqual(25);
    expect(res.message.toLowerCase()).not.toContain('fail');
  });
});

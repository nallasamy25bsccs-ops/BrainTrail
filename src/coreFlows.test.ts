import { beforeEach, describe, expect, it } from 'vitest';
import { generatePatternPuzzle } from './puzzles/patterns';
import { evaluateNewBadges } from './services/badges';
import { createClass, joinClass, removeStudent } from './services/classes';
import { buildFriendlyLeaderboard } from './services/leaderboard';
import { calculateScore } from './services/scoring';
import { createTournament, submitTournamentAttempt } from './services/tournaments';

const mem = new Map<string, string>();
Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => void mem.set(k, v),
    removeItem: (k: string) => void mem.delete(k),
    clear: () => mem.clear(),
  },
  configurable: true,
});

describe('core BrainTrail flows', () => {
  beforeEach(() => {
    mem.clear();
  });

  it('creates a class, joins with nickname only, and removes a student', () => {
    const room = createClass('Grade 5', 'teacher-1', 15);
    const joined = joinClass(room.code, { id: 'kid-1', nickname: 'StarFox', avatar: '🦊' });
    expect(joined?.members).toHaveLength(1);
    expect(joined?.members[0].nickname).toBe('StarFox');

    const afterRemove = removeStudent(room.code, 'kid-1');
    expect(afterRemove?.members).toHaveLength(0);
  });

  it('solves a puzzle, scores it, and awards badges', () => {
    const puzzle = generatePatternPuzzle(1, 'flow-seed');
    expect(puzzle.data.choices).toContain(puzzle.solution);
    const score = calculateScore({ mistakes: 0, hintsUsed: 0, seconds: 15 });
    expect(score.stars).toBe(3);
    const badges = evaluateNewBadges([], { type: puzzle.type, hintsUsed: 0, mistakes: 0 });
    expect(badges).toContain('first-solve');
    expect(badges).toContain('no-hint');
    expect(badges).toContain('type-pattern');
  });

  it('runs a class tournament with one scored attempt per student and top-3 leaderboard', () => {
    const room = createClass('Grade 6', 'teacher-2', 20);
    const tr = createTournament({ classCode: room.code, title: 'Friday Cup', durationMinutes: 10 });
    const first = submitTournamentAttempt(tr.id, {
      memberId: 'kid-1',
      nickname: 'OwlKid',
      avatar: '🦉',
      score: 92,
    });
    const second = submitTournamentAttempt(tr.id, {
      memberId: 'kid-1',
      nickname: 'OwlKid',
      avatar: '🦉',
      score: 100,
    });
    expect(first.ok).toBe(true);
    expect(second.ok).toBe(false);

    const lb = buildFriendlyLeaderboard(
      [
        { id: 'kid-1', nickname: 'OwlKid', avatar: '🦉', score: 92 },
        { id: 'kid-2', nickname: 'Panda', avatar: '🐼', score: 85 },
        { id: 'kid-3', nickname: 'Rocket', avatar: '🚀', score: 78 },
        { id: 'kid-4', nickname: 'Turtle', avatar: '🐢', score: 60 },
      ],
      'kid-4',
      4,
      20,
    );
    expect(lb.top3).toHaveLength(3);
    expect(lb.ownRank).toBe(4);
    expect(lb.teamSolved).toBe(4);
  });
});

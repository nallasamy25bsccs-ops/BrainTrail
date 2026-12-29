import type { PuzzleType } from '../engine/types';
import { storage } from './storage';

export interface TournamentAttempt {
  memberId: string;
  nickname: string;
  avatar: string;
  score: number;
  finishedAt: string;
}

export interface Tournament {
  id: string;
  classCode: string;
  title: string;
  seed: string;
  durationMinutes: number;
  puzzleTypes: PuzzleType[];
  createdAt: string;
  attempts: TournamentAttempt[];
}

export function loadTournaments(): Tournament[] {
  return storage.get<Tournament[]>('tournaments', []);
}

export function createTournament(input: {
  classCode: string;
  title: string;
  durationMinutes: number;
  puzzleTypes?: PuzzleType[];
}): Tournament {
  const t: Tournament = {
    id: `tr-${Date.now().toString(36)}`,
    classCode: input.classCode,
    title: input.title.trim() || 'Weekly BrainTrail Cup',
    seed: `cup-${Date.now().toString(36)}`,
    durationMinutes: input.durationMinutes,
    puzzleTypes: input.puzzleTypes ?? ['sudoku', 'pattern', 'riddle', 'maze'],
    createdAt: new Date().toISOString(),
    attempts: [],
  };
  storage.set('tournaments', [t, ...loadTournaments()]);
  return t;
}

export function submitTournamentAttempt(
  tournamentId: string,
  attempt: Omit<TournamentAttempt, 'finishedAt'>,
): { ok: boolean; reason?: string } {
  const all = loadTournaments();
  const idx = all.findIndex((t) => t.id === tournamentId);
  if (idx === -1) return { ok: false, reason: 'Tournament not found.' };
  if (all[idx].attempts.some((a) => a.memberId === attempt.memberId)) {
    return { ok: false, reason: 'One scored attempt per student.' };
  }
  all[idx] = {
    ...all[idx],
    attempts: [...all[idx].attempts, { ...attempt, finishedAt: new Date().toISOString() }],
  };
  storage.set('tournaments', all);
  return { ok: true };
}

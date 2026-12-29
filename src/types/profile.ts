export type AgeBand = '8-10' | '11-12' | '13-15';

export interface PlayerProfile {
  id: string;
  nickname: string;
  avatar: string;
  ageBand: AgeBand;
  createdAt: string;
}

export const AVATAR_OPTIONS = ['🦊', '🐼', '🦉', '🐢', '🚀', '🌟', '🐬', '🦋'] as const;

export const AGE_BANDS: { id: AgeBand; label: string; startLevel: number }[] = [
  { id: '8-10', label: 'Ages 8–10', startLevel: 1 },
  { id: '11-12', label: 'Ages 11–12', startLevel: 3 },
  { id: '13-15', label: 'Ages 13–15', startLevel: 5 },
];

export function startLevelForAgeBand(ageBand: AgeBand): number {
  return AGE_BANDS.find((b) => b.id === ageBand)?.startLevel ?? 1;
}

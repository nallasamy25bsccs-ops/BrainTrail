import type { PlayerProfile } from '../types/profile';

const KEYS = {
  profile: 'braintrail:profile',
  progress: 'braintrail:progress',
  stats: 'braintrail:stats',
  badges: 'braintrail:badges',
  daily: 'braintrail:daily',
  journal: 'braintrail:journal',
  settings: 'braintrail:settings',
  classes: 'braintrail:classes',
  tournaments: 'braintrail:tournaments',
  pendingSync: 'braintrail:pendingSync',
} as const;

export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export const storage = {
  getProfile: (): PlayerProfile | null => readJson<PlayerProfile | null>(KEYS.profile, null),
  saveProfile: (profile: PlayerProfile): void => writeJson(KEYS.profile, profile),
  clearProfile: (): void => {
    try {
      localStorage.removeItem(KEYS.profile);
    } catch {
      // ignore
    }
  },
  get: <T>(name: keyof typeof KEYS, fallback: T): T => readJson<T>(KEYS[name], fallback),
  set: <T>(name: keyof typeof KEYS, value: T): void => writeJson(KEYS[name], value),
};

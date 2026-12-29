import { storage } from './storage';

export interface SyncItem {
  id: string;
  kind: 'progress' | 'score' | 'class_join' | 'tournament_attempt';
  payload: Record<string, unknown>;
  createdAt: string;
}

export function isFirebaseConfigured(): boolean {
  return Boolean(
    import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_PROJECT_ID,
  );
}

export function queueSyncEvent(
  kind: SyncItem['kind'],
  payload: Record<string, unknown>,
): SyncItem {
  const item: SyncItem = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    kind,
    payload,
    createdAt: new Date().toISOString(),
  };
  const pending = storage.get<SyncItem[]>('pendingSync', []);
  storage.set('pendingSync', [...pending, item]);
  return item;
}

export function getPendingSyncCount(): number {
  return storage.get<SyncItem[]>('pendingSync', []).length;
}

export async function flushSyncQueue(): Promise<{ flushed: number; mode: 'online' | 'offline' }> {
  const pending = storage.get<SyncItem[]>('pendingSync', []);
  if (!isFirebaseConfigured() || !navigator.onLine) {
    return { flushed: 0, mode: 'offline' };
  }
  // When Firebase env keys are configured, swap in Firestore batch write here.
  return { flushed: pending.length, mode: 'online' };
}

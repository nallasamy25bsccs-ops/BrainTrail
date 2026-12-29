import { useState } from 'react';
import {
  AGE_BANDS,
  AVATAR_OPTIONS,
  type AgeBand,
  type PlayerProfile,
} from '../types/profile';

interface ProfileSetupProps {
  initial?: PlayerProfile | null;
  onSave: (profile: PlayerProfile) => void;
  submitLabel?: string;
}

export function ProfileSetup({
  initial,
  onSave,
  submitLabel = 'Start BrainTrail',
}: ProfileSetupProps) {
  const [nickname, setNickname] = useState(initial?.nickname ?? '');
  const [avatar, setAvatar] = useState(initial?.avatar ?? AVATAR_OPTIONS[0]);
  const [ageBand, setAgeBand] = useState<AgeBand>(initial?.ageBand ?? '8-10');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nickname.trim();
    if (cleaned.length < 2 || cleaned.length > 18) {
      setError('Please pick a nickname (2–18 characters).');
      return;
    }
    setError('');
    onSave({
      id: initial?.id ?? `local-${Date.now().toString(36)}`,
      nickname: cleaned,
      avatar,
      ageBand,
      createdAt: initial?.createdAt ?? new Date().toISOString(),
    });
  };

  return (
    <form className="card stack" onSubmit={handleSubmit} aria-label="Player profile setup">
      <h1 style={{ margin: 0, fontSize: '1.35rem' }}>
        {initial ? 'Edit your profile' : 'Create your nickname profile'}
      </h1>
      <p className="muted" style={{ margin: 0 }}>
        Nickname only — no real name, email, or personal info needed.
      </p>

      <div className="stack">
        <label htmlFor="nickname-input" style={{ fontWeight: 700 }}>
          Nickname
        </label>
        <input
          id="nickname-input"
          type="text"
          value={nickname}
          maxLength={18}
          placeholder="e.g. StarFox"
          onChange={(e) => setNickname(e.target.value)}
          style={{
            minHeight: 'var(--tap-min)',
            padding: '0.6rem 0.85rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-border)',
            background: 'var(--color-bg)',
            color: 'var(--color-text)',
          }}
        />
        {error && (
          <p role="alert" style={{ margin: 0, color: 'var(--color-danger)', fontWeight: 600 }}>
            {error}
          </p>
        )}
      </div>

      <fieldset style={{ border: 'none', padding: 0, margin: 0 }} className="stack">
        <legend style={{ fontWeight: 700, marginBottom: '0.35rem' }}>Pick an avatar</legend>
        <div className="row" role="radiogroup" aria-label="Avatar choices">
          {AVATAR_OPTIONS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              role="radio"
              aria-checked={avatar === emoji}
              aria-label={`Avatar ${emoji}`}
              className={`btn ${avatar === emoji ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '1.4rem', minWidth: 'var(--tap-min)', padding: '0.35rem' }}
              onClick={() => setAvatar(emoji)}
            >
              {emoji}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset style={{ border: 'none', padding: 0, margin: 0 }} className="stack">
        <legend style={{ fontWeight: 700, marginBottom: '0.35rem' }}>Age group</legend>
        <div className="row" role="radiogroup" aria-label="Age group">
          {AGE_BANDS.map((band) => (
            <button
              key={band.id}
              type="button"
              role="radio"
              aria-checked={ageBand === band.id}
              className={`btn ${ageBand === band.id ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setAgeBand(band.id)}
            >
              {band.label}
            </button>
          ))}
        </div>
      </fieldset>

      <button type="submit" className="btn btn-primary">
        {submitLabel}
      </button>
    </form>
  );
}

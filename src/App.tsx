import { useState } from 'react';
import { AppShell } from './components/AppShell';
import type { NavTab } from './components/BottomNav';
import { ProfileSetup } from './components/ProfileSetup';
import { storage } from './services/storage';
import type { PlayerProfile } from './types/profile';

export default function App() {
  const [tab, setTab] = useState<NavTab>('home');
  const [profile, setProfile] = useState<PlayerProfile | null>(() => storage.getProfile());

  const handleSaveProfile = (next: PlayerProfile) => {
    storage.saveProfile(next);
    setProfile(next);
  };

  if (!profile) {
    return (
      <main className="app-shell" style={{ padding: '1rem', justifyContent: 'center' }}>
        <ProfileSetup onSave={handleSaveProfile} />
      </main>
    );
  }

  return (
    <AppShell
      activeTab={tab}
      onSelectTab={setTab}
      headerRight={
        <span className="chip" aria-label={`Signed in as ${profile.nickname}`}>
          <span aria-hidden="true">{profile.avatar}</span>
          <span>{profile.nickname}</span>
        </span>
      }
    >
      <section className="card stack">
        <h1 style={{ margin: 0 }}>
          {tab === 'home' && `Hi, ${profile.nickname}!`}
          {tab === 'puzzles' && 'Puzzles'}
          {tab === 'tournament' && 'Tournament'}
          {tab === 'profile' && 'Your Profile'}
        </h1>
        {tab === 'profile' ? (
          <ProfileSetup initial={profile} onSave={handleSaveProfile} submitLabel="Save changes" />
        ) : (
          <p className="muted" style={{ margin: 0 }}>
            Age band: {profile.ageBand}. Logic puzzles with no ads, no chat, nickname only.
          </p>
        )}
      </section>
    </AppShell>
  );
}

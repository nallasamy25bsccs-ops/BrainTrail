import { useState } from 'react';
import { AppShell } from './components/AppShell';
import type { NavTab } from './components/BottomNav';

export default function App() {
  const [tab, setTab] = useState<NavTab>('home');

  return (
    <AppShell activeTab={tab} onSelectTab={setTab}>
      <section className="card stack">
        <h1 style={{ margin: 0 }}>
          {tab === 'home' && 'Welcome to BrainTrail'}
          {tab === 'puzzles' && 'Puzzles'}
          {tab === 'tournament' && 'Tournament'}
          {tab === 'profile' && 'Profile'}
        </h1>
        <p className="muted" style={{ margin: 0 }}>
          Logic puzzles for ages 8–15. No ads, no chat, nickname only.
        </p>
      </section>
    </AppShell>
  );
}

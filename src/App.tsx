import { useEffect, useMemo, useState } from 'react';
import { Award, Flame, Lock, Moon, Play, Shield, Sun, Users, Volume2, VolumeX } from 'lucide-react';
import { AppShell } from './components/AppShell';
import type { NavTab } from './components/BottomNav';
import { HintPanel } from './components/HintPanel';
import { MazeScreen } from './components/MazeScreen';
import { PatternScreen } from './components/PatternScreen';
import { ProfileSetup } from './components/ProfileSetup';
import { RiddleScreen } from './components/RiddleScreen';
import { SudokuScreen } from './components/SudokuScreen';
import { listPuzzlePlugins, type Puzzle, type PuzzleType } from './engine/types';
import './puzzles/sudokuPlugin';
import './puzzles/patterns';
import './puzzles/riddles';
import './puzzles/maze';
import type { MazeData } from './puzzles/maze';
import type { PatternData } from './puzzles/patterns';
import type { RiddleEntry } from './puzzles/riddles';
import type { SudokuPuzzleData } from './puzzles/sudokuPlugin';
import { ALL_BADGES, evaluateNewBadges } from './services/badges';
import { createClass, joinClass, loadClasses, removeStudent } from './services/classes';
import { getDailyPuzzlePlan, loadDailyState, markDailyCompleted } from './services/dailyTrail';
import { loadJournal, recordStrategy, STRATEGY_OPTIONS } from './services/journal';
import { buildFriendlyLeaderboard } from './services/leaderboard';
import { loadProgress, recordLevelResult } from './services/progression';
import { calculateScore, type ScoreResult } from './services/scoring';
import { applySettingsToDom, loadSettings, saveSettings, speakText } from './services/settings';
import { storage } from './services/storage';
import { queueSyncEvent } from './services/sync';
import { createTournament, loadTournaments, submitTournamentAttempt } from './services/tournaments';
import type { PlayerProfile } from './types/profile';

interface SolveStats {
  totalSolved: number;
  totalHints: number;
  byType: Record<PuzzleType, number>;
}

const EMPTY_STATS: SolveStats = {
  totalSolved: 0,
  totalHints: 0,
  byType: { sudoku: 0, pattern: 0, riddle: 0, maze: 0 },
};

export default function App() {
  const [tab, setTab] = useState<NavTab>('home');
  const [profile, setProfile] = useState<PlayerProfile | null>(() => storage.getProfile());
  const [settings, setSettings] = useState(() => loadSettings());
  const [badges, setBadges] = useState<string[]>(() => storage.get<string[]>('badges', []));
  const [stats, setStats] = useState<SolveStats>(() => storage.get<SolveStats>('stats', EMPTY_STATS));
  const [journal, setJournal] = useState(() => loadJournal());
  const [daily, setDaily] = useState(() => loadDailyState());
  const [classes, setClasses] = useState(() => loadClasses());
  const [tournaments, setTournaments] = useState(() => loadTournaments());

  const [activePuzzle, setActivePuzzle] = useState<Puzzle | null>(null);
  const [dailyItemId, setDailyItemId] = useState<string | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [startedAt, setStartedAt] = useState<number>(Date.now());
  const [lastResult, setLastResult] = useState<ScoreResult | null>(null);
  const [pickedStrategy, setPickedStrategy] = useState<string | null>(null);

  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [classNameInput, setClassNameInput] = useState('');
  const [classMsg, setClassMsg] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [parentUnlocked, setParentUnlocked] = useState(false);

  const progress = useMemo(
    () => (profile ? loadProgress(profile.ageBand) : null),
    [profile, stats.totalSolved],
  );
  const dailyPlan = useMemo(() => getDailyPuzzlePlan(daily.date), [daily.date]);
  const plugins = useMemo(() => listPuzzlePlugins(), []);

  useEffect(() => {
    applySettingsToDom(settings);
  }, [settings]);

  const updateSettings = (patch: Partial<typeof settings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveSettings(next);
  };

  const handleSaveProfile = (next: PlayerProfile) => {
    storage.saveProfile(next);
    setProfile(next);
  };

  const startPuzzle = (type: PuzzleType, level: number, seed: string, fromDailyId?: string) => {
    const plugin = plugins.find((p) => p.type === type);
    if (!plugin) return;
    setActivePuzzle(plugin.generate(level, seed));
    setDailyItemId(fromDailyId ?? null);
    setHintsUsed(0);
    setStartedAt(Date.now());
    setLastResult(null);
    setPickedStrategy(null);
  };

  const handlePuzzleSolved = ({ mistakes }: { mistakes: number }) => {
    if (!activePuzzle || !profile || !progress) return;
    const seconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    const result = calculateScore({ mistakes, hintsUsed, seconds });
    setLastResult(result);

    recordLevelResult(progress, activePuzzle.type, activePuzzle.level, result.stars);
    const nextStats: SolveStats = {
      totalSolved: stats.totalSolved + 1,
      totalHints: stats.totalHints + hintsUsed,
      byType: {
        ...stats.byType,
        [activePuzzle.type]: (stats.byType[activePuzzle.type] ?? 0) + 1,
      },
    };
    setStats(nextStats);
    storage.set('stats', nextStats);

    const nextBadges = evaluateNewBadges(badges, {
      type: activePuzzle.type,
      hintsUsed,
      mistakes,
    });
    setBadges(nextBadges);
    storage.set('badges', nextBadges);

    if (dailyItemId) {
      setDaily(markDailyCompleted(daily, dailyItemId, dailyPlan.length));
    }

    queueSyncEvent('score', {
      type: activePuzzle.type,
      level: activePuzzle.level,
      score: result.score,
      stars: result.stars,
    });
  };

  const handlePickStrategy = (id: string) => {
    setPickedStrategy(id);
    setJournal(recordStrategy(id));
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
      onSelectTab={(nextTab) => {
        setTab(nextTab);
        setActivePuzzle(null);
      }}
      headerRight={
        <div className="row" style={{ gap: '0.4rem' }}>
          <button
            type="button"
            className="btn btn-ghost"
            aria-label={settings.darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={() => updateSettings({ darkMode: !settings.darkMode })}
            style={{ minHeight: '40px', padding: '0.4rem' }}
          >
            {settings.darkMode ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          <span className="chip" aria-label={`Player ${profile.nickname}`}>
            <span aria-hidden="true">{profile.avatar}</span>
            <span>{profile.nickname}</span>
          </span>
        </div>
      }
    >
      {activePuzzle ? (
        <section className="card stack">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <h1 style={{ margin: 0, fontSize: '1.2rem' }}>{activePuzzle.title}</h1>
            <button type="button" className="btn btn-secondary" onClick={() => setActivePuzzle(null)}>
              Back
            </button>
          </div>

          {activePuzzle.type === 'sudoku' && (
            <SudokuScreen
              initialGrid={(activePuzzle.data as SudokuPuzzleData).grid}
              onSolve={handlePuzzleSolved}
            />
          )}
          {activePuzzle.type === 'pattern' && (
            <PatternScreen
              puzzle={activePuzzle as Puzzle<PatternData, string>}
              onSolve={handlePuzzleSolved}
            />
          )}
          {activePuzzle.type === 'riddle' && (
            <RiddleScreen
              puzzle={activePuzzle as Puzzle<RiddleEntry, string>}
              onSolve={handlePuzzleSolved}
            />
          )}
          {activePuzzle.type === 'maze' && (
            <MazeScreen maze={activePuzzle.data as MazeData} onSolve={handlePuzzleSolved} />
          )}

          {!lastResult ? (
            <HintPanel
              hints={activePuzzle.hints}
              onUseHint={(count) => setHintsUsed(Math.max(hintsUsed, count))}
              onSpeak={(text) => speakText(text, settings.soundOn)}
            />
          ) : (
            <div className="card stack" style={{ background: 'var(--color-accent-soft)' }}>
              <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
                {'⭐'.repeat(lastResult.stars)} {lastResult.score} points
              </h2>
              <p style={{ margin: 0 }}>{lastResult.message}</p>
              <div className="stack">
                <strong style={{ fontSize: '0.95rem' }}>Which strategy helped you?</strong>
                <div className="grid-2">
                  {STRATEGY_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`btn ${pickedStrategy === opt.id ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => handlePickStrategy(opt.id)}
                      style={{ justifyContent: 'flex-start', fontSize: '0.9rem' }}
                    >
                      <span aria-hidden="true">{opt.icon}</span>
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <button type="button" className="btn btn-primary" onClick={() => setActivePuzzle(null)}>
                Continue
              </button>
            </div>
          )}
        </section>
      ) : tab === 'home' ? (
        <div className="stack">
          <section className="card stack">
            <h1 style={{ margin: 0, fontSize: '1.35rem' }}>
              Hi, {profile.nickname}!
            </h1>
            <div className="row">
              <span className="chip">
                <Flame size={15} aria-hidden="true" />
                {daily.streak} day kind streak
              </span>
              <span className="chip">
                <Award size={15} aria-hidden="true" />
                {stats.totalSolved} solved
              </span>
            </div>
            <p className="muted" style={{ margin: 0 }}>
              Daily Trail: 3 mixed puzzles. Missing one day keeps your streak alive!
            </p>
            <div className="stack">
              {dailyPlan.map((item, idx) => {
                const done = daily.completedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`btn ${done ? 'btn-secondary' : 'btn-primary'}`}
                    style={{ justifyContent: 'space-between' }}
                    onClick={() =>
                      startPuzzle(item.type, progress?.[item.type].unlockedLevel ?? 1, item.seed, item.id)
                    }
                  >
                    <span>
                      {idx + 1}. {item.type.toUpperCase()}
                    </span>
                    <span>{done ? 'Done ✓' : 'Play'}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="card stack">
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Strategies I know</h2>
            {Object.keys(journal).length === 0 ? (
              <p className="muted" style={{ margin: 0 }}>
                Solve a puzzle and pick the strategy that helped to build your journal.
              </p>
            ) : (
              <div className="row">
                {STRATEGY_OPTIONS.filter((s) => journal[s.id]).map((s) => (
                  <span key={s.id} className="chip">
                    {s.icon} {s.label} ({journal[s.id]})
                  </span>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : tab === 'puzzles' ? (
        <div className="stack">
          {plugins.map((plugin) => {
            const tp = progress?.[plugin.type];
            const unlocked = tp?.unlockedLevel ?? 1;
            return (
              <section key={plugin.type} className="card stack">
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <div>
                    <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
                      {plugin.icon} {plugin.name}
                    </h2>
                    <p className="muted" style={{ margin: 0, fontSize: '0.9rem' }}>
                      {plugin.description}
                    </p>
                  </div>
                  <span className="chip">Up to Lv {unlocked}</span>
                </div>
                <div className="row">
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((lvl) => {
                    const isLocked = lvl > unlocked;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        disabled={isLocked}
                        className={`btn ${isLocked ? 'btn-secondary' : 'btn-primary'}`}
                        style={{
                          minWidth: '48px',
                          padding: '0.4rem 0.65rem',
                          opacity: isLocked ? 0.5 : 1,
                        }}
                        aria-label={`${plugin.name} level ${lvl}${isLocked ? ', locked' : ''}`}
                        onClick={() => startPuzzle(plugin.type, lvl, `${profile.id}-${lvl}`)}
                      >
                        {isLocked ? <Lock size={14} /> : lvl}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : tab === 'tournament' ? (
        <div className="stack">
          <section className="card stack">
            <h1 style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Users size={20} /> Class Codes & Tournaments
            </h1>
            <div className="row">
              <input
                type="text"
                placeholder="Enter 6-letter code"
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                maxLength={6}
                aria-label="Class join code"
                style={{
                  flex: 1,
                  minHeight: 'var(--tap-min)',
                  padding: '0.5rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border)',
                  background: 'var(--color-bg)',
                  color: 'var(--color-text)',
                }}
              />
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const room = joinClass(joinCodeInput, profile);
                  setClasses(loadClasses());
                  setClassMsg(room ? `Joined ${room.name}!` : 'Class code not found.');
                }}
              >
                Join
              </button>
            </div>
            <div className="row">
              <input
                type="text"
                placeholder="New class name (teacher)"
                value={classNameInput}
                onChange={(e) => setClassNameInput(e.target.value)}
                aria-label="New class name"
                style={{
                  flex: 1,
                  minHeight: 'var(--tap-min)',
                  padding: '0.5rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border)',
                  background: 'var(--color-bg)',
                  color: 'var(--color-text)',
                }}
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  const room = createClass(classNameInput, profile.id);
                  setClasses(loadClasses());
                  setClassNameInput('');
                  setClassMsg(`Created class ${room.name} · Code: ${room.code}`);
                }}
              >
                Create class
              </button>
            </div>
            {classMsg && (
              <p className="chip" role="status" style={{ margin: 0 }}>
                {classMsg}
              </p>
            )}
          </section>

          {classes.map((room) => {
            const lb = buildFriendlyLeaderboard(
              room.members.map((m) => ({ id: m.id, nickname: m.nickname, avatar: m.avatar, score: m.score })),
              profile.id,
              room.members.reduce((sum, m) => sum + m.solved, 0) + stats.totalSolved,
              room.teamGoal,
            );
            const roomTournaments = tournaments.filter((t) => t.classCode === room.code);
            return (
              <section key={room.code} className="card stack">
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <strong>{room.name}</strong>
                  <span className="chip">Code: {room.code}</span>
                </div>
                <p className="muted" style={{ margin: 0, fontSize: '0.9rem' }}>
                  Team goal: {lb.teamSolved}/{lb.teamGoal} puzzles solved
                </p>
                {lb.top3.length > 0 && (
                  <div className="stack">
                    <strong style={{ fontSize: '0.9rem' }}>Top 3</strong>
                    {lb.top3.map((entry, idx) => (
                      <div key={entry.id} className="row" style={{ justifyContent: 'space-between' }}>
                        <span>
                          #{idx + 1} {entry.avatar} {entry.nickname}
                        </span>
                        <span>{entry.score} pts</span>
                      </div>
                    ))}
                    {lb.ownRank !== null && (
                      <p className="muted" style={{ margin: 0, fontSize: '0.88rem' }}>
                        Your rank: #{lb.ownRank} ({lb.ownScore} pts)
                      </p>
                    )}
                  </div>
                )}
                <div className="row">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      createTournament({
                        classCode: room.code,
                        title: `${room.name} Sprint`,
                        durationMinutes: 15,
                      });
                      setTournaments(loadTournaments());
                    }}
                  >
                    <Play size={16} /> Start tournament
                  </button>
                  {room.ownerId === profile.id &&
                    room.members.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => {
                          removeStudent(room.code, m.id);
                          setClasses(loadClasses());
                        }}
                      >
                        Remove {m.nickname}
                      </button>
                    ))}
                </div>
                {roomTournaments.map((tr) => (
                  <div key={tr.id} className="row" style={{ justifyContent: 'space-between' }}>
                    <span>
                      {tr.title} ({tr.durationMinutes}m · {tr.attempts.length} entries)
                    </span>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        const res = submitTournamentAttempt(tr.id, {
                          memberId: profile.id,
                          nickname: profile.nickname,
                          avatar: profile.avatar,
                          score: 85,
                        });
                        setClassMsg(res.ok ? 'Tournament attempt recorded!' : res.reason ?? '');
                        setTournaments(loadTournaments());
                      }}
                    >
                      Play once
                    </button>
                  </div>
                ))}
              </section>
            );
          })}
        </div>
      ) : (
        <div className="stack">
          <section className="card stack">
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Badges ({badges.length}/{ALL_BADGES.length})</h2>
            <div className="row">
              {ALL_BADGES.map((b) => {
                const earned = badges.includes(b.id);
                return (
                  <span
                    key={b.id}
                    className="chip"
                    style={{ opacity: earned ? 1 : 0.45 }}
                    title={b.description}
                  >
                    {b.icon} {b.label}
                  </span>
                );
              })}
            </div>
          </section>

          <section className="card stack">
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Accessibility & Sound</h2>
            <div className="grid-2">
              <button
                type="button"
                className={`btn ${settings.darkMode ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => updateSettings({ darkMode: !settings.darkMode })}
              >
                {settings.darkMode ? <Sun size={18} /> : <Moon size={18} />} Dark mode
              </button>
              <button
                type="button"
                className={`btn ${settings.largeText ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => updateSettings({ largeText: !settings.largeText })}
              >
                Aa Larger text
              </button>
              <button
                type="button"
                className={`btn ${settings.colorBlindSafe ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => updateSettings({ colorBlindSafe: !settings.colorBlindSafe })}
              >
                Color-blind safe
              </button>
              <button
                type="button"
                className={`btn ${settings.soundOn ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => updateSettings({ soundOn: !settings.soundOn })}
              >
                {settings.soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />} Sound
              </button>
            </div>
          </section>

          <section className="card stack">
            <h2 style={{ margin: 0, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Shield size={18} /> Parent & Teacher Progress View
            </h2>
            {!parentUnlocked ? (
              <div className="row">
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder={settings.parentPin ? 'Enter 4-digit PIN' : 'Set 4-digit PIN'}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  aria-label="Parent PIN"
                  style={{
                    flex: 1,
                    minHeight: 'var(--tap-min)',
                    padding: '0.5rem 0.75rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--color-border)',
                    background: 'var(--color-bg)',
                    color: 'var(--color-text)',
                  }}
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    if (!settings.parentPin && pinInput.length === 4) {
                      updateSettings({ parentPin: pinInput });
                      setParentUnlocked(true);
                    } else if (pinInput === settings.parentPin) {
                      setParentUnlocked(true);
                    }
                  }}
                >
                  {settings.parentPin ? 'Unlock' : 'Set PIN'}
                </button>
              </div>
            ) : (
              <div className="stack">
                <p style={{ margin: 0 }}>
                  Total solved: <strong>{stats.totalSolved}</strong> · Hints used:{' '}
                  <strong>{stats.totalHints}</strong>
                </p>
                <div className="row">
                  {(['sudoku', 'pattern', 'riddle', 'maze'] as PuzzleType[]).map((t) => (
                    <span key={t} className="chip">
                      {t}: {stats.byType[t] ?? 0}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setParentUnlocked(false);
                    setPinInput('');
                  }}
                >
                  Lock view
                </button>
              </div>
            )}
          </section>

          <ProfileSetup initial={profile} onSave={handleSaveProfile} submitLabel="Save profile" />
        </div>
      )}
    </AppShell>
  );
}

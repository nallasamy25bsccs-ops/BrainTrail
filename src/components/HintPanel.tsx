import { useState } from 'react';
import { Lightbulb, Volume2 } from 'lucide-react';
import type { StrategyHint } from '../engine/types';

interface HintPanelProps {
  hints: readonly StrategyHint[];
  onUseHint: (stepCount: number) => void;
  onSpeak?: (text: string) => void;
}

export function HintPanel({ hints, onUseHint, onSpeak }: HintPanelProps) {
  const [shown, setShown] = useState(0);

  const revealNext = () => {
    const next = Math.min(hints.length, shown + 1);
    setShown(next);
    onUseHint(next);
  };

  return (
    <div className="card stack" style={{ background: 'var(--color-surface-alt)' }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Lightbulb size={18} aria-hidden="true" />
          Strategy Hints ({shown}/{hints.length})
        </span>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={shown >= hints.length}
          onClick={revealNext}
        >
          {shown === 0 ? 'Need a hint?' : shown >= hints.length ? 'All hints shown' : 'Next hint'}
        </button>
      </div>
      {hints.slice(0, shown).map((h) => (
        <div key={h.step} className="stack" style={{ gap: '0.2rem' }}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <strong style={{ fontSize: '0.9rem' }}>
              Step {h.step}: {h.label}
            </strong>
            {onSpeak && (
              <button
                type="button"
                className="btn btn-ghost"
                aria-label={`Read hint ${h.step} aloud`}
                onClick={() => onSpeak(h.text)}
                style={{ minHeight: '36px', padding: '0.25rem 0.5rem' }}
              >
                <Volume2 size={16} />
              </button>
            )}
          </div>
          <p style={{ margin: 0, fontSize: '0.95rem' }}>{h.text}</p>
        </div>
      ))}
    </div>
  );
}

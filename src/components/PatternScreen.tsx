import { useState } from 'react';
import type { Puzzle } from '../engine/types';
import type { PatternData } from '../puzzles/patterns';

interface PatternScreenProps {
  puzzle: Puzzle<PatternData, string>;
  onSolve: (stats: { mistakes: number }) => void;
}

export function PatternScreen({ puzzle, onSolve }: PatternScreenProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [solved, setSolved] = useState(false);

  const pick = (choice: string) => {
    if (solved) return;
    setSelected(choice);
    if (choice === puzzle.solution) {
      setSolved(true);
      onSolve({ mistakes });
    } else {
      setMistakes((m) => m + 1);
    }
  };

  return (
    <div className="stack">
      <p style={{ margin: 0, fontWeight: 700 }}>{puzzle.data.prompt}</p>
      <div className="row" style={{ justifyContent: 'center', padding: '0.75rem 0' }}>
        {puzzle.data.sequence.map((item, idx) => (
          <div
            key={`${item}-${idx}`}
            style={{
              minWidth: '52px',
              minHeight: '52px',
              padding: '0.4rem 0.65rem',
              borderRadius: 'var(--radius-sm)',
              border: `2px solid ${item === '?' ? 'var(--color-primary)' : 'var(--color-border)'}`,
              background: item === '?' ? 'var(--color-primary-soft)' : 'var(--color-surface-alt)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: puzzle.data.kind === 'shape' ? '1.5rem' : '1.25rem',
              fontWeight: 800,
            }}
          >
            {item}
          </div>
        ))}
      </div>
      <div className="grid-2">
        {puzzle.data.choices.map((choice) => {
          const isWrong = selected === choice && choice !== puzzle.solution;
          const isRight = solved && choice === puzzle.solution;
          return (
            <button
              key={choice}
              type="button"
              className={`btn ${isRight ? 'btn-primary' : 'btn-secondary'}`}
              style={{
                fontSize: puzzle.data.kind === 'shape' ? '1.4rem' : '1.15rem',
                borderColor: isWrong ? 'var(--color-danger)' : undefined,
                background: isWrong ? 'var(--color-danger-soft)' : undefined,
              }}
              onClick={() => pick(choice)}
            >
              {choice}
            </button>
          );
        })}
      </div>
      {selected && !solved && (
        <p className="muted" role="status" style={{ margin: 0 }}>
          Good try! Check the rule between items and give it another shot.
        </p>
      )}
    </div>
  );
}

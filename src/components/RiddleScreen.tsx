import { useState } from 'react';
import type { Puzzle } from '../engine/types';
import type { RiddleEntry } from '../puzzles/riddles';

interface RiddleScreenProps {
  puzzle: Puzzle<RiddleEntry, string>;
  onSolve: (stats: { mistakes: number }) => void;
}

export function RiddleScreen({ puzzle, onSolve }: RiddleScreenProps) {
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
      <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, lineHeight: 1.45 }}>
        {puzzle.data.question}
      </p>
      <div className="stack">
        {puzzle.data.choices.map((choice) => {
          const isWrong = selected === choice && choice !== puzzle.solution;
          const isRight = solved && choice === puzzle.solution;
          return (
            <button
              key={choice}
              type="button"
              className={`btn ${isRight ? 'btn-primary' : 'btn-secondary'}`}
              style={{
                justifyContent: 'flex-start',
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
          Not quite — try a hint or look at the words in a new way!
        </p>
      )}
    </div>
  );
}

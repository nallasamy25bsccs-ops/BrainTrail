import { useMemo, useState } from 'react';
import { Eraser, Pencil, Undo2 } from 'lucide-react';
import {
  cloneGrid,
  findConflicts,
  getBoxDims,
  isSolved,
  type SudokuGrid,
  type SudokuSize,
} from '../puzzles/sudoku';

interface SudokuScreenProps {
  initialGrid: SudokuGrid;
  onSolve: (stats: { mistakes: number }) => void;
}

export function SudokuScreen({ initialGrid, onSolve }: SudokuScreenProps) {
  const size = initialGrid.length as SudokuSize;
  const { boxRows, boxCols } = getBoxDims(size);
  const [grid, setGrid] = useState<SudokuGrid>(() => cloneGrid(initialGrid));
  const [history, setHistory] = useState<SudokuGrid[]>([]);
  const [notes, setNotes] = useState<Record<string, number[]>>({});
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [noteMode, setNoteMode] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [solved, setSolved] = useState(false);

  const conflicts = useMemo(() => findConflicts(grid), [grid]);

  const setCell = (value: number) => {
    if (!selected || solved) return;
    const [r, c] = selected;
    if (initialGrid[r][c] !== 0) return;

    const key = `${r},${c}`;
    if (noteMode && value !== 0) {
      setNotes((prev) => {
        const current = prev[key] ?? [];
        const next = current.includes(value)
          ? current.filter((n) => n !== value)
          : [...current, value].sort((a, b) => a - b);
        return { ...prev, [key]: next };
      });
      return;
    }

    setHistory((h) => [...h, cloneGrid(grid)]);
    const next = cloneGrid(grid);
    next[r][c] = value;
    setGrid(next);
    if (value !== 0) {
      setNotes((prev) => ({ ...prev, [key]: [] }));
      if (findConflicts(next).has(key)) {
        setMistakes((m) => m + 1);
      }
    }
    if (isSolved(next)) {
      setSolved(true);
      onSolve({ mistakes });
    }
  };

  const handleUndo = () => {
    if (history.length === 0 || solved) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setGrid(prev);
  };

  return (
    <div className="stack">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="chip">{size}×{size} Sudoku</span>
        <span className="muted" style={{ fontSize: '0.9rem' }}>
          {solved ? 'Solved!' : `Conflicts: ${conflicts.size}`}
        </span>
      </div>

      <div
        role="grid"
        aria-label={`${size} by ${size} Sudoku board`}
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${size}, 1fr)`,
          border: '2px solid var(--color-text)',
          borderRadius: 'var(--radius-sm)',
          overflow: 'hidden',
          background: 'var(--color-surface)',
          maxWidth: '420px',
          width: '100%',
          margin: '0 auto',
        }}
      >
        {grid.map((row, r) =>
          row.map((val, c) => {
            const key = `${r},${c}`;
            const isGiven = initialGrid[r][c] !== 0;
            const isSelected = selected?.[0] === r && selected?.[1] === c;
            const isConflict = conflicts.has(key);
            const cellNotes = notes[key] ?? [];
            const borderRight =
              (c + 1) % boxCols === 0 && c < size - 1
                ? '2px solid var(--color-text)'
                : '1px solid var(--color-border)';
            const borderBottom =
              (r + 1) % boxRows === 0 && r < size - 1
                ? '2px solid var(--color-text)'
                : '1px solid var(--color-border)';

            return (
              <button
                key={key}
                type="button"
                role="gridcell"
                aria-label={`Row ${r + 1}, Column ${c + 1}, ${
                  val ? val : 'empty'
                }${isConflict ? ', conflict' : ''}`}
                onClick={() => setSelected([r, c])}
                style={{
                  aspectRatio: '1',
                  minHeight: size === 9 ? '38px' : '48px',
                  border: 'none',
                  borderRight,
                  borderBottom,
                  padding: '2px',
                  background: isConflict
                    ? 'var(--color-danger-soft)'
                    : isSelected
                      ? 'var(--color-primary-soft)'
                      : isGiven
                        ? 'var(--color-surface-alt)'
                        : 'var(--color-surface)',
                  color: isConflict
                    ? 'var(--color-danger)'
                    : isGiven
                      ? 'var(--color-text)'
                      : 'var(--color-primary)',
                  fontWeight: isGiven ? 800 : 700,
                  fontSize: size === 9 ? '1rem' : '1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {val !== 0 ? (
                  val
                ) : cellNotes.length > 0 ? (
                  <span style={{ fontSize: '0.62rem', color: 'var(--color-text-muted)' }}>
                    {cellNotes.join(' ')}
                  </span>
                ) : (
                  ''
                )}
              </button>
            );
          }),
        )}
      </div>

      <div className="row" style={{ justifyContent: 'center' }}>
        <button
          type="button"
          className={`btn ${noteMode ? 'btn-primary' : 'btn-secondary'}`}
          aria-pressed={noteMode}
          onClick={() => setNoteMode((n) => !n)}
        >
          <Pencil size={18} aria-hidden="true" />
          <span>Notes {noteMode ? 'On' : 'Off'}</span>
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={history.length === 0}
          onClick={handleUndo}
        >
          <Undo2 size={18} aria-hidden="true" />
          <span>Undo</span>
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => setCell(0)}>
          <Eraser size={18} aria-hidden="true" />
          <span>Clear</span>
        </button>
      </div>

      <div
        className="row"
        style={{ justifyContent: 'center' }}
        aria-label="Number pad"
      >
        {Array.from({ length: size }, (_, i) => i + 1).map((num) => (
          <button
            key={num}
            type="button"
            className="btn btn-secondary"
            style={{ minWidth: 'var(--tap-min)', fontWeight: 800 }}
            onClick={() => setCell(num)}
          >
            {num}
          </button>
        ))}
      </div>
    </div>
  );
}

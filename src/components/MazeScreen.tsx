import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { canMove, type Direction, type MazeData } from '../puzzles/maze';

interface MazeScreenProps {
  maze: MazeData;
  onSolve: (stats: { mistakes: number }) => void;
}

export function MazeScreen({ maze, onSolve }: MazeScreenProps) {
  const [pos, setPos] = useState<[number, number]>(maze.start);
  const [solved, setSolved] = useState(false);
  const [bumps, setBumps] = useState(0);
  const touchStart = useRef<[number, number] | null>(null);

  const move = useCallback(
    (dir: Direction) => {
      if (solved) return;
      const next = canMove(maze, pos, dir);
      if (next[0] === pos[0] && next[1] === pos[1]) {
        setBumps((b) => b + 1);
        return;
      }
      setPos(next);
      if (next[0] === maze.goal[0] && next[1] === maze.goal[1]) {
        setSolved(true);
        onSolve({ mistakes: Math.floor(bumps / 3) });
      }
    },
    [bumps, maze, onSolve, pos, solved],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, Direction> = {
        ArrowUp: 'up',
        ArrowRight: 'right',
        ArrowDown: 'down',
        ArrowLeft: 'left',
        w: 'up',
        d: 'right',
        s: 'down',
        a: 'left',
      };
      const dir = map[e.key];
      if (dir) {
        e.preventDefault();
        move(dir);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move]);

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStart.current = [t.clientX, t.clientY];
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current[0];
    const dy = t.clientY - touchStart.current[1];
    touchStart.current = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
    if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
    else move(dy > 0 ? 'down' : 'up');
  };

  return (
    <div className="stack" style={{ alignItems: 'center' }}>
      <div
        role="img"
        aria-label={`Maze ${maze.size} by ${maze.size}. Position row ${pos[0] + 1}, column ${pos[1] + 1}.`}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${maze.size}, 1fr)`,
          width: '100%',
          maxWidth: '380px',
          aspectRatio: '1',
          background: 'var(--color-surface)',
          border: '2px solid var(--color-text)',
          touchAction: 'none',
        }}
      >
        {maze.cells.flat().map((cell) => {
          const isPlayer = pos[0] === cell.row && pos[1] === cell.col;
          const isGoal = maze.goal[0] === cell.row && maze.goal[1] === cell.col;
          return (
            <div
              key={`${cell.row},${cell.col}`}
              style={{
                borderTop: cell.walls.top ? '2px solid var(--color-text)' : '1px solid transparent',
                borderRight: cell.walls.right ? '2px solid var(--color-text)' : '1px solid transparent',
                borderBottom: cell.walls.bottom ? '2px solid var(--color-text)' : '1px solid transparent',
                borderLeft: cell.walls.left ? '2px solid var(--color-text)' : '1px solid transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: isPlayer
                  ? 'var(--color-primary-soft)'
                  : isGoal
                    ? 'var(--color-accent-soft)'
                    : undefined,
                fontSize: maze.size > 8 ? '0.85rem' : '1.1rem',
              }}
            >
              {isPlayer ? '●' : isGoal ? '★' : ''}
            </div>
          );
        })}
      </div>

      <div
        aria-label="Maze directional controls"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, var(--tap-min))',
          gap: '0.4rem',
        }}
      >
        <div />
        <button type="button" className="btn btn-secondary" aria-label="Move up" onClick={() => move('up')}>
          <ArrowUp size={20} />
        </button>
        <div />
        <button type="button" className="btn btn-secondary" aria-label="Move left" onClick={() => move('left')}>
          <ArrowLeft size={20} />
        </button>
        <button type="button" className="btn btn-secondary" aria-label="Move down" onClick={() => move('down')}>
          <ArrowDown size={20} />
        </button>
        <button type="button" className="btn btn-secondary" aria-label="Move right" onClick={() => move('right')}>
          <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
}

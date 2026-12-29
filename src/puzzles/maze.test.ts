import { describe, expect, it } from 'vitest';
import { getPuzzlePlugin } from '../engine/types';
import { generateMaze, isMazeSolvable, mazeSizeForLevel } from './maze';

describe('maze generator', () => {
  it('registers maze plugin and generates solvable mazes for levels 1-10', () => {
    expect(getPuzzlePlugin('maze')).toBeDefined();
    for (let lvl = 1; lvl <= 10; lvl++) {
      const size = mazeSizeForLevel(lvl);
      const maze = generateMaze(size, `lvl-${lvl}`);
      expect(isMazeSolvable(maze)).toBe(true);
    }
  });
});

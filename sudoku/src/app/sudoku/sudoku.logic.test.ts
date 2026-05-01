import { describe, expect, it } from 'vitest';
import { findConflicts, isComplete, parseBoard, setCell } from './sudoku.logic';
import type { Board, CellValue } from './sudoku.model';

const SOLVED: number[][] = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9],
];

const PARTIAL: number[][] = [
  [5, 3, 0, 0, 7, 0, 0, 0, 0],
  [6, 0, 0, 1, 9, 5, 0, 0, 0],
  [0, 9, 8, 0, 0, 0, 0, 6, 0],
  [8, 0, 0, 0, 6, 0, 0, 0, 3],
  [4, 0, 0, 8, 0, 3, 0, 0, 1],
  [7, 0, 0, 0, 2, 0, 0, 0, 6],
  [0, 6, 0, 0, 0, 0, 2, 8, 0],
  [0, 0, 0, 4, 1, 9, 0, 0, 5],
  [0, 0, 0, 0, 8, 0, 0, 7, 9],
];

describe('parseBoard', () => {
  it('marks non-zero cells as given and zeroes as empty', () => {
    const b = parseBoard(PARTIAL);
    expect(b[0][0]).toEqual({ value: 5, given: true });
    expect(b[0][2]).toEqual({ value: 0, given: false });
  });

  it('throws on wrong row count', () => {
    expect(() => parseBoard(PARTIAL.slice(0, 8))).toThrow(RangeError);
  });

  it('throws on wrong column count', () => {
    const bad = PARTIAL.map((r, i) => (i === 0 ? r.slice(0, 8) : r));
    expect(() => parseBoard(bad)).toThrow(RangeError);
  });

  it('throws on out-of-range value', () => {
    const bad = PARTIAL.map((r, i) => (i === 0 ? [10, ...r.slice(1)] : r));
    expect(() => parseBoard(bad)).toThrow(RangeError);
  });
});

describe('setCell', () => {
  it('returns a new Board with the value applied', () => {
    const b = parseBoard(PARTIAL);
    const next = setCell(b, 0, 2, 4);
    expect(next[0][2]).toEqual({ value: 4, given: false });
  });

  it('preserves the given flag of the original cell', () => {
    const b = parseBoard(PARTIAL);
    const next = setCell(b, 0, 0, 7 as CellValue);
    expect(next[0][0]).toEqual({ value: 7, given: true });
  });

  it('does not mutate the input board', () => {
    const b = parseBoard(PARTIAL);
    const before = b[0][2].value;
    setCell(b, 0, 2, 4);
    expect(b[0][2].value).toBe(before);
  });
});

describe('findConflicts', () => {
  function boardWith(values: ReadonlyMap<string, CellValue>): Board {
    const empty = parseBoard(Array.from({ length: 9 }, () => Array<number>(9).fill(0)));
    let next = empty;
    for (const [key, v] of values) {
      const [r, c] = key.split(',').map(Number);
      next = setCell(next, r, c, v);
    }
    return next;
  }

  it('returns [] for an empty cell', () => {
    const b = parseBoard(PARTIAL);
    expect(findConflicts(b, 0, 2)).toEqual([]);
  });

  it('detects same-row conflicts', () => {
    const b = boardWith(new Map([['0,0', 5], ['0,4', 5]]));
    expect(findConflicts(b, 0, 0)).toContainEqual([0, 4]);
  });

  it('detects same-column conflicts', () => {
    const b = boardWith(new Map([['0,3', 7], ['5,3', 7]]));
    expect(findConflicts(b, 0, 3)).toContainEqual([5, 3]);
  });

  it('detects same 3x3 box conflicts', () => {
    const b = boardWith(new Map([['0,0', 9], ['2,2', 9]]));
    expect(findConflicts(b, 0, 0)).toContainEqual([2, 2]);
  });

  it('deduplicates conflicts that fall in row + column + box', () => {
    const b = boardWith(new Map([['0,0', 4], ['0,1', 4]]));
    const conflicts = findConflicts(b, 0, 0);
    expect(conflicts).toHaveLength(1);
    expect(conflicts).toContainEqual([0, 1]);
  });
});

describe('isComplete', () => {
  it('is true for a fully solved board', () => {
    expect(isComplete(parseBoard(SOLVED))).toBe(true);
  });

  it('is false when any cell is empty', () => {
    expect(isComplete(parseBoard(PARTIAL))).toBe(false);
  });

  it('is false when the board has a conflict', () => {
    const b = setCell(parseBoard(SOLVED), 0, 0, (SOLVED[0][1] as CellValue) ?? 1);
    expect(isComplete(b)).toBe(false);
  });
});

export type Difficulty = 'easy' | 'medium' | 'hard' | 'random';

export type CellValue = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface Cell {
  readonly value: CellValue;
  readonly given: boolean;
}

export type Board = ReadonlyArray<ReadonlyArray<Cell>>;

export type CellCoord = readonly [row: number, col: number];

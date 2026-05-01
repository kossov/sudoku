import type { Board, Cell, CellCoord, CellValue } from './sudoku.model';

const SIZE = 9;
const BOX = 3;

function asCellValue(n: number): CellValue {
  if (!Number.isInteger(n) || n < 0 || n > 9) {
    throw new RangeError(`Invalid cell value: ${n}`);
  }
  return n as CellValue;
}

export function parseBoard(raw: ReadonlyArray<ReadonlyArray<number>>): Board {
  if (raw.length !== SIZE) {
    throw new RangeError(`Board must have ${SIZE} rows, got ${raw.length}`);
  }
  return raw.map((row) => {
    if (row.length !== SIZE) {
      throw new RangeError(`Row must have ${SIZE} cells, got ${row.length}`);
    }
    return row.map<Cell>((n) => {
      const value = asCellValue(n);
      return { value, given: value !== 0 };
    });
  });
}

export function setCell(board: Board, row: number, col: number, value: CellValue): Board {
  return board.map((r, ri) =>
    ri === row ? r.map((c, ci) => (ci === col ? { ...c, value } : c)) : r,
  );
}

export function findConflicts(board: Board, row: number, col: number): ReadonlyArray<CellCoord> {
  const value = board[row][col].value;
  if (value === 0) return [];

  const out: Array<CellCoord> = [];
  const seen = new Set<number>();
  const push = (r: number, c: number): void => {
    if (r === row && c === col) return;
    const key = r * SIZE + c;
    if (seen.has(key)) return;
    if (board[r][c].value === value) {
      seen.add(key);
      out.push([r, c] as const);
    }
  };

  for (let i = 0; i < SIZE; i++) {
    push(row, i);
    push(i, col);
  }
  const boxRow = Math.floor(row / BOX) * BOX;
  const boxCol = Math.floor(col / BOX) * BOX;
  for (let r = boxRow; r < boxRow + BOX; r++) {
    for (let c = boxCol; c < boxCol + BOX; c++) {
      push(r, c);
    }
  }
  return out;
}

export function isComplete(board: Board): boolean {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c].value === 0) return false;
      if (findConflicts(board, r, c).length > 0) return false;
    }
  }
  return true;
}

import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type { Board, CellCoord, CellValue, Difficulty } from './sudoku.model';
import { findConflicts, isComplete, setCell } from './sudoku.logic';
import { SugokuApiService } from './sugoku.service';

export type GameStatus = 'idle' | 'loading' | 'playing' | 'solved' | 'broken' | 'error';

const EMPTY_BOARD: Board = Array.from({ length: 9 }, () =>
  Array.from({ length: 9 }, () => ({ value: 0 as CellValue, given: false })),
);

@Injectable({ providedIn: 'root' })
export class GameStore {
  private readonly api = inject(SugokuApiService);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly _board = signal<Board>(EMPTY_BOARD);
  private readonly _selected = signal<CellCoord | null>(null);
  private readonly _difficulty = signal<Difficulty>('random');
  private readonly _status = signal<GameStatus>('idle');

  readonly board = this._board.asReadonly();
  readonly selected = this._selected.asReadonly();
  readonly difficulty = this._difficulty.asReadonly();
  readonly status = this._status.asReadonly();
  readonly loading = this.api.loading;

  readonly conflicts = computed<ReadonlySet<number>>(() => {
    const board = this._board();
    const keys = new Set<number>();
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c].value !== 0 && findConflicts(board, r, c).length > 0) {
          keys.add(r * 9 + c);
        }
      }
    }
    return keys;
  });

  readonly isSolved = computed(() => isComplete(this._board()));

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.newGame('random');
    }
  }

  isEditable(row: number, col: number): boolean {
    return !this._board()[row][col].given && this._status() !== 'loading';
  }

  newGame(difficulty?: Difficulty): void {
    const d = difficulty ?? this._difficulty();
    this._difficulty.set(d);
    this._status.set('loading');
    this._selected.set(null);
    this.api.board(d).subscribe({
      next: (board) => {
        this._board.set(board);
        this._status.set('playing');
      },
      error: () => this._status.set('error'),
    });
  }

  select(row: number, col: number): void {
    this._selected.set([row, col]);
  }

  setValue(value: CellValue): void {
    const sel = this._selected();
    if (!sel) return;
    const [r, c] = sel;
    if (!this.isEditable(r, c)) return;
    this._board.update((b) => setCell(b, r, c, value));
    const status = this._status();
    if (status === 'solved' || status === 'broken') {
      this._status.set('playing');
    }
  }

  erase(): void {
    this.setValue(0);
  }

  validate(): void {
    this._status.set('loading');
    this.api.validate(this._board()).subscribe({
      next: (status) => {
        this._status.set(status === 'solved' ? 'solved' : 'broken');
      },
      error: () => this._status.set('error'),
    });
  }

  solve(): void {
    const current = this._board();
    this._status.set('loading');
    this.api.solve(current).subscribe({
      next: (solution) => {
        const merged: Board = solution.map((row, ri) =>
          row.map((cell, ci) => ({ value: cell.value, given: current[ri][ci].given })),
        );
        this._board.set(merged);
        this._status.set('solved');
      },
      error: () => this._status.set('error'),
    });
  }
}

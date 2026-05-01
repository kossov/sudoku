import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import type { Cell, CellValue } from './sudoku.model';
import { GameStore } from './game.store';

@Component({
  selector: 'app-sudoku-board',
  template: `
    @for (row of store.board(); track $index; let r = $index) {
      @for (cell of row; track $index; let c = $index) {
        <button
          type="button"
          class="cell"
          [class.given]="cell.given"
          [class.selected]="isSelected(r, c)"
          [class.related]="isRelated(r, c)"
          [class.conflict]="isConflict(r, c)"
          [class.row-divider]="r % 3 === 0 && r > 0"
          [class.col-divider]="c % 3 === 0 && c > 0"
          [attr.aria-label]="cellLabel(cell, r, c)"
          [attr.aria-selected]="isSelected(r, c)"
          [attr.aria-invalid]="isConflict(r, c) || null"
          [attr.aria-readonly]="cell.given || null"
          (click)="store.select(r, c)"
        >
          {{ cell.value || '' }}
        </button>
      }
    }
  `,
  styleUrl: './sudoku-board.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'grid',
    'aria-label': 'Sudoku board',
    tabindex: '0',
    '(keydown)': 'onKeyDown($event)',
  },
})
export class SudokuBoard {
  protected readonly store = inject(GameStore);

  private readonly relatedSet = computed<ReadonlySet<number>>(() => {
    const sel = this.store.selected();
    if (!sel) return new Set<number>();
    const [sr, sc] = sel;
    const set = new Set<number>();
    for (let i = 0; i < 9; i++) {
      set.add(sr * 9 + i);
      set.add(i * 9 + sc);
    }
    const br = Math.floor(sr / 3) * 3;
    const bc = Math.floor(sc / 3) * 3;
    for (let r = br; r < br + 3; r++) {
      for (let c = bc; c < bc + 3; c++) {
        set.add(r * 9 + c);
      }
    }
    return set;
  });

  protected isSelected(row: number, col: number): boolean {
    const sel = this.store.selected();
    return sel !== null && sel[0] === row && sel[1] === col;
  }

  protected isRelated(row: number, col: number): boolean {
    return this.relatedSet().has(row * 9 + col) && !this.isSelected(row, col);
  }

  protected isConflict(row: number, col: number): boolean {
    return this.store.conflicts().has(row * 9 + col);
  }

  protected cellLabel(cell: Cell, row: number, col: number): string {
    const pos = `row ${row + 1}, column ${col + 1}`;
    if (cell.value === 0) return `Empty, ${pos}`;
    return `${cell.value}${cell.given ? ' (given)' : ''}, ${pos}`;
  }

  protected onKeyDown(event: KeyboardEvent): void {
    const sel = this.store.selected();
    const arrowKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'] as const;

    if (sel === null) {
      if ((arrowKeys as ReadonlyArray<string>).includes(event.key)) {
        event.preventDefault();
        this.store.select(0, 0);
      }
      return;
    }

    const [r, c] = sel;
    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault();
        this.store.select(Math.max(0, r - 1), c);
        return;
      case 'ArrowDown':
        event.preventDefault();
        this.store.select(Math.min(8, r + 1), c);
        return;
      case 'ArrowLeft':
        event.preventDefault();
        this.store.select(r, Math.max(0, c - 1));
        return;
      case 'ArrowRight':
        event.preventDefault();
        this.store.select(r, Math.min(8, c + 1));
        return;
      case '0':
      case 'Backspace':
      case 'Delete':
        event.preventDefault();
        this.store.erase();
        return;
      default:
        if (/^[1-9]$/.test(event.key)) {
          event.preventDefault();
          this.store.setValue(Number(event.key) as CellValue);
        }
    }
  }
}

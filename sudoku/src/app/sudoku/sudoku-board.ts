import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import type { Cell, CellValue } from './sudoku.model';
import { GameStore } from './game.store';

const ARROW_DELTAS: Readonly<Record<string, readonly [number, number]>> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

const ERASE_KEYS: ReadonlySet<string> = new Set(['0', 'Backspace', 'Delete']);

const clamp = (n: number): number => Math.min(8, Math.max(0, n));

@Component({
  selector: 'app-sudoku-board',
  templateUrl: './sudoku-board.html',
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
    if (this.handleNavigation(event)) return;
    this.handleInput(event);
  }

  private handleNavigation(event: KeyboardEvent): boolean {
    const delta = ARROW_DELTAS[event.key];
    if (!delta) return false;
    event.preventDefault();
    const sel = this.store.selected();
    if (sel === null) {
      this.store.select(0, 0);
      return true;
    }
    this.store.select(clamp(sel[0] + delta[0]), clamp(sel[1] + delta[1]));
    return true;
  }

  private handleInput(event: KeyboardEvent): void {
    if (this.store.selected() === null) return;
    if (ERASE_KEYS.has(event.key)) {
      event.preventDefault();
      this.store.erase();
      return;
    }
    if (/^[1-9]$/.test(event.key)) {
      event.preventDefault();
      this.store.setValue(Number(event.key) as CellValue);
    }
  }
}

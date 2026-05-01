import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import type { CellValue } from './sudoku.model';
import { GameStore } from './game.store';

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const satisfies ReadonlyArray<CellValue>;

@Component({
  selector: 'app-number-pad',
  template: `
    @for (digit of digits; track digit) {
      <button
        type="button"
        class="key"
        [class.active]="digit === activeDigit()"
        [disabled]="!canEdit()"
        [attr.aria-label]="'Enter ' + digit"
        (click)="store.setValue(digit)"
      >
        {{ digit }}
      </button>
    }
    <button
      type="button"
      class="key key--erase"
      [disabled]="!canEdit()"
      aria-label="Erase selected cell"
      (click)="store.erase()"
    >
      ⌫
    </button>
  `,
  styleUrl: './number-pad.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'group', 'aria-label': 'Number pad' },
})
export class NumberPad {
  protected readonly store = inject(GameStore);
  protected readonly digits = DIGITS;

  protected readonly canEdit = computed(() => {
    const sel = this.store.selected();
    return sel !== null && this.store.isEditable(sel[0], sel[1]);
  });

  protected readonly activeDigit = computed<number | null>(() => {
    const sel = this.store.selected();
    if (!sel) return null;
    return this.store.board()[sel[0]][sel[1]].value || null;
  });
}

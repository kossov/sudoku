import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import type { Difficulty } from './sudoku.model';
import { GameStore } from './game.store';

@Component({
  selector: 'app-toolbar',
  imports: [ReactiveFormsModule],
  templateUrl: './toolbar.html',
  styleUrl: './toolbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'toolbar', 'aria-label': 'Game controls' },
})
export class Toolbar {
  protected readonly store = inject(GameStore);

  protected readonly difficulty = new FormControl<Difficulty>(this.store.difficulty(), {
    nonNullable: true,
  });

  protected onNewGame(): void {
    this.store.newGame(this.difficulty.value);
  }
}

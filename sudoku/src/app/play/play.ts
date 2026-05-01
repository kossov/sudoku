import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { GameStore } from '../sudoku/game.store';
import { SudokuBoard } from '../sudoku/sudoku-board';
import { NumberPad } from '../sudoku/number-pad';
import { Toolbar } from '../sudoku/toolbar';

@Component({
  selector: 'app-play',
  imports: [Toolbar, SudokuBoard, NumberPad],
  template: `
    <h1 class="title">Sudoku</h1>
    <app-toolbar />
    <app-sudoku-board />
    <app-number-pad />
    <p class="status" role="status" aria-live="polite">{{ statusMessage() }}</p>
  `,
  styleUrl: './play.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlayPage {
  private readonly store = inject(GameStore);

  protected readonly statusMessage = computed(() => {
    switch (this.store.status()) {
      case 'loading':
        return 'Loading puzzle…';
      case 'solved':
        return '🎉 Solved!';
      case 'broken':
        return 'Not yet — keep going.';
      case 'error':
        return 'Something went wrong. Try again.';
      default:
        return '';
    }
  });
}

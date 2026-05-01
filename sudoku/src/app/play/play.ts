import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { GameStore, type GameStatus } from '../sudoku/game.store';
import { SudokuBoard } from '../sudoku/sudoku-board';
import { NumberPad } from '../sudoku/number-pad';
import { Toolbar } from '../sudoku/toolbar';
import { ThemeToggle } from '../theme/theme-toggle';

const STATUS_MESSAGES: Readonly<Record<GameStatus, string>> = {
  idle: '',
  loading: 'Loading puzzle…',
  playing: '',
  solved: '🎉 Solved!',
  broken: 'Not yet — keep going.',
  error: 'Something went wrong. Try again.',
};

@Component({
  selector: 'app-play',
  imports: [Toolbar, SudokuBoard, NumberPad, ThemeToggle],
  templateUrl: './play.html',
  styleUrl: './play.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlayPage {
  private readonly store = inject(GameStore);

  protected readonly statusMessage = computed(() => STATUS_MESSAGES[this.store.status()]);
}

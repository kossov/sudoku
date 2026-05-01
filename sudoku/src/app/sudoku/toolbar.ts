import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import type { Difficulty } from './sudoku.model';
import { GameStore } from './game.store';
import { ThemeService } from '../theme/theme.service';

@Component({
  selector: 'app-toolbar',
  imports: [ReactiveFormsModule],
  template: `
    <label class="field">
      <span class="field__label">Difficulty</span>
      <select [formControl]="difficulty" class="select">
        <option value="easy">Easy</option>
        <option value="medium">Medium</option>
        <option value="hard">Hard</option>
        <option value="random">Random</option>
      </select>
    </label>

    <button
      type="button"
      class="btn btn--primary"
      [disabled]="store.loading()"
      (click)="onNewGame()"
    >
      New game
    </button>
    <button
      type="button"
      class="btn"
      [disabled]="store.loading()"
      (click)="store.validate()"
    >
      Validate
    </button>
    <button
      type="button"
      class="btn"
      [disabled]="store.loading()"
      (click)="store.solve()"
    >
      Solve
    </button>

    <button
      type="button"
      class="btn btn--icon"
      [attr.aria-label]="'Switch to ' + (theme.resolved() === 'dark' ? 'light' : 'dark') + ' theme'"
      [attr.aria-pressed]="theme.resolved() === 'dark'"
      (click)="theme.toggle()"
    >
      {{ theme.resolved() === 'dark' ? '☀' : '☾' }}
    </button>
  `,
  styleUrl: './toolbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'toolbar', 'aria-label': 'Game controls' },
})
export class Toolbar {
  protected readonly store = inject(GameStore);
  protected readonly theme = inject(ThemeService);

  protected readonly difficulty = new FormControl<Difficulty>(this.store.difficulty(), {
    nonNullable: true,
  });

  protected onNewGame(): void {
    this.store.newGame(this.difficulty.value);
  }
}

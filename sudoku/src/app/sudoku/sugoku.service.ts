import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import type { Observable} from 'rxjs';
import { defer, finalize, map } from 'rxjs';
import type { Board, Difficulty } from './sudoku.model';
import { parseBoard } from './sudoku.logic';

type ApiBoard = number[][];

interface BoardResponse {
  readonly board: ApiBoard;
}

interface SolveResponse {
  readonly difficulty: Exclude<Difficulty, 'random'>;
  readonly solution: ApiBoard;
  readonly status: 'solved' | 'broken' | 'unsolvable';
}

interface ValidateResponse {
  readonly status: 'solved' | 'broken' | 'unsolvable';
}

const FORM_HEADERS = { 'Content-Type': 'application/x-www-form-urlencoded' } as const;

@Injectable({ providedIn: 'root' })
export class SugokuApiService {
  private readonly http = inject(HttpClient);
  private readonly base = 'https://sugoku.onrender.com';
  private readonly inFlight = signal(0);

  readonly loading = computed(() => this.inFlight() > 0);

  board(difficulty: Difficulty): Observable<Board> {
    return this.withLoading(() =>
      this.http
        .get<BoardResponse>(`${this.base}/board`, { params: { difficulty } })
        .pipe(map((r) => parseBoard(r.board))),
    );
  }

  solve(board: Board): Observable<Board> {
    return this.withLoading(() =>
      this.http
        .post<SolveResponse>(`${this.base}/solve`, this.encode(board), { headers: FORM_HEADERS })
        .pipe(map((r) => parseBoard(r.solution))),
    );
  }

  validate(board: Board): Observable<ValidateResponse['status']> {
    return this.withLoading(() =>
      this.http
        .post<ValidateResponse>(`${this.base}/validate`, this.encode(board), {
          headers: FORM_HEADERS,
        })
        .pipe(map((r) => r.status)),
    );
  }

  private encode(board: Board): string {
    const raw: ApiBoard = board.map((row) => row.map((cell) => cell.value));
    return new HttpParams().set('board', JSON.stringify(raw)).toString();
  }

  private withLoading<T>(make: () => Observable<T>): Observable<T> {
    return defer(() => {
      this.inFlight.update((n) => n + 1);
      return make().pipe(finalize(() => this.inFlight.update((n) => n - 1)));
    });
  }
}

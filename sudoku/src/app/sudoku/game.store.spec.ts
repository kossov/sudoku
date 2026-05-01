import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import type { Observable} from 'rxjs';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GameStore } from './game.store';
import { SugokuApiService } from './sugoku.service';
import type { Board, CellValue } from './sudoku.model';
import { parseBoard } from './sudoku.logic';

const PUZZLE: number[][] = [
  [5, 3, 0, 0, 7, 0, 0, 0, 0],
  [6, 0, 0, 1, 9, 5, 0, 0, 0],
  [0, 9, 8, 0, 0, 0, 0, 6, 0],
  [8, 0, 0, 0, 6, 0, 0, 0, 3],
  [4, 0, 0, 8, 0, 3, 0, 0, 1],
  [7, 0, 0, 0, 2, 0, 0, 0, 6],
  [0, 6, 0, 0, 0, 0, 2, 8, 0],
  [0, 0, 0, 4, 1, 9, 0, 0, 5],
  [0, 0, 0, 0, 8, 0, 0, 7, 9],
];

const SOLUTION: number[][] = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9],
];

class MockSugokuApi {
  readonly loading = signal(false);
  readonly board = vi.fn((): Observable<Board> => of(parseBoard(PUZZLE)));
  readonly solve = vi.fn((): Observable<Board> => of(parseBoard(SOLUTION)));
  readonly validate = vi.fn((): Observable<'solved' | 'broken' | 'unsolvable'> => of('solved'));
}

describe('GameStore', () => {
  let store: GameStore;
  let api: MockSugokuApi;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: SugokuApiService, useClass: MockSugokuApi }],
    });
    api = TestBed.inject(SugokuApiService) as unknown as MockSugokuApi;
    store = TestBed.inject(GameStore);
  });

  it('fetches a board on init and lands in playing', () => {
    expect(api.board).toHaveBeenCalledTimes(1);
    expect(store.status()).toBe('playing');
    expect(store.board()[0][0].given).toBe(true);
  });

  it('select stores the coord', () => {
    store.select(2, 3);
    expect(store.selected()).toEqual([2, 3]);
  });

  it('setValue updates an editable cell', () => {
    store.select(0, 2);
    store.setValue(4 as CellValue);
    expect(store.board()[0][2].value).toBe(4);
  });

  it('setValue refuses to overwrite a given cell', () => {
    store.select(0, 0);
    store.setValue(9 as CellValue);
    expect(store.board()[0][0].value).toBe(5);
  });

  it('erase clears the selected editable cell', () => {
    store.select(0, 2);
    store.setValue(4 as CellValue);
    store.erase();
    expect(store.board()[0][2].value).toBe(0);
  });

  it('solve replaces the board and preserves given flags', () => {
    store.solve();
    expect(api.solve).toHaveBeenCalled();
    expect(store.status()).toBe('solved');
    expect(store.board()[0][0]).toEqual({ value: 5, given: true });
    expect(store.board()[0][2]).toEqual({ value: 4, given: false });
  });

  it('validate maps solved status', () => {
    store.validate();
    expect(api.validate).toHaveBeenCalled();
    expect(store.status()).toBe('solved');
  });
});

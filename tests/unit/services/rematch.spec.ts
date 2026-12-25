// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import {
  REMATCH_LOG_KEY,
  REMATCH_SET_KEY,
  SET_SIZE,
  beaten,
  dueDay,
  logRematch,
  pickSet,
  practiceDays,
  practiceWeek,
  readRematchLog,
  readSetProgress,
  rematchPool as readPool,
  rematchStates,
  writeSetProgress,
  type RematchResult,
} from '../../../src/services/rematch';
import { startOfDay } from '../../../src/services/today';
import { BACKED_UP_KEYS } from '../../../src/services/localData';

const rematchPool = readPool();
const DAY = 24 * 60 * 60 * 1000;
const NOON = new Date(2026, 11, 23, 12).getTime(); // a Wednesday
const played = (id: string, won: boolean, at: number): RematchResult => ({ id, won, at, san: 'x', ms: 5000 });

describe('Rematch: the pool', () => {
  it('holds every kind of mistake, each position once', () => {
    expect(rematchPool.length).toBeGreaterThan(80);
    expect(new Set(rematchPool.map((p) => p.id)).size).toBe(rematchPool.length);
    expect(new Set(rematchPool.map((p) => p.kind))).toEqual(new Set(['hang', 'threat', 'free', 'mate', 'win']));
  });

  it('every position follows from the opponent\'s last move, and hoot65 is to move', () => {
    for (const p of rematchPool) {
      const board = new Chess(p.fenBefore);
      expect(board.turn(), p.id).not.toBe(p.color);
      expect(board.move(p.lastSan).san, p.id).toBe(p.lastSan);
      expect(board.fen(), p.id).toBe(p.fen);
      expect(board.turn(), p.id).toBe(p.color);
    }
  });

  it('every answer is legal, the move of the game is legal and is never an answer', () => {
    for (const p of rematchPool) {
      const legal = new Chess(p.fen).moves();
      expect(p.answers.length, p.id).toBeGreaterThan(0);
      for (const san of p.answers) expect(legal, p.id).toContain(san);
      expect(legal, p.id).toContain(p.playedSan);
      expect(p.answers, p.id).not.toContain(p.playedSan);
    }
  });

  it('the punishing reply is legal after the move of the game', () => {
    const shown = rematchPool.filter((p) => p.refutation);
    expect(shown.length).toBeGreaterThan(0);
    for (const p of shown) {
      const board = new Chess(p.fen);
      board.move(p.playedSan);
      expect(board.moves(), p.id).toContain(p.refutation);
    }
  });

  it('has something to say after a right move, after the move of the game and as a hint', () => {
    for (const p of rematchPool) {
      expect(p.right.length, p.id).toBeGreaterThan(10);
      expect(p.wrong(p.playedSan), p.id).toMatch(/what you played/);
      expect(p.question.length, p.id).toBeGreaterThan(10);
      // The hint is a question, not the answer
      expect(p.question.split(/[\s,.;:?!]+/), p.id).not.toContain(p.answers[0]);
    }
  });
});

describe('Rematch: the next set', () => {
  it('a first set is eight different positions, no two neighbours of a kind, opening on a piece to win', () => {
    const set = pickSet(rematchPool, [], NOON);
    expect(set).toHaveLength(SET_SIZE);
    expect(new Set(set.map((p) => p.id)).size).toBe(SET_SIZE);
    expect(set[0].kind).toBe('free');
    for (let k = 1; k < set.length; k++) expect(set[k].kind).not.toBe(set[k - 1].kind);
    expect(pickSet(rematchPool, [], NOON).map((p) => p.id)).toEqual(set.map((p) => p.id));
  });

  it('a second set on the same day repeats nothing', () => {
    const first = pickSet(rematchPool, [], NOON);
    const log = first.map((p, k) => played(p.id, k % 2 === 0, NOON));
    const second = pickSet(rematchPool, log, NOON + 60_000);
    expect(second.filter((p) => first.includes(p))).toEqual([]);
  });

  it('a lost position is back the next day, a won one after three days, then ten', () => {
    const [p] = rematchPool;
    const state = (...log: RematchResult[]) => rematchStates(log).get(p.id)!;
    expect(dueDay(state(played(p.id, false, NOON)))).toBe(startOfDay(NOON + DAY));
    expect(dueDay(state(played(p.id, true, NOON)))).toBe(startOfDay(NOON + 3 * DAY));
    expect(dueDay(state(played(p.id, true, NOON - 3 * DAY), played(p.id, true, NOON)))).toBe(startOfDay(NOON + 10 * DAY));
    // A loss starts the count again
    expect(dueDay(state(played(p.id, true, NOON - 3 * DAY), played(p.id, false, NOON - DAY), played(p.id, true, NOON)))).toBe(startOfDay(NOON + 3 * DAY));
  });

  it('due positions take the set before new ones, but three new ones always get in', () => {
    const missed = rematchPool.slice(0, 12).map((p) => played(p.id, false, NOON - DAY));
    const set = pickSet(rematchPool, missed, NOON);
    const met = new Set(missed.map((r) => r.id));
    expect(set.filter((p) => met.has(p.id))).toHaveLength(5);
    expect(set.filter((p) => !met.has(p.id))).toHaveLength(3);
  });

  it('with nothing due and nothing new, the positions met longest ago come round', () => {
    const pool = rematchPool.slice(0, 10);
    const log = pool.map((p, k) => played(p.id, true, NOON - k * 60_000));
    const set = pickSet(pool, log, NOON);
    expect(set).toHaveLength(SET_SIZE);
    expect(set.map((p) => p.id)).not.toContain(pool[0].id);
  });
});

describe('Rematch: the record', () => {
  beforeEach(() => localStorage.clear());

  it('keeps each result, counts the positions won last time, and goes into the backup', () => {
    const [a, b] = rematchPool;
    logRematch(played(a.id, true, NOON));
    logRematch(played(b.id, true, NOON));
    logRematch(played(b.id, false, NOON + 1));
    expect(readRematchLog()).toHaveLength(3);
    expect(beaten(rematchPool, readRematchLog())).toBe(1);
    expect(BACKED_UP_KEYS).toContain(REMATCH_LOG_KEY);
  });

  it('a damaged log reads as empty', () => {
    localStorage.setItem(REMATCH_LOG_KEY, '{"not":"a list"');
    expect(readRematchLog()).toEqual([]);
    localStorage.setItem(REMATCH_LOG_KEY, '[null, {"id": 3}]');
    expect(readRematchLog()).toEqual([]);
  });

  it('an unfinished set comes back the same day, not the next, and not once finished', () => {
    const set = pickSet(rematchPool, [], NOON);
    writeSetProgress(set, [{ won: true, san: 'x' }], NOON);
    expect(readSetProgress(rematchPool, NOON + 60_000)?.set.map((p) => p.id)).toEqual(set.map((p) => p.id));
    expect(readSetProgress(rematchPool, NOON + 60_000)?.results).toHaveLength(1);
    expect(readSetProgress(rematchPool, NOON + DAY)).toBeNull();
    writeSetProgress(set, set.map(() => ({ won: true, san: 'x' })), NOON);
    expect(readSetProgress(rematchPool, NOON)).toBeNull();
    localStorage.setItem(REMATCH_SET_KEY, '{"day":');
    expect(readSetProgress(rematchPool, NOON)).toBeNull();
  });

  it('the week runs from Monday and marks the days with practice', () => {
    logRematch(played(rematchPool[0].id, true, NOON - DAY));
    const week = practiceWeek(practiceDays(), NOON);
    expect(week).toHaveLength(7);
    expect(new Date(week[0].day).getDay()).toBe(1);
    expect(week.map((d) => d.done)).toEqual([false, true, false, false, false, false, false]);
    expect(week.findIndex((d) => d.today)).toBe(2);
    expect(week.filter((d) => d.future)).toHaveLength(4);
  });
});

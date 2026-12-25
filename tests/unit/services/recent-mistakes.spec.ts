// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Chess } from 'chess.js';
import { gamesRepo } from '../../../src/db/gamesRepo';
import { db } from '../../../src/db/database';
import { BACKED_UP_KEYS } from '../../../src/services/localData';
import { archivePool, pickSet, rematchPool } from '../../../src/services/rematch';
import {
  FOUND_KEY,
  gamesToSearch,
  getNewGames,
  missesNewGames,
  readFound,
  recentMistakes,
  searchNewGames,
  searchState,
  shippedMistakes,
} from '../../../src/services/recentMistakes';
import type { ScoreMoves } from '../../../src/engine/stockfish';
import type { StoredGame } from '../../../src/types/db';

const MOVES = 'e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#'.split(' ');
const HOUR = 3_600_000;
const newGame = (n: number, over: Partial<StoredGame> = {}): StoredGame => ({
  id: `chesscom:new-${n}`,
  dedupKey: `chesscom:new-${n}`,
  source: 'chesscom',
  url: `https://www.chess.com/game/live/90000000000${n}`,
  pgn: '',
  white: { name: 'rival', rating: 1100 },
  black: { name: 'hoot65', rating: 1130 },
  result: '1-0',
  timestamp: shippedMistakes.through + n * HOUR,
  timeClass: 'rapid',
  movesSan: MOVES,
  userColor: 'black',
  userResult: 'loss',
  ...over,
});

/** An engine that knows one thing: 3...Nf6 is mated. */
const scoreMoves: ScoreMoves = async (fen, top = Infinity) =>
  new Chess(fen)
    .moves()
    .map((san) => {
      const next = new Chess(fen);
      next.move(san);
      const mate = next.moves().find((m) => m.endsWith('#'));
      return { san, score: next.isCheckmate() ? 99_999 : mate ? -99_999 : 0, line: mate ? [san, mate] : [san] };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, top);
const engine = () => ({ scoreMoves, quit: vi.fn() });

describe('The mistakes the app ships from the latest games', () => {
  it('reach past the archive, and every one of them plays', () => {
    const newest = archivePool.map((p) => p.date).sort().at(-1)!;
    expect(shippedMistakes.positions.length).toBeGreaterThan(20);
    expect(shippedMistakes.positions[0].date > newest).toBe(true);
    expect(new Set(shippedMistakes.positions.map((p) => p.id)).size).toBe(shippedMistakes.positions.length);
    const dates = shippedMistakes.positions.map((p) => p.date);
    expect([...dates].sort().reverse()).toEqual(dates);
    expect(Date.parse(dates[0])).toBeLessThanOrEqual(shippedMistakes.through);

    // None is dropped for disagreeing with the board, except a move the archive already has
    const place = (id: string) => /\d+-\d+$/.exec(id)![0];
    const known = new Set(archivePool.map((p) => place(p.id)));
    const expected = new Set(shippedMistakes.positions.map((p) => place(p.id)).filter((x) => !known.has(x)));
    const pool = rematchPool().filter((p) => p.id.startsWith('recent:'));
    expect(new Set(pool.map((p) => place(p.id)))).toEqual(expected);
  });

  it('the answers of each kind do what its question asks', () => {
    for (const p of rematchPool().filter((x) => x.id.startsWith('recent:'))) {
      const m = shippedMistakes.positions.find((x) => `recent:${x.id}` === p.id)!;
      const played = new Chess(p.fen);
      played.move(p.playedSan);
      if (p.kind === 'mate') {
        expect(played.moves().some((s) => s.endsWith('#')), p.id).toBe(true);
        for (const san of p.answers) {
          const after = new Chess(p.fen);
          after.move(san);
          expect(after.moves().some((s) => s.endsWith('#')), `${p.id} ${san}`).toBe(false);
        }
      } else if (p.kind === 'free') {
        expect(new Chess(p.fen).move(p.answers[0]), p.id).toMatchObject({ to: m.target, captured: expect.any(String) });
      } else if (p.kind !== 'win') {
        expect(played.move(p.refutation!), p.id).toMatchObject({ to: m.target, captured: expect.any(String) });
      } else if (m.mateIn === 1) {
        for (const san of p.answers) expect(san, p.id).toMatch(/#$/);
      } else {
        expect(m.line![0], p.id).toBe(p.answers[0]);
        expect(new Chess(p.fen).inCheck(), p.id).toBe(false);
        expect(p.question.includes('quiet'), p.id).toBe(!/[x+#]/.test(p.answers[0]));
      }
    }
  });

  it('come before the archive: a first set is the newest of each kind', () => {
    const pool = rematchPool();
    const set = pickSet(pool, [], shippedMistakes.through);
    for (const kind of ['free', 'hang', 'threat', 'win', 'mate']) {
      const newest = pool.filter((p) => p.kind === kind).map((p) => p.date).sort().at(-1);
      expect(set.find((p) => p.kind === kind)?.date, kind).toBe(newest);
    }
    expect(set.every((p) => p.id.startsWith('recent:'))).toBe(true);
  });
});

describe('Searching new games', () => {
  beforeEach(async () => {
    localStorage.clear();
    await db.games.clear();
  });
  afterEach(() => vi.unstubAllGlobals());

  it('takes hoot65\'s Chess.com games since the last one searched, oldest first, and no daily or variant games', () => {
    const games = [
      newGame(3),
      newGame(1),
      newGame(2, { timeClass: 'daily' }),
      newGame(4, { pgn: '[Variant "Chess960"]\n[FEN "x"]\n\n1. e4' }),
      newGame(5, { source: 'pgn_upload' as StoredGame['source'] }),
      newGame(6, { userColor: undefined }),
      newGame(-1),
    ];
    expect(gamesToSearch(games).map((g) => g.id)).toEqual(['chesscom:new-1', 'chesscom:new-3']);
  });

  it('keeps what it finds, with the game it is from, and does not search a game twice', async () => {
    await gamesRepo.batchAddGames([newGame(1), newGame(2)]);
    const before = rematchPool().length;
    const started = engine();
    await searchNewGames(async () => started);
    expect(searchState()).toEqual({ step: 'done', games: 2, found: 2 });
    expect(started.quit).toHaveBeenCalledTimes(1);
    expect(readFound().through).toBe(newGame(2).timestamp);
    expect(recentMistakes()[0]).toMatchObject({ kind: 'mate', opponent: 'rival', color: 'black', played: 'Nf6' });

    const pool = rematchPool();
    expect(pool).toHaveLength(before + 2);
    expect(pool[0]).toMatchObject({ kind: 'mate', id: 'recent:mate-900000000001-5', color: 'b', playedSan: 'Nf6', refutation: 'Qxf7#', opponent: 'rival' });
    expect(pool[0].lesson).toBeUndefined();
    expect(pool[0].wrong('Nf6')).toContain('what you played');

    await searchNewGames(async () => {
      throw new Error('no engine is needed when there is nothing to search');
    });
    expect(searchState()).toEqual({ step: 'done', games: 0, found: 0 });
    expect(BACKED_UP_KEYS).toContain(FOUND_KEY);
  });

  it('an engine that fails keeps the games already searched and leaves the rest for the next time', async () => {
    await gamesRepo.batchAddGames([newGame(1), newGame(2)]);
    let calls = 0;
    const quit = vi.fn();
    const failing: ScoreMoves = async (fen, top) => {
      if (++calls > 12) throw new Error('Stockfish did not answer');
      return scoreMoves(fen, top);
    };
    await searchNewGames(async () => ({ scoreMoves: failing, quit }));
    expect(searchState()).toEqual({ step: 'failed', message: 'Stockfish did not answer' });
    expect(quit).toHaveBeenCalledTimes(1);
    expect(readFound().through).toBe(newGame(1).timestamp);
    expect(readFound().positions).toHaveLength(1);
    expect(gamesToSearch([newGame(1), newGame(2)]).map((g) => g.id)).toEqual(['chesscom:new-2']);
  });

  it('never searches past a month that Chess.com did not send', async () => {
    const month = new Date(shippedMistakes.through).toISOString().slice(0, 7).replace('-', '/');
    expect(missesNewGames(['2019/01'])).toBe(false);
    expect(missesNewGames([month])).toBe(true);
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        url.endsWith('/archives') ? new Response(JSON.stringify({ archives: [`https://api.chess.com/pub/player/hoot65/games/${month}`] })) : new Response('', { status: 429 })
      )
    );
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await getNewGames(async () => engine());
    expect(searchState().step).toBe('failed');
    expect(localStorage.getItem(FOUND_KEY)).toBeNull();
  });

  it('reads from the newest game this browser has, so the games list gets no gap', async () => {
    await gamesRepo.batchAddGames([newGame(-24 * 70)]);
    const months = [70, 0].map((days) => new Date(shippedMistakes.through - days * 24 * HOUR).toISOString().slice(0, 7).replace('-', '/'));
    const asked: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        asked.push(url);
        return new Response(JSON.stringify(url.endsWith('/archives') ? { archives: ['2019/01', ...months].map((m) => `https://api.chess.com/pub/player/hoot65/games/${m}`) } : { games: [] }));
      })
    );
    await getNewGames(async () => engine());
    expect(searchState()).toEqual({ step: 'done', games: 0, found: 0 });
    expect(asked.slice(1).map((u) => u.slice(-7)).sort()).toEqual([...months].sort());
  });

  it('a damaged record reads as nothing found', () => {
    localStorage.setItem(FOUND_KEY, '{"through":');
    expect(readFound()).toEqual({ through: shippedMistakes.through, positions: [] });
    localStorage.setItem(FOUND_KEY, '{"through":5,"positions":[null,{"id":3}]}');
    expect(readFound()).toEqual({ through: shippedMistakes.through, positions: [] });
  });
});

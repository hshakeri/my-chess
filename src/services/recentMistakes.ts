import recentFile from '../data/recent_mistakes.json';
import { gamesRepo } from '../db/gamesRepo';
import { mineGame, type Mined } from '../analytics/mineGame';
import { startStockfish, type ScoreMoves } from '../engine/stockfish';
import { syncPlayerGames } from './chesscom';
import type { StoredGame } from '../types/db';

/**
 * Rematch positions from hoot65's latest games. The app ships with those found up to a date
 * (`src/data/recent_mistakes.json`, made by `scripts/recent-mistakes.ts` with the same code and checked
 * deeper); after that, "Get my new games" on the Rematch page and Sync on the Games page read the games
 * since, and Stockfish looks through them here, one game at a time. What it finds is kept in this browser
 * and goes into the backup.
 */

export interface RecentMistake extends Mined {
  /** `<kind>-<game id>-<ply>`, like a `GameDrill`. */
  id: string;
  url?: string;
  date: string;
  opponent: string;
  color: 'white' | 'black';
}

interface RecentFile {
  /** End of the last game looked through (milliseconds). */
  through: number;
  positions: RecentMistake[];
}

export const shippedMistakes = recentFile as RecentFile;

export const FOUND_KEY = 'my_chess_found_mistakes_v1';

/** What this browser has found since the shipped positions, and the last game it looked through. */
export function readFound(): RecentFile {
  try {
    const saved = JSON.parse(window.localStorage.getItem(FOUND_KEY) ?? 'null') as Partial<RecentFile> | null;
    const positions = Array.isArray(saved?.positions) ? saved.positions.filter((p) => p && typeof p.id === 'string') : [];
    const through = typeof saved?.through === 'number' ? saved.through : 0;
    return { through: Math.max(through, shippedMistakes.through), positions };
  } catch {
    return { through: shippedMistakes.through, positions: [] };
  }
}

/** Shipped and found, each once, newest game first. */
export function recentMistakes(): RecentMistake[] {
  const all = new Map<string, RecentMistake>();
  for (const p of [...shippedMistakes.positions, ...readFound().positions]) if (!all.has(p.id)) all.set(p.id, p);
  return [...all.values()].sort((a, b) => b.date.localeCompare(a.date));
}

const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** hoot65's Chess.com games not looked through yet, oldest first. Daily games have their own pace and are left out. */
export function gamesToSearch(games: StoredGame[], through = readFound().through): StoredGame[] {
  return games
    .filter((g) => g.source === 'chesscom' && g.userColor && g.timestamp > through && g.timeClass !== 'daily' && !/^\[(FEN|Variant) /m.test(g.pgn ?? ''))
    .sort((a, b) => a.timestamp - b.timestamp);
}

/** Whether a month that failed to sync could hold games not searched yet: searching past them would skip them for good. */
export const missesNewGames = (failedArchives: string[], through = readFound().through): boolean =>
  failedArchives.some((month) => month.replace('/', '-') >= isoDay(through).slice(0, 7));

/** A game's positions, named and dated. */
export function mistakesOf(game: StoredGame, mined: Mined[]): RecentMistake[] {
  const gameId = game.url?.split('/').filter(Boolean).pop() ?? game.id;
  const opponent = (game.userColor === 'white' ? game.black : game.white).name;
  return mined.map((m) => ({ ...m, id: `${m.kind}-${gameId}-${m.ply}`, url: game.url, date: isoDay(game.timestamp), opponent, color: game.userColor! }));
}

// ---- The search, one at a time for the whole app, so it goes on when the page changes --------------

export type SearchState =
  | { step: 'idle' }
  | { step: 'syncing' }
  | { step: 'searching'; game: number; games: number }
  | { step: 'done'; games: number; found: number }
  | { step: 'failed'; message: string };

let state: SearchState = { step: 'idle' };
const listeners = new Set<() => void>();
const set = (next: SearchState) => {
  state = next;
  listeners.forEach((l) => l());
};
export const searchState = (): SearchState => state;
export function onSearch(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
/** The result has been seen: back to the start, unless a search is under way. */
export const clearSearch = () => {
  if (!busy()) set({ step: 'idle' });
};
const busy = () => state.step === 'syncing' || state.step === 'searching';

type Engine = { scoreMoves: ScoreMoves; quit: () => void };

/** Look through the games not yet searched, keeping what each one gives before the next, so a closed page loses one game at most. */
async function search(startEngine: () => Promise<Engine>): Promise<void> {
  const queue = gamesToSearch(await gamesRepo.getAllGames());
  if (!queue.length) {
    set({ step: 'done', games: 0, found: 0 });
    return;
  }
  set({ step: 'searching', game: 1, games: queue.length });
  const engine = await startEngine();
  let found = 0;
  try {
    for (const [k, game] of queue.entries()) {
      set({ step: 'searching', game: k + 1, games: queue.length });
      const fresh = mistakesOf(game, await mineGame(game.movesSan, game.userColor!, engine.scoreMoves));
      const saved = readFound();
      const known = new Set(saved.positions.map((p) => p.id));
      window.localStorage.setItem(
        FOUND_KEY,
        JSON.stringify({ through: game.timestamp, positions: [...saved.positions, ...fresh.filter((p) => !known.has(p.id))] } satisfies RecentFile)
      );
      found += fresh.length;
    }
  } finally {
    engine.quit();
  }
  set({ step: 'done', games: queue.length, found });
}

const failed = (err: unknown) => set({ step: 'failed', message: err instanceof Error ? err.message : String(err) });

/** Look through the games already in this browser's archive (after a sync on the Games page). */
export async function searchNewGames(startEngine: () => Promise<Engine> = startStockfish): Promise<void> {
  if (busy()) return;
  set({ step: 'searching', game: 0, games: 0 });
  await search(startEngine).catch(failed);
}

/** Read the new games from Chess.com, then look through the ones not searched yet. */
export async function getNewGames(startEngine: () => Promise<Engine> = startStockfish): Promise<void> {
  if (busy()) return;
  set({ step: 'syncing' });
  try {
    // From the newest game this browser has, when that is older, so the Games page gets no gap
    const newest = (await gamesRepo.getAllGames()).reduce((t, g) => (g.source === 'chesscom' ? Math.max(t, g.timestamp) : t), 0);
    const since = Math.min(newest || Infinity, readFound().through);
    const { failedArchives } = await syncPlayerGames({ username: 'hoot65', sinceDate: isoDay(since).slice(0, 7) });
    if (missesNewGames(failedArchives)) throw new Error('Chess.com did not send every month. Try again in a minute.');
    await search(startEngine);
  } catch (err) {
    failed(err);
  }
}

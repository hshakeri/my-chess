import { Chess } from 'chess.js';
import { readFileSync } from 'node:fs';

/**
 * The first twelve moves of hoot65's games of the last year (25 December 2025 to 25 December 2026),
 * as [day, colour, score, moves]: what the counts in the opening lessons are checked against. Lines are
 * looked up by position, so a game that got there by another move order counts too.
 */
type Row = [day: string, color: 'w' | 'b', score: number, moves: string];
const rows: Row[] = JSON.parse(readFileSync('tests/fixtures/year-openings.json', 'utf8'));

const key = (fen: string) => fen.split(' ').slice(0, 4).join(' ');
const games = rows.map(([day, color, score, moves]) => {
  const board = new Chess();
  const san = moves.split(' ');
  const at = new Map([[key(board.fen()), 0]]);
  san.forEach((m, i) => {
    board.move(m);
    at.set(key(board.fen()), i + 1);
  });
  return { day, color, score, san, at };
});

export const yearGames = games.length;

/** The games that reached the position after `line`, each with the move played there. */
export function gamesAt(color: 'w' | 'b', line: string) {
  const board = new Chess();
  for (const m of line.split(' ')) board.move(m);
  const k = key(board.fen());
  return games.filter((g) => g.color === color && g.at.has(k)).map((g) => ({ ...g, next: g.san[g.at.get(k)!] as string | undefined }));
}

/** How often each move was played after `line`. */
export function movesAfter(color: 'w' | 'b', line: string): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const g of gamesAt(color, line)) if (g.next) counts[g.next] = (counts[g.next] ?? 0) + 1;
  return counts;
}

export const points = (list: Array<{ score: number }>) => list.reduce((n, g) => n + g.score, 0);

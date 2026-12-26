import { Chess } from 'chess.js';
import type { Mark } from '../analytics/moveMark';

/** The game on the trainer's board: its moves, and how far into them the board stands. */
export interface BoardMove {
  san: string;
  from: string;
  to: string;
  captured: boolean;
  fenAfter: string;
  /** Played by the student. */
  mine: boolean;
  mark?: Mark;
  /** Not a move of the opening: from here the engine answers. */
  off?: boolean;
}

export interface BoardGame {
  fen: string;
  moves: BoardMove[];
  at: number;
}

export const newGame = (fen: string): BoardGame => ({ fen, moves: [], at: 0 });
export const fenAt = (g: BoardGame, at = g.at): string => (at > 0 ? g.moves[at - 1].fenAfter : g.fen);
export const lastMove = (g: BoardGame): BoardMove | undefined => g.moves[g.at - 1];
export const turnAt = (g: BoardGame, at = g.at): 'w' | 'b' => fenAt(g, at).split(' ')[1] as 'w' | 'b';

/** The game after a move from where the board stands; what came after is dropped, unless the move is the one played there. */
export function play(g: BoardGame, move: string | { from: string; to: string; promotion?: string }, me: 'w' | 'b'): BoardGame | null {
  let made;
  try {
    made = new Chess(fenAt(g)).move(move);
  } catch {
    return null;
  }
  const next = g.moves[g.at];
  if (next?.san === made.san) return { ...g, at: g.at + 1 };
  const entry: BoardMove = { san: made.san, from: made.from, to: made.to, captured: !!made.captured, fenAfter: made.after, mine: made.color === me };
  return { ...g, moves: [...g.moves.slice(0, g.at), entry], at: g.at + 1 };
}

/** The place before it where the student was last to move, or null at the first such place. */
export function placeBefore(g: BoardGame, me: 'w' | 'b'): number | null {
  for (let at = g.at - 1; at >= 0; at--) if (turnAt(g, at) === me) return at;
  return null;
}

/** The game with more said about one of its moves. */
export const noted = (g: BoardGame, index: number, note: Pick<BoardMove, 'mark' | 'off'>): BoardGame => ({
  ...g,
  moves: g.moves.map((m, k) => (k === index ? { ...m, ...note } : m)),
});

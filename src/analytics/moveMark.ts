import { Chess, type Move, type Square } from 'chess.js';
import type { ScoredMove } from '../engine/stockfish';

/**
 * The mark a move gets on the board, in the signs of Chess.com: !! ! ★ ✓ ?! ? ✕ ??.
 *
 * A move is judged by the chance to win it gives away, not by centipawns: a pawn matters in a level
 * position and hardly at all when a rook up. The chance is Lichess's curve for a Stockfish score.
 */
export type Mark = 'brilliant' | 'great' | 'best' | 'good' | 'inaccuracy' | 'mistake' | 'miss' | 'blunder';

export const MARKS: Record<Mark, { sign: string; color: string; name: string }> = {
  brilliant: { sign: '!!', color: '#1baca6', name: 'Brilliant' },
  great: { sign: '!', color: '#4f86c6', name: 'Great' },
  best: { sign: '★', color: '#6fa83a', name: 'Best' },
  good: { sign: '✓', color: '#8aa66a', name: 'Good' },
  inaccuracy: { sign: '?!', color: '#e0a800', name: 'Inaccuracy' },
  mistake: { sign: '?', color: '#e87f2b', name: 'Mistake' },
  miss: { sign: '✕', color: '#e4572e', name: 'Missed win' },
  blunder: { sign: '??', color: '#c62828', name: 'Blunder' },
};

/** Whether the move keeps the position: nothing to correct. */
export const isSound = (mark: Mark): boolean => mark === 'brilliant' || mark === 'great' || mark === 'best' || mark === 'good';

/** The chance to win, 0 to 1, for a score in centipawns (a mate score is as good as won). */
export const winChance = (score: number): number => 1 / (1 + Math.exp(-0.00368208 * Math.max(-3000, Math.min(3000, score))));

const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

/** Chance given away up to which a move is as good as the best, good, an inaccuracy, a mistake. */
const AS_GOOD = 0.005;
const GOOD = 0.05;
const INACCURACY = 0.1;
const MISTAKE = 0.2;
/** The runner-up gives away at least this much: only one move did it. */
const ONLY_MOVE = 0.15;
/** A sacrifice gives up at least this much more than it takes, in pawns: a piece for a pawn, or a rook for a piece. */
const SACRIFICE = 2;

/** What the side to move wins by capturing on `square`, both sides taking with the cheapest piece and stopping when it pays. */
export function exchangeGain(fen: string, square: Square): number {
  const board = new Chess(fen);
  const takers = board.moves({ verbose: true }).filter((m) => m.to === square && m.captured);
  if (!takers.length) return 0;
  const taker = takers.reduce((a, b) => (VALUE[b.piece] < VALUE[a.piece] ? b : a));
  return Math.max(0, VALUE[taker.captured!] - exchangeGain(taker.after, square));
}

/** What the move offers beyond what it takes, in pawns: the most the opponent can win at once from the pieces it leaves. */
export function offered(fen: string, san: string): number {
  const move = new Chess(fen).move(san);
  const after = new Chess(move.after);
  const squares = new Set(
    after
      .moves({ verbose: true })
      .filter((m) => m.captured && m.captured !== 'p')
      .map((m) => m.to)
  );
  const lost = Math.max(0, ...[...squares].map((s) => exchangeGain(move.after, s)));
  const taken = (move.captured ? VALUE[move.captured] : 0) + (move.promotion ? VALUE[move.promotion] - 1 : 0);
  return lost - taken;
}

export interface Judged {
  /** The position before the move, and the move. */
  fen: string;
  san: string;
  /** The best moves there, best first. */
  top: ScoredMove[];
  /** The move's own score when it is not among them. */
  score?: number;
  /** The opponent's move before it: taking back on its square is no discovery. */
  last?: { to: string; captured: boolean };
}

export function markMove({ fen, san, top, score, last }: Judged): Mark {
  const move: Move = new Chess(fen).move(san);
  if (move.san.includes('#')) return 'best';
  const own = top.find((m) => m.san === move.san);
  const best = winChance(top[0]?.score ?? 0);
  const chance = own ? winChance(own.score) : winChance(score ?? 0);
  const loss = Math.max(0, best - chance);

  if (loss <= AS_GOOD || own === top[0]) {
    const others = top.filter((m) => m.san !== move.san);
    const next = others.length ? winChance(others[0].score) : 1;
    if (chance >= 0.45 && next < 0.95 && offered(fen, move.san) >= SACRIFICE) return 'brilliant';
    const takesBack = !!last?.captured && last.to === move.to;
    if (others.length && chance - next >= ONLY_MOVE && !takesBack) return 'great';
    return 'best';
  }
  if (loss <= GOOD) return 'good';
  if (loss <= INACCURACY) return 'inaccuracy';
  if (loss <= MISTAKE) return 'mistake';
  // A win let go, with the game still on, is a chance missed rather than a game thrown away
  return best >= 0.8 && chance >= 0.4 ? 'miss' : 'blunder';
}

export interface MoveOption {
  san: string;
  from: string;
  to: string;
  mark: Mark;
  /** The engine's line from this move on, the move first. */
  line: string[];
  /** The move of the student's own opening. */
  mine: boolean;
}

/**
 * The first few moves to consider: the student's own opening move, wherever the engine puts it, then the
 * engine's in its order, as long as they give away no more than an inaccuracy.
 */
export function moveOptions(fen: string, top: ScoredMove[], mine: string[] = [], last?: Judged['last'], most = 4): MoveOption[] {
  const best = winChance(top[0]?.score ?? 0);
  const sound = top.filter((m, k) => k === 0 || mine.includes(m.san) || best - winChance(m.score) <= INACCURACY);
  const own: Pick<ScoredMove, 'san' | 'line'> | undefined = mine[0] ? (top.find((m) => m.san === mine[0]) ?? { san: mine[0], line: [] }) : undefined;
  const listed = own ? [own, ...sound.filter((m) => m.san !== own.san)] : sound;
  return listed.slice(0, most).map(({ san, line }) => {
    const move = new Chess(fen).move(san);
    const isMine = mine.includes(move.san);
    const mark: Mark = top.some((m) => m.san === san) ? markMove({ fen, san, top, last }) : 'best';
    return {
      san: move.san,
      from: move.from,
      to: move.to,
      // A move of the opening has been checked at length: a quick look does not mark it down
      mark: isMine && mark !== 'brilliant' && mark !== 'great' ? 'best' : mark,
      line: line.length ? line : [move.san],
      mine: isMine,
    };
  });
}

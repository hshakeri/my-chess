import { Chess } from 'chess.js';
import { enPrise, matesInOne, PIECE_VALUE } from './errorTaxonomy';
import { isMate, MATE, type ScoredMove, type ScoreMoves } from '../engine/stockfish';

/**
 * Finds the Rematch positions of one game. Stockfish scores every position; where a move of hoot65's
 * gave up a pawn and a half or more in a game that was still open, it scores every legal move, and
 * checks a player can make at the board say what kind of mistake it was:
 *
 *   mate    the move let the opponent mate at once;
 *   free    the best move takes a piece that nothing defends, or that something cheaper attacks;
 *   threat  the opponent's last move put a piece in danger, and it was left there and can be taken;
 *   hang    nothing of either side was in danger, and the move left a piece where it can be taken;
 *   win     one move, or a forced mate, was clearly winning.
 *
 * A mistake that is none of these (a slow positional loss, a deep combination) makes no position: there
 * would be no question to ask about it. The bars are those of scripts/game-analysis/verify-drills.mjs
 * and tactics.mjs, and one more: a game move that still wins easily is not held against hoot65.
 */

export type MinedKind = 'threat' | 'free' | 'hang' | 'mate' | 'win';

export interface Mined {
  kind: MinedKind;
  /** Index of hoot65's move in the game's move list. */
  ply: number;
  /** The position before the opponent's last move, and that move. */
  fenBefore: string;
  lastSan: string;
  played: string;
  /** Every right answer, best first. */
  accepted: string[];
  /** As in a `GameDrill`: the square the position is about ('' for a win). */
  target: string;
  /** The opponent's reply that shows what the move cost, and whether it was played in the game. */
  refutation?: string;
  refutationPlayed?: boolean;
  /** Free: the opponent's reply in the game. */
  reply?: string;
  /** Win: Stockfish's line from the best move on, and the moves to mate when it mates. */
  line?: string[];
  mateIn?: number;
}

/** hoot65 was not lost before the move, and not still winning easily after it. */
const LOST = -250;
const WINNING = 300;
/** The move played gave up at least this much. */
const MIN_LOSS = 150;
/** An answer comes this close to the best move, or still wins easily. */
const MARGIN = 150;
/** As good as the best move, whatever the board check says about it. */
const EQUAL = 50;
/** One clear win: the best move is worth this much, and the next this much less. */
const CLEAR_WIN = 250;
const CLEAR_GAP = 200;
const LONGEST_MATE = 3;

const other = (c: 'w' | 'b'): 'w' | 'b' => (c === 'w' ? 'b' : 'w');
const after = (fen: string, san: string) => {
  const chess = new Chess(fen);
  const move = chess.move(san);
  return { chess, move };
};
/** Whether `san` from `fen` takes the piece on `square`. */
const takesOn = (fen: string, san: string | undefined, square: string) => {
  if (!san) return false;
  const { move } = after(fen, san);
  return move.to === square && !!move.captured;
};
/** Whether a move that scored `played` against `best` is a mistake worth putting back on the board. */
const isMistake = (best: number, played: number) => best >= LOST && played < WINNING && best - played >= MIN_LOSS;

/** What a mistake asks: its kind, and the board check an answer has to pass. */
interface Question {
  kind: MinedKind;
  target: string;
  passes: (san: string) => boolean;
  /** At least one answer has to do this (save the piece, or take it). */
  needs?: (san: string) => boolean;
  refutation?: string;
  refutationPlayed?: boolean;
}

/**
 * The question the board asks at `ply`, whose move is known to be a mistake; null when it is none a
 * player could answer by looking at the pieces. `bestSan` is the engine's move, `bestReply` its reply
 * to the move played.
 */
function questionAt(fens: string[], sans: string[], ply: number, bestSan: string, bestReply: string | undefined): Question | null {
  const fen = fens[ply];
  const played = sans[ply];
  const reply = sans[ply + 1] as string | undefined;
  const board = new Chess(fen);
  const me = board.turn();
  if (matesInOne(fen).length) return null; // a mate in one that was missed is a win, below
  const next = after(fen, played);
  const fenNext = next.chess.fen();

  const mates = matesInOne(fenNext);
  if (mates.length) {
    const refutationPlayed = !!reply && mates.includes(reply);
    const refutation = refutationPlayed ? reply : mates[0];
    return {
      kind: 'mate',
      target: after(fenNext, refutation).move.to,
      passes: (san) => matesInOne(after(fen, san).chess.fen()).length === 0,
      refutation,
      refutationPlayed,
    };
  }
  if (board.inCheck()) return null;

  const took = next.move.captured ? PIECE_VALUE[next.move.captured] : 0;
  const theirs = enPrise(board, other(me));
  const free = theirs.find((p) => takesOn(fen, bestSan, p.square) && next.move.to !== p.square && took < p.gain);
  if (free) {
    const takes = (san: string) => takesOn(fen, san, free.square);
    return { kind: 'free', target: free.square, passes: takes, needs: takes };
  }

  /** The capture on `square` that punishes the move: the one of the game, or the engine's. */
  const punishedBy = (square: string) => {
    const refutation = takesOn(fenNext, reply, square) ? reply : takesOn(fenNext, bestReply, square) ? bestReply : undefined;
    return refutation && { target: square, refutation, refutationPlayed: refutation === reply };
  };
  const forcing = (san: string) => san.includes('x') || san.includes('+');
  const inDanger = enPrise(board, me);
  const leftInDanger = enPrise(next.chess, me);
  const wasInDanger = new Set(enPrise(new Chess(fens[ply - 1]), me).map((p) => p.square));
  const lastTook = !!after(fens[ply - 1], sans[ply - 1]).move.captured;
  const threat = lastTook ? undefined : inDanger.find((p) => !wasInDanger.has(p.square) && leftInDanger.some((x) => x.square === p.square) && took < p.gain);
  if (threat) {
    const safe = (san: string) => {
      const { chess, move } = after(fen, san);
      const square = move.from === threat.square ? move.to : threat.square;
      return !enPrise(chess, me).some((p) => p.square === square);
    };
    const punish = punishedBy(threat.square);
    return punish ? { kind: 'threat', passes: (san) => forcing(san) || safe(san), needs: safe, ...punish } : null;
  }
  if (inDanger.length || theirs.length) return null;
  for (const p of leftInDanger) {
    const punish = took < p.gain ? punishedBy(p.square) : undefined;
    if (punish) return { kind: 'hang', passes: (san) => forcing(san) || enPrise(after(fen, san).chess, me).length === 0, ...punish };
  }
  return null;
}

/** Whether the position has one clear win: a short mate, or a move well ahead of the next. */
function clearWin(best: number, second = -MATE): boolean {
  return isMate(best) ? best > 0 && MATE - best <= LONGEST_MATE : best >= CLEAR_WIN && second <= best - CLEAR_GAP;
}

/**
 * The Rematch position at `ply`, or null when the move was no mistake or not a clear one. `scored` is
 * every legal move of `fens[ply]`, best first, and `bestReply` the engine's answer to the move played.
 */
export function mistakeAt(fens: string[], sans: string[], ply: number, scored: ScoredMove[], bestReply?: string): Mined | null {
  const mine = scored.find((m) => m.san === sans[ply]);
  if (ply < 1 || !mine || !isMistake(scored[0].score, mine.score)) return null;
  const best = scored[0].score;
  const position = { ply, fenBefore: fens[ply - 1], lastSan: sans[ply - 1], played: sans[ply] };

  const q = questionAt(fens, sans, ply, scored[0].san, bestReply ?? mine.line[1]);
  if (q) {
    // Right answers: the good moves that pass the board check, then any other as good as the best
    const good = scored.filter((m) => m.score > -MATE / 2 && (m.score >= best - MARGIN || m.score >= WINNING));
    const passed = good.filter((m) => q.passes(m.san)).map((m) => m.san);
    if (passed.length && (!q.needs || passed.some(q.needs))) {
      const equal = good.filter((m) => m.score >= best - EQUAL && !passed.includes(m.san)).map((m) => m.san);
      const reply = sans[ply + 1] as string | undefined;
      return {
        kind: q.kind,
        ...position,
        accepted: [...passed, ...equal],
        target: q.target,
        ...(q.refutation ? { refutation: q.refutation, refutationPlayed: q.refutationPlayed } : {}),
        ...(q.kind === 'free' && reply ? { reply } : {}),
      };
    }
  }
  // Not out of check, where the few legal moves make one stand out without a win to look for
  if (!clearWin(best, scored[1]?.score) || new Chess(fens[ply]).inCheck()) return null;
  const win = { kind: 'win' as const, ...position, target: '', line: scored[0].line };
  return isMate(best)
    ? { ...win, accepted: scored.filter((m) => m.score > MATE - 1000).map((m) => m.san), mateIn: MATE - best }
    : { ...win, accepted: [scored[0].san] };
}

export interface MineOptions {
  /** A stronger engine to score the moves of each find again, which then has to hold up with it too. */
  confirm?: ScoreMoves;
  onProgress?: (done: number, total: number) => void;
  isCancelled?: () => boolean;
}

/** The Rematch positions of a game, in the order they came up: one of each kind at most, the costliest. */
export async function mineGame(movesSan: string[], userColor: 'white' | 'black', score: ScoreMoves, opts: MineOptions = {}): Promise<Mined[]> {
  const chess = new Chess();
  const fens = [chess.fen()];
  const sans: string[] = [];
  for (const san of movesSan) {
    try {
      sans.push(chess.move(san).san);
    } catch {
      break;
    }
    fens.push(chess.fen());
  }
  const me = userColor === 'white' ? 0 : 1;

  // The score of every position for the side to move, and the engine's move: what a move of hoot65's
  // gave up is the difference it made
  const looks: Array<{ score: number; san?: string }> = [];
  for (const [i, fen] of fens.entries()) {
    if (opts.isCancelled?.()) return [];
    const position = new Chess(fen);
    if (position.isGameOver()) looks.push({ score: position.isCheckmate() ? -MATE : 0 });
    else looks.push((await score(fen, 1))[0] ?? { score: 0 });
    opts.onProgress?.(i + 1, fens.length);
  }

  const kept = new Map<MinedKind, { found: Mined; loss: number }>();
  for (let ply = 1; ply < sans.length; ply++) {
    if (ply % 2 !== me || !isMistake(looks[ply].score + EQUAL, -looks[ply + 1].score - EQUAL)) continue;
    if (opts.isCancelled?.()) return [];
    // Scoring every move takes seconds: only where the board asks a question, or a win stands out
    const [first, second] = await score(fens[ply], 2);
    if (!first) continue;
    const bestReply = looks[ply + 1].san;
    if (!clearWin(first.score + EQUAL, (second?.score ?? -MATE) - EQUAL) && !questionAt(fens, sans, ply, first.san, bestReply)) continue;
    let scored = await score(fens[ply]);
    let found = mistakeAt(fens, sans, ply, scored, bestReply);
    if (found && opts.confirm) {
      scored = await opts.confirm(fens[ply]);
      found = mistakeAt(fens, sans, ply, scored, bestReply);
    }
    if (!found) continue;
    const loss = scored[0].score - scored.find((m) => m.san === found.played)!.score;
    if (loss > (kept.get(found.kind)?.loss ?? 0)) kept.set(found.kind, { found, loss });
  }
  return [...kept.values()].map((k) => k.found).sort((a, b) => a.ply - b.ply);
}

import { Chess } from 'chess.js';
import { allCurriculumLessons } from './index';
import { replyOptions } from './builder';
import { exercisesToPractise, isLessonMastered } from './itemCodes';
import { canonicalFenKey } from '../services/fenKey';
import type { CurriculumLesson, CurriculumMove } from '../types/curriculum';

/**
 * The openings as the board shows them: a short name each, and behind it the lines of its lessons. The
 * lessons keep the explanations; the board only needs the moves.
 */
export interface BoardOpening {
  id: string;
  name: string;
  color: 'w' | 'b';
  lessonIds: string[];
  /** The first moves are played already: every line of the opening shares them, and they need no practice. */
  skip: number;
}

export const boardOpenings: BoardOpening[] = [
  {
    id: 'italian',
    name: 'Italian',
    color: 'w',
    skip: 4,
    lessonIds: [
      'lesson-italian-vs-h6',
      'lesson-two-knights-d4',
      'lesson-evans-gambit-destruction',
      'lesson-white-vs-philidor',
      'lesson-blackburne-shilling-drill',
      'lesson-white-vs-damiano',
      'lesson-legals-mate',
    ],
  },
  { id: 'vs-sicilian', name: 'Sicilian', color: 'w', skip: 2, lessonIds: ['lesson-white-sicilian-nc6-e6', 'lesson-alapin-sicilian-centre'] },
  { id: 'vs-french', name: 'French', color: 'w', skip: 2, lessonIds: ['lesson-white-vs-french', 'lesson-white-french-chain'] },
  { id: 'vs-caro', name: 'Caro-Kann', color: 'w', skip: 2, lessonIds: ['lesson-white-vs-caro-kann'] },
  { id: 'vs-scandinavian', name: 'Scandinavian', color: 'w', skip: 2, lessonIds: ['lesson-scandinavian-refutation-drill'] },
  { id: 'vs-pirc', name: 'Pirc, Modern', color: 'w', skip: 1, lessonIds: ['lesson-white-vs-pirc-modern'] },
  { id: 'vs-petrov', name: 'Petrov', color: 'w', skip: 4, lessonIds: ['lesson-white-vs-petrov'] },
  { id: 'vs-nimzowitsch', name: '1…Nc6', color: 'w', skip: 2, lessonIds: ['lesson-white-vs-nimzowitsch'] },
  {
    id: 'sicilian',
    name: 'Sicilian',
    color: 'b',
    skip: 2,
    lessonIds: ['lesson-black-sicilian-quiet', 'lesson-black-sicilian-open', 'lesson-black-sicilian-c3'],
  },
  {
    id: 'caro',
    name: 'Caro-Kann',
    color: 'b',
    skip: 2,
    lessonIds: [
      'lesson-black-caro-h3-question',
      'lesson-black-caro-take-e4',
      'lesson-black-caro-bg4-timing',
      'lesson-black-caro-kann-advance',
      'lesson-black-caro-vs-bc4',
      'lesson-black-caro-exchange',
      'lesson-black-caro-kann-classical',
      'lesson-black-caro-vs-e5-d3',
      'lesson-black-caro-vs-f4',
    ],
  },
  { id: 'london', name: 'London', color: 'b', skip: 2, lessonIds: ['lesson-black-wall-vs-london'] },
  { id: 'slav', name: 'Slav', color: 'b', skip: 2, lessonIds: ['lesson-black-slav-wall'] },
  { id: 'd4-other', name: '1.d4, others', color: 'b', skip: 2, lessonIds: ['lesson-black-wall-vs-nc3-bg5'] },
  { id: 'flank', name: '1.c4, 1.Nf3', color: 'b', skip: 1, lessonIds: ['lesson-black-wall-vs-flank'] },
];

/** One line to play, from its first position to its end. */
export interface BoardLine {
  id: string;
  lessonId: string;
  /** The student's side. */
  color: 'w' | 'b';
  fen: string;
  moves: string[];
  /** Plies on the board already when the line starts. */
  start: number;
  /** How often the opponents go this way, 0 to 1. */
  reach: number;
  /** The student's decisions in it, as review-card ids. */
  cards: string[];
}

/** What the opening plays in a position, and what may come back. */
export interface BookPosition {
  /** The student's move first, then the ones that count as right too. */
  mine: string[];
  lessonId?: string;
  replies: Array<{ san: string; weight: number }>;
}

export interface OpeningBook {
  lines: BoardLine[];
  positions: Map<string, BookPosition>;
  /** The student's side, for an opening whose lines may run on into another one. */
  color?: 'w' | 'b';
}

/** A line counts less by its exercise's place after the lines themselves. */
const EXERCISE_REACH = 0.15;

/**
 * The replies at an opponent move with the share of games that go each way. Where no game has been counted, the
 * lesson's own line weighs twice a side line: it is the one the lesson was written around.
 */
function repliesByReach(move: CurriculumMove) {
  const options = replyOptions(move);
  const counted = move.frequency !== undefined || options.some((o) => o.continuation?.[0]?.frequency !== undefined);
  return counted ? options : options.map((o) => ({ ...o, share: (o.continuation ? 1 : 2) / (options.length + 1) }));
}

function linesOfLesson(lesson: CurriculumLesson, color: 'w' | 'b', skip: number, positions: Map<string, BookPosition>, share: number): BoardLine[] {
  const out: BoardLine[] = [];
  const at = (fen: string): BookPosition => {
    const key = canonicalFenKey(fen);
    if (!positions.has(key)) positions.set(key, { mine: [], replies: [] });
    return positions.get(key)!;
  };
  const from = Math.max(lesson.startPly ?? 0, skip);

  const walk = (moves: CurriculumMove[], fen: string, path: string[], cards: string[], reach: number, isMain: boolean) => {
    const board = new Chess(fen);
    const line = [...path];
    const asked = [...cards];
    let chance = reach;
    for (let i = 0; i < moves.length; i++) {
      const move = moves[i];
      const before = board.fen();
      const live = !isMain || i >= from;
      if (move.isUserMove) {
        const here = at(before);
        if (!here.mine.length) here.lessonId = lesson.id;
        for (const san of [move.san, ...(move.accept?.san ?? [])]) if (!here.mine.includes(san)) here.mine.push(san);
        if (live) asked.push(canonicalFenKey(before));
      } else if (live) {
        const options = repliesByReach(move);
        const here = at(before);
        for (const option of options) {
          const known = here.replies.find((r) => r.san === option.san);
          if (!known) here.replies.push({ san: option.san, weight: option.weight });
          if (!option.continuation) continue;
          const after = new Chess(before);
          after.move(option.san);
          // A branch's first entry is the opponent's move or the student's answer to it, as the lesson was written
          const rest = option.continuation[0] && !option.continuation[0].isUserMove ? option.continuation.slice(1) : option.continuation;
          walk(rest, after.fen(), [...line, option.san], asked, chance * option.share, false);
        }
        chance *= options.find((o) => !o.continuation)?.share ?? 1;
      }
      board.move(move.san);
      line.push(move.san);
    }
    if (asked.length) {
      out.push({ id: `${lesson.id}:${line.join(' ')}`, lessonId: lesson.id, color, fen: lesson.initialFen, moves: line, start: Math.min(from, line.length), reach: chance, cards: asked });
    }
  };
  walk(lesson.moves, lesson.initialFen, [], [], share, true);

  for (const ex of exercisesToPractise(lesson)) {
    const board = new Chess(ex.fen);
    const mine = board.turn();
    const cards: string[] = [];
    for (const san of ex.solutionSan) {
      const here = at(board.fen());
      if (board.turn() === mine) {
        if (!here.mine.includes(san)) here.mine.push(san);
        cards.push(canonicalFenKey(board.fen()));
      } else if (!here.replies.some((r) => r.san === san)) here.replies.push({ san, weight: 1 });
      board.move(san);
    }
    out.push({ id: `${lesson.id}#${ex.id}`, lessonId: lesson.id, color: mine, fen: ex.fen, moves: ex.solutionSan, start: 0, reach: share * EXERCISE_REACH, cards });
  }
  return out;
}

const books = new Map<string, OpeningBook>();

/** The lines and positions of an opening, worked out once; mastered lessons are left out. */
export function openingBook(opening: BoardOpening): OpeningBook {
  let book = books.get(opening.id);
  if (!book) {
    const positions = new Map<string, BookPosition>();
    const lessons = opening.lessonIds
      .filter((id) => !isLessonMastered(id))
      .map((id) => allCurriculumLessons.find((l) => l.id === id))
      .filter((l): l is CurriculumLesson => !!l);
    // The lessons are listed the most played first
    const lines = lessons.flatMap((l, k) => linesOfLesson(l, opening.color, opening.skip, positions, 1 / (k + 1)));
    book = { lines, positions, color: opening.color };
    books.set(opening.id, book);
  }
  return book;
}

const linked = new Map<'w' | 'b', Map<string, BookPosition>>();

/** Every position the openings of one side know; the first opening that knows one answers for it. */
function linkedPositions(color: 'w' | 'b'): Map<string, BookPosition> {
  let all = linked.get(color);
  if (!all) {
    all = new Map();
    for (const opening of boardOpenings.filter((o) => o.color === color)) {
      for (const [key, position] of openingBook(opening).positions) if (!all.has(key)) all.set(key, position);
    }
    linked.set(color, all);
  }
  return all;
}

/**
 * What the book knows about a position. Where its own lines end, the other openings of the same side are asked:
 * a Sicilian that has become a French Advance is played on as one.
 */
export function positionIn(book: OpeningBook, fen: string): BookPosition | undefined {
  const key = canonicalFenKey(fen);
  return book.positions.get(key) ?? (book.color ? linkedPositions(book.color).get(key) : undefined);
}

/**
 * The next line to play: the one with the most to learn, counting how often it is met. `need` is 0 for a
 * card known and not due, 1 for a new or due one. Lines played already on this visit wait for the others.
 */
export function nextLine(lines: BoardLine[], need: (card: string) => number, seen: ReadonlySet<string>): BoardLine | undefined {
  const fresh = lines.filter((l) => !seen.has(l.id));
  const score = (l: BoardLine) => l.reach * l.cards.reduce((sum, c) => sum + need(c), 0);
  return (fresh.length ? fresh : lines).reduce<BoardLine | undefined>((a, b) => (a && score(a) >= score(b) ? a : b), undefined);
}

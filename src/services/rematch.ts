import { Chess } from 'chess.js';
import { missedThreatLessons, freePieceLessons, hangingMoveLessons, allowedMateLessons, gameDrillData, lessonFromGameDrill, type GameDrill } from '../curriculum/gameDrills';
import { plyLabel } from '../curriculum/builder';
import { isLessonMastered } from '../curriculum/itemCodes';
import { CurriculumLesson } from '../types/curriculum';
import { missedInGame, numberLine, practiceDeck, readTacticSessions, type TacticPosition } from './tacticsDeck';
import { readCctLog } from './cctLog';
import { recentMistakes, type RecentMistake } from './recentMistakes';
import { startOfDay } from './today';

/**
 * Rematch: the positions where hoot65 went wrong in a real game, played again. The first move on the
 * board decides the point: today's hoot65 takes it with a right move, the hoot65 who played the game
 * keeps it with a wrong one. A set is eight positions; a lost one is back the next day, a won one after
 * 3, 10, 30 and 90 days.
 *
 * The pool is the four drill sets of the archive (`gameDrills.ts`), the wins of the tactics deck that
 * hoot65 had on the board and did not play, and the mistakes of the games since (`recentMistakes.ts`).
 */

export type RematchKind = 'hang' | 'threat' | 'free' | 'mate' | 'win';

export interface RematchPosition {
  id: string;
  kind: RematchKind;
  /** hoot65's colour, and the side to move. */
  color: 'w' | 'b';
  /** The position before the opponent's last move, that move, and the position it led to. */
  fenBefore: string;
  lastSan: string;
  lastLabel: string;
  fen: string;
  /** Every right move, the main one first. */
  answers: string[];
  /** The move of the game, numbered: "7.Bxf7+". */
  playedSan: string;
  playedLabel: string;
  /** The opponent's reply to the move of the game that shows what it cost. */
  refutation?: string;
  opponent?: string;
  date: string;
  url?: string;
  /** What to say after a right move, and after a wrong one. */
  right: string;
  wrong: (san: string) => string;
  /** The question that finds the move, for the hint. */
  question: string;
  /** The drill lesson behind the position (its review card is rated too), or the tactic. */
  lesson?: CurriculumLesson;
  tactic?: TacticPosition;
}

/**
 * The habit each kind trains, and what keeping it every time is worth in rating points: the archive
 * analysis's points per 100 games (docs/game-analysis.md) at about 7 rating points each.
 */
export const HABITS: Record<RematchKind, { habit: string; rating: string }> = {
  hang: { habit: 'Before you move, ask what they could take after it.', rating: 'about 40' },
  threat: { habit: 'After their move, ask what it attacks.', rating: 'about 30' },
  free: { habit: 'Before you move, look for a piece of theirs that nothing defends.', rating: 'about 20' },
  win: { habit: 'Before you move, look for a piece of theirs that nothing defends.', rating: 'about 20' },
  mate: { habit: 'Before you move, look at every check they would have after it.', rating: 'about 10' },
};

function fromDrill(d: GameDrill, lesson: CurriculumLesson, kind: RematchKind): RematchPosition {
  const after = new Chess(d.fenBefore);
  const last = after.move(d.lastSan);
  const fen = after.fen();
  const mine = lesson.moves[1];
  return {
    id: lesson.id,
    kind,
    color: d.color === 'white' ? 'w' : 'b',
    fenBefore: d.fenBefore,
    lastSan: last.san,
    lastLabel: plyLabel(d.fenBefore, 0, last.san),
    fen,
    answers: [mine.san, ...(mine.accept?.san ?? [])],
    playedSan: new Chess(fen).move(d.played).san,
    playedLabel: plyLabel(fen, 0, d.played),
    refutation: d.refutation ?? undefined,
    opponent: d.opponent,
    date: d.date,
    url: d.url,
    right: mine.annotation ?? '',
    wrong: (san) => mine.wrongMoveFeedback?.[san] ?? 'Not this one. Look again.',
    question: mine.hintTheme ?? '',
    lesson,
  };
}

const WIN_TEXT: Partial<Record<TacticPosition['motif'], string>> = {
  'mate-in-one': 'It is mate.',
  mate: 'It forces mate.',
  'free-piece': 'There was a piece to take.',
  fork: 'It is a fork.',
  check: 'The check wins material.',
  promotion: 'The pawn gets through.',
};

function fromTactic(t: TacticPosition): RematchPosition | null {
  if (!t.before || t.before.moves.length !== 2) return null;
  const board = new Chess(t.before.fen);
  board.move(t.before.moves[0]);
  const fenBefore = board.fen();
  const last = board.move(t.before.moves[1]);
  if (board.fen() !== t.fen) return null;
  const played = numberLine(t.fen, [t.played]);
  const line = t.line.length > 1 ? ` The line runs ${numberLine(t.fen, t.line)}.` : '';
  return {
    id: `tactic:${t.id}`,
    kind: 'win',
    color: board.turn(),
    fenBefore,
    lastSan: last.san,
    lastLabel: plyLabel(fenBefore, 0, last.san),
    fen: t.fen,
    answers: [t.solution, ...t.accepted.filter((san) => san !== t.solution)],
    playedSan: t.played,
    playedLabel: played,
    date: t.date,
    url: t.game,
    right: `${WIN_TEXT[t.motif] ?? 'It wins.'} In the game you played ${played} and missed it.${line}`,
    wrong: (san) => (san === t.played ? `This is what you played in the game. ${last.san} was a mistake, and there is a win here.` : `${last.san} was a mistake. ${san} lets it go: there is a win here.`),
    question: `${last.san} was a mistake. Look at your checks and captures first.`,
    tactic: t,
  };
}

/**
 * A mistake from the latest games. Its text is the drill's own, which is worked out from the position and
 * throws when the data disagrees with the board: such a position is left out.
 */
function fromRecent(m: RecentMistake): RematchPosition | null {
  try {
    if (m.kind !== 'win') {
      const drill: GameDrill = { ...m, url: m.url ?? '' };
      const { lesson: _none, ...position } = fromDrill(drill, lessonFromGameDrill(drill, m.kind), m.kind);
      return { ...position, id: `recent:${m.id}`, url: m.url };
    }
    const board = new Chess(m.fenBefore);
    const last = board.move(m.lastSan);
    const fen = board.fen();
    const playedLabel = plyLabel(fen, 0, m.played);
    for (const san of m.accepted) new Chess(fen).move(san);
    if (!m.accepted.length || board.turn() !== (m.color === 'white' ? 'w' : 'b')) return null;
    const line = m.line && m.line.length > 1 ? ` The line runs ${numberLine(fen, m.line)}.` : '';
    return {
      id: `recent:${m.id}`,
      kind: 'win',
      color: board.turn(),
      fenBefore: m.fenBefore,
      lastSan: last.san,
      lastLabel: plyLabel(m.fenBefore, 0, last.san),
      fen,
      answers: m.accepted,
      playedSan: new Chess(fen).move(m.played).san,
      playedLabel,
      opponent: m.opponent,
      date: m.date,
      url: m.url,
      right: `${m.mateIn === 1 ? 'It is mate.' : m.mateIn ? 'It forces mate.' : 'It wins.'} In the game you played ${playedLabel} and missed it.${line}`,
      wrong: (san) => (san === m.played ? 'This is what you played in the game. There is a win here.' : `Not ${san}. There is a win here, and that is not it.`),
      question: /[x+#]/.test(m.accepted[0]) ? 'There is a win here. Look at your checks and captures first.' : 'There is a win here, and it is a quiet move: no check, no capture.',
    };
  } catch {
    return null;
  }
}

/** Every position of the archive, by kind and newest first within it, less the ones on the mastered list. */
export const archivePool: RematchPosition[] = [
  ...missedPairs('hang', hangingMoveLessons),
  ...missedPairs('threat', missedThreatLessons),
  ...missedPairs('free', freePieceLessons),
  ...practiceDeck.filter(missedInGame).map(fromTactic).filter((p): p is RematchPosition => p !== null).sort((a, b) => b.date.localeCompare(a.date)),
  ...missedPairs('mate', allowedMateLessons),
];

function missedPairs(kind: 'hang' | 'threat' | 'free' | 'mate', lessons: CurriculumLesson[]): RematchPosition[] {
  const drills = gameDrillData[kind] ?? [];
  return lessons.map((lesson, k) => fromDrill(drills[k], lesson, kind)).filter((p) => !isLessonMastered(p.id));
}

/** Built once: a position never changes, and the pool is read on every visit to the page. */
const builtRecent = new Map<string, RematchPosition | null>();
function recentPosition(m: RecentMistake): RematchPosition | null {
  if (!builtRecent.has(m.id)) builtRecent.set(m.id, fromRecent(m));
  return builtRecent.get(m.id)!;
}

/** The game and the move a position is from. */
const placeOf = (id: string) => /[^-:]+-\d+$/.exec(id)?.[0] ?? id;

/** The whole pool now: the latest games' mistakes, then the archive, no move of a game twice. */
export function rematchPool(): RematchPosition[] {
  const seen = new Set(archivePool.map((p) => placeOf(p.id)));
  const recent = recentMistakes().filter((m) => {
    const place = placeOf(m.id);
    return !seen.has(place) && !!seen.add(place);
  });
  return [...recent.map(recentPosition).filter((p): p is RematchPosition => p !== null), ...archivePool];
}

// ---- The record ---------------------------------------------------------------------------------

export const REMATCH_LOG_KEY = 'my_chess_rematch_v1';
export const REMATCH_SET_KEY = 'my_chess_rematch_set_v1';
export const SET_SIZE = 8;
const DAY = 24 * 60 * 60 * 1000;
/** Days until a position comes back, by its wins in a row. */
const RETURN_DAYS = [0, 3, 10, 30, 90];
/** At least this many of a set are new while there are new ones: progress through the pool shows. */
const NEW_PER_SET = 3;
const MAX_LOG = 3000;

export interface RematchResult {
  at: number;
  id: string;
  won: boolean;
  /** The first move played. */
  san: string;
  ms: number;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // the set still plays; it is just not kept
  }
}

export function readRematchLog(): RematchResult[] {
  const log = readJson<RematchResult[]>(REMATCH_LOG_KEY, []);
  return Array.isArray(log) ? log.filter((r) => r && typeof r.id === 'string' && typeof r.at === 'number') : [];
}

export function logRematch(result: RematchResult): RematchResult[] {
  const log = [...readRematchLog(), result].slice(-MAX_LOG);
  writeJson(REMATCH_LOG_KEY, log);
  return log;
}

export interface RematchState {
  tries: number;
  /** Wins since the last loss. */
  streak: number;
  won: boolean;
  at: number;
}

export function rematchStates(log: RematchResult[]): Map<string, RematchState> {
  const out = new Map<string, RematchState>();
  for (const r of [...log].sort((a, b) => a.at - b.at)) {
    const old = out.get(r.id);
    out.set(r.id, { tries: (old?.tries ?? 0) + 1, streak: r.won ? (old?.streak ?? 0) + 1 : 0, won: r.won, at: r.at });
  }
  return out;
}

/** The first day (local midnight) the position is due again: the next day after a loss. */
export function dueDay(state: RematchState): number {
  const days = state.won ? RETURN_DAYS[Math.min(state.streak, RETURN_DAYS.length - 1)] : 1;
  return startOfDay(startOfDay(state.at) + days * DAY + DAY / 2);
}

/** Positions won the last time they were met. */
export function beaten(pool: RematchPosition[], log: RematchResult[]): number {
  const states = rematchStates(log);
  return pool.filter((p) => states.get(p.id)?.won).length;
}

/** One of each kind in turn, so neighbours differ and no question answers the next one. */
function rotate(items: RematchPosition[], kinds: RematchKind[]): RematchPosition[] {
  const byKind = kinds.map((k) => items.filter((p) => p.kind === k));
  const out: RematchPosition[] = [];
  while (out.length < items.length) for (const list of byKind) if (list.length) out.push(list.shift()!);
  return out;
}

const KIND_ORDER: RematchKind[] = ['free', 'hang', 'threat', 'win', 'mate'];

/**
 * The next set: positions due again (lost ones first, then the longest overdue), then new ones with the
 * kinds in turn, then, when neither is left, the ones met longest ago. It opens on a piece to win when it
 * can, so the first answer is one the student is likely to find.
 */
export function pickSet(pool: RematchPosition[], log: RematchResult[], now: number, size = SET_SIZE): RematchPosition[] {
  const states = rematchStates(log);
  const today = startOfDay(now);
  const due = pool
    .filter((p) => states.has(p.id) && dueDay(states.get(p.id)!) <= today)
    .sort((a, b) => {
      const [x, y] = [states.get(a.id)!, states.get(b.id)!];
      return Number(x.won) - Number(y.won) || dueDay(x) - dueDay(y);
    });
  const fresh = rotate(pool.filter((p) => !states.has(p.id)), KIND_ORDER);
  const old = due.slice(0, size - Math.min(NEW_PER_SET, fresh.length));
  const picked = [...old, ...fresh.slice(0, size - old.length)];
  if (picked.length < size) {
    const rest = pool.filter((p) => !picked.includes(p)).sort((a, b) => states.get(a.id)!.at - states.get(b.id)!.at);
    picked.push(...rest.slice(0, size - picked.length));
  }
  return rotate(picked, KIND_ORDER);
}

// ---- A set under way, kept so a reload or another tab does not lose it --------------------------

export interface SetProgress {
  day: number;
  ids: string[];
  /** One entry a position decided: won or lost, and the move played. */
  results: Array<{ won: boolean; san: string }>;
}

/** Today's unfinished set, if its positions are all still in the pool. */
export function readSetProgress(pool: RematchPosition[], now: number): { set: RematchPosition[]; results: SetProgress['results'] } | null {
  const saved = readJson<SetProgress | null>(REMATCH_SET_KEY, null);
  if (!saved || saved.day !== startOfDay(now) || !Array.isArray(saved.ids) || !Array.isArray(saved.results)) return null;
  const set = saved.ids.map((id) => pool.find((p) => p.id === id));
  if (!set.length || set.some((p) => !p) || saved.results.length >= set.length) return null;
  return { set: set as RematchPosition[], results: saved.results };
}

export function writeSetProgress(set: RematchPosition[], results: SetProgress['results'], now: number): void {
  writeJson(REMATCH_SET_KEY, { day: startOfDay(now), ids: set.map((p) => p.id), results } satisfies SetProgress);
}

// ---- The week ------------------------------------------------------------------------------------

/** Local midnights of the days with any practice: a rematch, a tactics session or a board question. */
export function practiceDays(): Set<number> {
  return new Set([...readRematchLog(), ...readTacticSessions(), ...readCctLog()].map((e) => startOfDay(e.at)));
}

/** This week from Monday: its days, and whether each had practice. */
export function practiceWeek(days: Set<number>, now: number): Array<{ day: number; done: boolean; today: boolean; future: boolean }> {
  const today = startOfDay(now);
  const back = (new Date(today).getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, k) => {
    const day = startOfDay(today + (k - back) * DAY + DAY / 2);
    return { day, done: days.has(day), today: day === today, future: day > today };
  });
}

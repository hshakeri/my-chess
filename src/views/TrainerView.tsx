import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Lightbulb, SkipForward } from 'lucide-react';
import { Chess } from 'chess.js';
import { Chessboard, type BoardArrow } from '../components/Chessboard';
import { MARKS, isSound, markMove, moveOptions, type MoveOption } from '../analytics/moveMark';
import { allCurriculumLessons } from '../curriculum';
import { boardOpenings, nextLine, openingBook, positionIn, type BoardLine, type OpeningBook } from '../curriculum/boardOpenings';
import { enumerateDecisions } from '../curriculum/builder';
import { TOP_MOVES, boardEngine } from '../engine/boardEngine';
import { RulesEngine } from '../engine/rules';
import { fenAt, lastMove, newGame, noted, placeBefore, play, turnAt, type BoardGame } from '../services/boardGame';
import { CardService } from '../services/cards';
import { canonicalFenKey } from '../services/fenKey';
import { rateElsewhere } from '../services/rateRematch';
import { beaten, logRematch, pickSet, readRematchLog, rematchPool, type RematchPosition } from '../services/rematch';
import type { Square } from '../types/chess';
import type { StoredCard } from '../types/db';

/**
 * The board, the page the app opens on. An opening's lines, or the mistakes of hoot65's own games, are
 * played out on it: the opponent answers, every move of yours gets its mark, and the hint draws the best
 * moves as arrows. No text: the lessons keep the explanations.
 */
const REPLY_MS = 480;
const OPENING_KEY = 'my_chess_board_opening_v1';
const MISTAKES = 'mistakes';
const SESSION = 'board';
/** A line with a mistake in it comes back after this many others. */
const AGAIN_AFTER = 2;
const LINE_SHOWN = 9;

type Exercise = BoardLine & { rematch?: RematchPosition };

const readOpening = (): string => {
  const saved = window.localStorage.getItem(OPENING_KEY);
  return saved === MISTAKES || boardOpenings.some((o) => o.id === saved) ? saved! : boardOpenings[0].id;
};

/** A position where hoot65 went wrong, as a line of the opponent's move and the right answer. */
function fromRematch(p: RematchPosition): { exercise: Exercise; book: OpeningBook } {
  const positions: OpeningBook['positions'] = new Map([[canonicalFenKey(p.fen), { mine: p.answers, replies: [] }]]);
  const exercise: Exercise = { id: p.id, lessonId: '', color: p.color, fen: p.fenBefore, moves: [p.lastSan, p.answers[0]], start: 0, reach: 1, cards: [], rematch: p };
  return { exercise, book: { lines: [exercise], positions } };
}

const isKnown = (card: StoredCard | undefined, now: number) => !!card && card.reps > 0 && card.due > now;

/** One of the opponent's usual replies, each as often as it is met. */
function usualReply(replies: Array<{ san: string; weight: number }>): string | undefined {
  let r = Math.random() * replies.reduce((sum, x) => sum + x.weight, 0);
  return replies.find((x) => (r -= x.weight) < 0)?.san ?? replies[0]?.san;
}

export const TrainerView: React.FC<{ menu?: React.ReactNode }> = ({ menu }) => {
  const [openingId, setOpeningId] = useState(readOpening);
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [game, setGame] = useState<BoardGame>(() => newGame(new Chess().fen()));
  /** The moves offered by the hint, or null when it is off. */
  const [options, setOptions] = useState<MoveOption[] | null>(null);
  /** The line behind a chosen move, from the ply it starts at. */
  const [line, setLine] = useState<{ from: number; moves: string[]; engine?: boolean } | null>(null);
  const [busy, setBusy] = useState<'hint' | 'mark' | null>(null);
  /** The line is played out: the next one waits. */
  const [done, setDone] = useState(false);
  const [cards, setCards] = useState<Map<string, StoredCard>>(() => new Map());
  const [ready, setReady] = useState(false);
  const [beatenNow, setBeatenNow] = useState(0);

  const engine = boardEngine();
  const bookRef = useRef<OpeningBook>({ lines: [], positions: new Map() });
  /** Positions answered already, or shown by the hint: only the first answer counts. */
  const decidedRef = useRef(new Set<string>());
  /** Positions the hint was opened on: closing it again does not unsee the answer. */
  const hintedRef = useRef(new Set<string>());
  const failedRef = useRef(false);
  const seenRef = useRef(new Set<string>());
  const againRef = useRef<Array<{ id: string; at: number }>>([]);
  const countRef = useRef(0);
  const askedAtRef = useRef(Date.now());
  const timerRef = useRef<number | null>(null);
  /** What is asked of the engine for a board that has moved on is dropped. */
  const turnRef = useRef(0);

  const me = exercise?.color ?? 'w';
  const fen = fenAt(game);
  const last = lastMove(game);
  const atEnd = game.at === game.moves.length;
  const rules = useMemo(() => new RulesEngine(fen), [fen]);
  const position = useMemo(() => rules.getPosition(), [rules]);
  const over = useMemo(() => new Chess(fen).isGameOver(), [fen]);
  const myTurn = !!exercise && turnAt(game) === me && !over;
  /** A move of yours that gives something away is on the board, and may be taken back. */
  const slipped = atEnd && !!last?.mine && !!last.mark && !isSound(last.mark) && !over;

  const stop = () => {
    turnRef.current++;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
    setBusy(null);
  };
  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    turnRef.current++;
  }, []);

  // ---- What to play next -------------------------------------------------------------------------

  const begin = useCallback((next: Exercise, book: OpeningBook) => {
    stop();
    bookRef.current = book;
    failedRef.current = false;
    decidedRef.current = new Set();
    hintedRef.current = new Set();
    let g = newGame(next.fen);
    for (const san of next.moves.slice(0, next.start)) g = play(g, san, next.color) ?? g;
    setExercise(next);
    setGame(g);
    setOptions(null);
    setLine(null);
    setDone(false);
  }, []);

  const loadNext = useCallback(
    (id: string, known: Map<string, StoredCard>) => {
      countRef.current++;
      if (id === MISTAKES) {
        const pool = rematchPool().filter((p) => !seenRef.current.has(p.id));
        const all = pool.length ? pool : rematchPool();
        const [p] = pickSet(all, readRematchLog(), Date.now());
        if (!p) return;
        seenRef.current.add(p.id);
        const { exercise: next, book } = fromRematch(p);
        begin(next, book);
        return;
      }
      const book = openingBook(boardOpenings.find((o) => o.id === id)!);
      const now = Date.now();
      const again = againRef.current.find((x) => countRef.current - x.at > AGAIN_AFTER);
      againRef.current = againRef.current.filter((x) => x !== again);
      const next = book.lines.find((l) => l.id === again?.id) ?? nextLine(book.lines, (c) => (isKnown(known.get(c), now) ? 0 : 1), seenRef.current);
      if (!next) return;
      seenRef.current.add(next.id);
      begin(next, book);
    },
    [begin]
  );

  // The opening's review cards say what is known and what is due
  useEffect(() => {
    let cancelled = false;
    seenRef.current = new Set();
    againRef.current = [];
    setReady(false);
    (async () => {
      let known = new Map<string, StoredCard>();
      if (openingId === MISTAKES) setBeatenNow(beaten(rematchPool(), readRematchLog()));
      else {
        try {
          const ids = boardOpenings.find((o) => o.id === openingId)!.lessonIds;
          const specs = allCurriculumLessons.filter((l) => ids.includes(l.id)).flatMap(enumerateDecisions);
          known = new Map((await CardService.ensureCards(specs)).map((c) => [c.id, c]));
        } catch (err) {
          console.warn('The review cards could not be read:', err);
        }
      }
      if (cancelled) return;
      setCards(known);
      setReady(true);
      loadNext(openingId, known);
    })();
    return () => {
      cancelled = true;
    };
  }, [openingId, loadNext]);

  const next = useCallback(() => {
    if (exercise && failedRef.current) againRef.current.push({ id: exercise.id, at: countRef.current });
    loadNext(openingId, cards);
  }, [exercise, openingId, cards, loadNext]);

  // ---- The first answer in a position is the one that counts ------------------------------------------

  const decide = useCallback(
    (at: string, right: boolean, san: string, hinted: boolean) => {
      const key = canonicalFenKey(at);
      if (decidedRef.current.has(key) || !exercise) return;
      decidedRef.current.add(key);
      const won = right && !hinted;
      if (!won) failedRef.current = true;
      const ms = Date.now() - askedAtRef.current;
      if (exercise.rematch) {
        logRematch({ at: Date.now(), id: exercise.id, won, san, ms });
        setBeatenNow(beaten(rematchPool(), readRematchLog()));
        void rateElsewhere(exercise.rematch, won, san, ms, hinted);
        return;
      }
      const rate = (card: StoredCard, lessonId: string) => {
        const now = Date.now();
        const hintLevel = hinted ? 3 : 0;
        const rating = CardService.inferRating({
          wrongFirstTry: !right,
          hintLevel,
          responseMs: ms,
          meanMs: card.responseStats?.meanMs ?? 0,
          state: card.state,
          retrievability: CardService.retrievability(card, now),
          reps: card.reps,
        });
        return CardService.review(card.id, rating, { now, responseMs: ms, hintLevel, wrongSan: right ? undefined : san, lessonId, sessionId: SESSION });
      };
      const failed = (err: unknown) => console.warn('Could not rate the review card:', err);
      const card = cards.get(key);
      if (card) {
        rate(card, exercise.lessonId).then((rated) => setCards((old) => new Map(old).set(rated.id, rated))).catch(failed);
        return;
      }
      // The line has run on into another opening: the answer counts for that one's card
      const lesson = allCurriculumLessons.find((l) => l.id === positionIn(bookRef.current, at)?.lessonId);
      if (!lesson) return;
      CardService.ensureCards(enumerateDecisions(lesson))
        .then((all) => {
          const other = all.find((c) => c.id === key);
          return other && rate(other, lesson.id);
        })
        .catch(failed);
    },
    [exercise, cards]
  );

  // ---- Moves ---------------------------------------------------------------------------------------

  /** Whether the board follows the line it was given, so that the line knows the next move. */
  const onLine = useCallback(
    (g: BoardGame) => !!exercise && g.at < exercise.moves.length && g.moves.slice(0, g.at).every((m, k) => m.san === exercise.moves[k]),
    [exercise]
  );

  /** Play a move of yours: mark it, and count it the first time. */
  const playMine = useCallback(
    (move: string | { from: string; to: string; promotion?: string }, chosen?: MoveOption) => {
      const before = fenAt(game);
      const made = play(game, move, me);
      if (!made) return;
      stop();
      const index = made.at - 1;
      const san = made.moves[index].san;
      const previous = lastMove(game);
      const came = previous && { to: previous.to, captured: previous.captured };
      const booked = positionIn(bookRef.current, before);
      const mine = booked?.mine ?? [];
      const follows = !!line && line.from <= game.at && line.moves[game.at - line.from] === san;
      const hinted = hintedRef.current.has(canonicalFenKey(before));
      /** Its move is on show in the line below the board: playing it proves nothing. */
      const shown = follows && !hinted;
      setOptions(null);
      setDone(false);
      if (chosen) setLine(chosen.mine && onLine(game) ? { from: game.at, moves: exercise!.moves.slice(game.at) } : { from: game.at, moves: chosen.line, engine: true });
      else if (!follows) setLine(null);

      const known = engine.peek(before);
      if (mine.includes(san)) {
        const own = known && known.some((m) => m.san === san) ? markMove({ fen: before, san, top: known, last: came }) : 'best';
        setGame(noted(made, index, { mark: own === 'brilliant' || own === 'great' ? own : 'best' }));
        if (!shown) decide(before, true, san, hinted);
        return;
      }
      setGame(made);
      if (made.moves[index].mark) return;
      const turn = turnRef.current;
      setBusy('mark');
      const after = made.moves[index].fenAfter;
      const ended = new Chess(after).isGameOver();
      Promise.all([engine.analyse(before), ended ? Promise.resolve([]) : engine.analyse(after)])
        .then(([top, replies]) => {
          if (turn !== turnRef.current) return;
          setBusy(null);
          const mark = markMove({ fen: before, san, top, score: replies.length ? -replies[0].score : 0, last: came });
          setGame((g) => noted(g, index, { mark, off: true }));
          // A sound move that is not the opening's own is not wrong: nothing is counted, and the engine answers it
          if (mine.length && (!isSound(mark) || exercise?.rematch)) decide(before, isSound(mark) && mark !== 'good', san, hinted);
          if (!isSound(mark) && replies.length) setLine({ from: index + 1, moves: replies[0].line.slice(0, LINE_SHOWN), engine: true });
        })
        .catch(() => {
          if (turn !== turnRef.current) return;
          // Without the engine only the opening's own moves can be judged
          setBusy(null);
          if (mine.length) setOptions(moveOptions(before, [], mine));
        });
    },
    [game, me, line, engine, decide, exercise, onLine]
  );

  /** The move that comes next when nobody chooses: the line's, the opening's, or the engine's. */
  const expected = useCallback(
    async (at: BoardGame, forMe: boolean): Promise<string | undefined> => {
      const chosen = line && at.at >= line.from ? line.moves[at.at - line.from] : undefined;
      if (chosen) return chosen;
      if (onLine(at)) return exercise!.moves[at.at];
      const here = fenAt(at);
      const booked = positionIn(bookRef.current, here);
      const san = forMe ? booked?.mine[0] : usualReply(booked?.replies ?? []);
      if (san) return san;
      if (!forMe && !at.moves.slice(0, at.at).some((m) => m.off)) return undefined;
      return (await engine.analyse(here))[0]?.san;
    },
    [line, exercise, engine, onLine]
  );

  // A line the engine cut short is searched on while its first moves are played
  useEffect(() => {
    if (!line || !exercise || !line.engine) return;
    let current = true;
    const start = fenAt(game, line.from);
    engine
      .lineOn(start, line.moves)
      .then((moves) => {
        if (current && moves.length > line.moves.length) setLine((l) => (l === line ? { from: l.from, moves: moves.slice(0, LINE_SHOWN) } : l));
      })
      .catch(() => {
        // the line stays as short as it is
      });
    return () => {
      current = false;
    };
    // The moves before the line are the same as long as it is shown
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [line, engine, exercise]);

  // The opponent answers, a moment after your move
  useEffect(() => {
    if (!exercise || !atEnd || over || myTurn || slipped || done || busy) return;
    // A move that could not be judged waits for you; the moves the line starts with do not
    if (last?.mine && !last.mark && game.at > exercise.start) return;
    const turn = turnRef.current;
    timerRef.current = window.setTimeout(async () => {
      try {
        const san = await expected(game, false);
        if (turn !== turnRef.current) return;
        const answered = san ? play(game, san, me) : null;
        if (answered) setGame(answered);
        else setDone(true);
      } catch {
        if (turn === turnRef.current) setDone(true);
      }
    }, REPLY_MS);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [exercise, game, atEnd, over, myTurn, slipped, done, busy, last, me, expected]);

  // Your turn: the clock starts, and the engine looks at the position before it is asked
  useEffect(() => {
    if (!myTurn) return;
    askedAtRef.current = Date.now();
    engine.lookAhead(fen);
  }, [myTurn, fen, engine]);

  const before = placeBefore(game, me);
  const backTo = before !== null && before >= (exercise?.start ?? 0) ? before : null;
  const back = useCallback(() => {
    if (backTo === null) return;
    stop();
    setOptions(null);
    setDone(false);
    if (slipped) setLine(null);
    setGame((g) => ({ ...g, at: backTo }));
  }, [backTo, slipped]);

  const forward = useCallback(async () => {
    if (!exercise || busy || over) return;
    if (!atEnd) {
      setGame((g) => ({ ...g, at: g.at + 1 }));
      return;
    }
    stop();
    setDone(false);
    const turn = turnRef.current;
    setBusy('hint');
    try {
      // Past the end of the line the engine plays on
      const san = done ? (await engine.analyse(fen))[0]?.san : await expected(game, myTurn);
      if (turn !== turnRef.current) return;
      setBusy(null);
      if (!san) return;
      if (!myTurn) {
        const answered = play(game, san, me);
        if (answered) setGame(done ? noted(answered, answered.at - 1, { off: true }) : answered);
        return;
      }
      // Shown, not found
      if (!line) decide(fen, true, san, true);
      const made = play(game, san, me);
      if (made) {
        const index = made.at - 1;
        const top = engine.peek(fen);
        setOptions(null);
        setGame(noted(made, index, { mark: top?.some((m) => m.san === san) ? markMove({ fen, san, top }) : 'best' }));
      }
    } catch {
      if (turn === turnRef.current) setBusy(null);
    }
  }, [exercise, busy, over, atEnd, done, expected, game, myTurn, me, decide, fen, engine, line]);

  const hint = useCallback(async () => {
    if (options) {
      setOptions(null);
      return;
    }
    if (!myTurn || busy) return;
    const booked = positionIn(bookRef.current, fen);
    const mine = booked?.mine ?? [];
    const previous = last && { to: last.to, captured: last.captured };
    const turn = turnRef.current;
    setBusy('hint');
    let top = engine.peek(fen);
    if (!top) top = await engine.analyse(fen).catch(() => []);
    if (turn !== turnRef.current) return;
    setBusy(null);
    hintedRef.current.add(canonicalFenKey(fen));
    setOptions(moveOptions(fen, top, mine, previous, TOP_MOVES));
  }, [options, myTurn, busy, fen, last, engine]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement)?.closest?.('select, input, textarea')) return;
      if (e.key === 'ArrowLeft') back();
      else if (e.key === 'ArrowRight') void forward();
      else if (e.key === 'h') void hint();
      else if (e.key === 'n') next();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [back, forward, hint, next]);

  // ---- What the board shows ---------------------------------------------------------------------------

  const arrows: BoardArrow[] = options
    ? options.map((o, k) => ({ from: o.from, to: o.to, color: MARKS[o.mark].color, label: String(k + 1) }))
    : [];
  if (slipped && line) {
    try {
      const reply = new Chess(fen).move(line.moves[0]);
      arrows.push({ from: reply.from, to: reply.to, color: 'red' });
    } catch {
      // the line has moved on
    }
  }
  /** Your last move, still marked while the opponent's answer to it stands. */
  const mineShown = last?.mine ? last : game.moves[game.at - 2];
  const badge = mineShown?.mine && mineShown.mark && !options ? { square: mineShown.to, sign: MARKS[mineShown.mark].sign, color: MARKS[mineShown.mark].color } : null;
  const badgeStands = badge && (last?.mine || last?.to !== badge.square);

  const learned = useMemo(() => {
    if (openingId === MISTAKES) return beatenNow / Math.max(1, rematchPool().length);
    const now = Date.now();
    const all = [...cards.values()];
    return all.length ? all.filter((c) => isKnown(c, now)).length / all.length : 0;
  }, [openingId, cards, beatenNow]);

  const button = 'flex h-14 flex-1 items-center justify-center rounded-xl transition-colors disabled:opacity-30';
  const quiet = `${button} bg-slate-900 text-slate-100 hover:bg-slate-800`;
  const lit = `${button} bg-brass-400 text-ink hover:bg-brass-300`;
  const phase = !exercise || !ready ? 'loading' : slipped ? 'slipped' : done || over ? 'done' : busy ? 'busy' : myTurn ? 'yours' : 'theirs';

  return (
    <div
      data-view="train"
      data-phase={phase}
      data-line={exercise?.id}
      className="mx-auto flex w-full max-w-[min(100%,calc(100dvh-12rem))] flex-1 flex-col sm:justify-center"
    >
      <div className="flex h-14 items-center justify-between gap-2 px-3 sm:px-0">
        <select
          aria-label="Opening"
          data-field="opening"
          value={openingId}
          onChange={(e) => {
            try {
              window.localStorage.setItem(OPENING_KEY, e.target.value);
            } catch {
              // the choice still holds for this visit
            }
            setOpeningId(e.target.value);
          }}
          className="h-11 min-w-0 max-w-[16rem] cursor-pointer rounded-lg bg-transparent pr-2 text-lg font-bold text-slate-50 [&_*]:bg-slate-900 [&_*]:text-base [&_*]:font-normal"
        >
          <optgroup label="White">
            {boardOpenings.filter((o) => o.color === 'w').map((o) => (
              <option key={o.id} value={o.id}>{`White · ${o.name}`}</option>
            ))}
          </optgroup>
          <optgroup label="Black">
            {boardOpenings.filter((o) => o.color === 'b').map((o) => (
              <option key={o.id} value={o.id}>{`Black · ${o.name}`}</option>
            ))}
          </optgroup>
          <optgroup label="My games">
            <option value={MISTAKES}>My mistakes</option>
          </optgroup>
        </select>
        {menu}
      </div>

      <div className="h-1 w-full overflow-hidden bg-slate-800 sm:rounded-full" role="progressbar" aria-label="Learned" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(learned * 100)}>
        <div className="h-full bg-emerald-500 transition-[width] duration-500" style={{ width: `${learned * 100}%` }} />
      </div>

      <div className="trainer-board mt-1 sm:mt-3">
        <Chessboard
          board={rules.getBoard()}
          position={position}
          orientation={me}
          lastMove={last ? { from: last.from as Square, to: last.to as Square } : null}
          interactive={myTurn && !busy}
          getLegalMovesForSquare={(square) => rules.getLegalMovesForSquare(square)}
          onMove={(move) => playMine(move, options?.find((o) => o.from === move.from && o.to === move.to))}
          onSquarePick={slipped ? back : undefined}
          arrows={arrows}
          maxArrows={TOP_MOVES}
          badge={badgeStands ? badge : null}
        />
      </div>

      <div className="flex h-14 items-center gap-1.5 overflow-x-auto px-2 sm:px-0" data-strip={options ? 'options' : line ? 'line' : 'empty'}>
        {options
          ? options.map((o, k) => (
              <button
                key={o.san}
                type="button"
                data-option={o.san}
                data-mark={o.mark}
                aria-label={`${k + 1}. ${o.san}, ${MARKS[o.mark].name}`}
                onClick={() => (myTurn ? playMine(o.san, o) : back())}
                className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-lg px-2 text-base font-bold text-white"
                style={{ backgroundColor: MARKS[o.mark].color }}
              >
                <span className="text-sm opacity-90">{MARKS[o.mark].sign}</span>
                {o.san}
              </button>
            ))
          : line?.moves.slice(0, LINE_SHOWN).map((san, k) => (
              <span
                key={`${k}-${san}`}
                data-line-move={san}
                className={`whitespace-nowrap rounded px-1.5 py-1 text-base font-semibold ${line.from + k < game.at ? 'text-slate-50' : 'text-slate-500'}`}
              >
                {san}
              </span>
            ))}
      </div>

      <div className="flex gap-2 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-0">
        <button type="button" aria-label="Back" data-action="back" onClick={back} disabled={backTo === null} className={slipped ? lit : quiet}>
          <ChevronLeft className="h-8 w-8" />
        </button>
        <button type="button" aria-label="Forward" data-action="forward" onClick={() => void forward()} disabled={!exercise || over} className={quiet}>
          <ChevronRight className="h-8 w-8" />
        </button>
        <button
          type="button"
          aria-label="Hint"
          aria-pressed={!!options}
          data-action="hint"
          onClick={() => void hint()}
          disabled={!myTurn && !options}
          className={`${quiet} ${options ? 'ring-2 ring-inset ring-brass-400' : ''}`}
        >
          <Lightbulb className={`h-7 w-7 ${busy === 'hint' ? 'animate-pulse text-brass-300' : ''}`} />
        </button>
        <button type="button" aria-label="Next" data-action="next" onClick={next} className={done || over ? lit : quiet}>
          <SkipForward className="h-7 w-7" />
        </button>
      </div>
    </div>
  );
};

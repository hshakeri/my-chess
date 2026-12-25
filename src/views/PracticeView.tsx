import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { Chessboard, type BoardArrow } from '../components/Chessboard';
import { RulesEngine } from '../engine/rules';
import { enumerateDecisions, plyLabel } from '../curriculum/builder';
import { CardService } from '../services/cards';
import { gradeSolve, logTacticSession, readTacticSessions, readTacticStates, recordSolve, type TacticGrade } from '../services/tacticsDeck';
import {
  HABITS,
  SET_SIZE,
  beaten,
  logRematch,
  pickSet,
  practiceDays,
  practiceWeek,
  readRematchLog,
  readSetProgress,
  rematchPool,
  writeSetProgress,
  type RematchKind,
  type RematchPosition,
  type SetProgress,
} from '../services/rematch';
import { clearSearch, getNewGames, onSearch, readFound, searchState } from '../services/recentMistakes';
import { readCctLog } from '../services/cctLog';
import { dueIdeas } from '../services/ideaCards';
import { readSessionDoneAt, todayRoutine, type TodayKey } from '../services/today';
import { allCurriculumLessons } from '../curriculum';
import type { Square } from '../types/chess';
import type { SparRequest } from '../services/sparLog';
import { WarmupPanel } from './WarmupPanel';
import { TacticsDeckPanel } from './TacticsDeckPanel';
import { PlanReviewPanel } from './PlanReviewPanel';

/** The opponent's move arrives after this long, and the punishment of a repeated mistake after that. */
const ARRIVE_MS = 550;
const PUNISH_MS = 600;

type Phase = 'arriving' | 'think' | 'wrong' | 'solved' | 'done';
type Results = SetProgress['results'];

interface PracticeViewProps {
  pool?: RematchPosition[];
  /** Open the Lessons tab, with today's review session started. */
  onReviewSession?: () => void;
  onOpenLessons?: () => void;
  onPlayWithChecks?: () => void;
  onSpar?: (request: SparRequest) => void;
}

const longDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const shortDate = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const who = (p: RematchPosition) => p.opponent ?? 'Your opponent';

/** Rate the position where it also lives: the drill's review card, or the tactics deck. */
async function rateElsewhere(p: RematchPosition, won: boolean, san: string, ms: number, hinted: boolean): Promise<void> {
  if (p.tactic) {
    recordSolve(readTacticStates(), p.tactic.id, won, ms);
    return;
  }
  if (!p.lesson) return;
  try {
    const [card] = await CardService.ensureCards(enumerateDecisions(p.lesson));
    if (!card) return;
    const now = Date.now();
    const rating = CardService.inferRating({
      wrongFirstTry: !won,
      hintLevel: hinted ? 1 : 0,
      responseMs: ms,
      meanMs: card.responseStats?.meanMs ?? 0,
      state: card.state,
      retrievability: CardService.retrievability(card, now),
      reps: card.reps,
    });
    await CardService.review(card.id, rating, {
      now,
      responseMs: ms,
      hintLevel: hinted ? 1 : 0,
      wrongSan: won ? undefined : san,
      lessonId: p.lesson.id,
      sessionId: 'rematch',
    });
  } catch (err) {
    console.warn('Could not rate the review card:', err);
  }
}

const Score: React.FC<{ you: number; past: number; pastLabel: string }> = ({ you, past, pastLabel }) => (
  <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-x-3 lg:grid-cols-[auto_auto_1fr] lg:gap-x-8" data-score={`${you}-${past}`}>
    <div className="flex items-end gap-2 lg:block">
      <div key={`you-${you}`} className="poster score-pop text-5xl text-brass-400 lg:text-[8.5rem]">
        {you}
      </div>
      <div className="pb-0.5 text-sm font-semibold text-slate-100 lg:mt-2 lg:text-base">You today</div>
    </div>
    <div className="poster pb-1 text-2xl text-slate-600 lg:pb-14 lg:text-5xl" aria-hidden="true">
      :
    </div>
    <div className="flex flex-row-reverse items-end gap-2 text-right lg:block lg:text-left">
      <div key={`past-${past}`} className="poster score-pop text-5xl text-slate-400 lg:text-[8.5rem]">
        {past}
      </div>
      <div className="pb-0.5 text-sm text-slate-300 lg:mt-2 lg:text-base">{pastLabel}</div>
    </div>
  </div>
);

const Pips: React.FC<{ total: number; results: Results; index: number }> = ({ total, results, index }) => (
  <ol className="flex gap-1.5" aria-label={`Position ${Math.min(index + 1, total)} of ${total}`}>
    {Array.from({ length: total }, (_, k) => {
      const r = results[k];
      return (
        <li
          key={k}
          data-pip={r ? (r.won ? 'won' : 'lost') : k === index ? 'now' : 'left'}
          className={`h-2 flex-1 rounded-full ${r ? (r.won ? 'bg-brass-400' : 'bg-rose-500') : k === index ? 'bg-slate-300' : 'bg-slate-800'}`}
        />
      );
    })}
  </ol>
);

/** The pool, read again when a search through new games ends. */
function usePool(given?: RematchPosition[]): RematchPosition[] {
  const [pool, setPool] = useState(() => given ?? rematchPool());
  useEffect(() => {
    if (given) return;
    return onSearch(() => {
      if (searchState().step === 'done') setPool(rematchPool());
    });
  }, [given]);
  return given ?? pool;
}

export const PracticeView: React.FC<PracticeViewProps> = ({ pool: givenPool, onReviewSession, onOpenLessons, onPlayWithChecks, onSpar }) => {
  const pool = usePool(givenPool);
  const [{ set, resumed }, setSet] = useState(() => {
    const now = Date.now();
    const saved = readSetProgress(pool, now);
    return saved ? { set: saved.set, resumed: saved.results } : { set: pickSet(pool, readRematchLog(), now), resumed: [] as Results };
  });
  const [results, setResults] = useState<Results>(resumed);
  const [index, setIndex] = useState(resumed.length);
  const [phase, setPhase] = useState<Phase>(set.length ? 'arriving' : 'done');
  const [attempt, setAttempt] = useState<{ san: string; first: boolean; shown?: boolean } | null>(null);
  const [hinted, setHinted] = useState(false);
  const [arrows, setArrows] = useState<BoardArrow[]>([]);
  const [panel, setPanel] = useState<'warmup' | 'tactics' | 'plans' | null>(null);
  const [, redraw] = useState(0);
  const rules = useRef(new RulesEngine(set[index]?.fenBefore));
  const startedAt = useRef(0);
  const timers = useRef<number[]>([]);
  const grades = useRef<Array<{ grade: TacticGrade; ms: number }>>([]);
  const mainAction = useRef<HTMLButtonElement>(null);

  const p = set[index];
  const decided = results.length > index;

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  const clearTimers = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  }, []);
  useEffect(() => clearTimers, [clearTimers]);

  // Each position opens a move early: the opponent's move is seen being played, as in the game
  useEffect(() => {
    if (!p || phase !== 'arriving') return;
    rules.current = new RulesEngine(p.fenBefore);
    setAttempt(null);
    setHinted(false);
    setArrows([]);
    redraw((k) => k + 1);
    const id = window.setTimeout(() => {
      rules.current.makeMove(p.lastSan);
      startedAt.current = Date.now();
      setPhase('think');
    }, ARRIVE_MS);
    return () => window.clearTimeout(id);
  }, [p, phase]);

  // Enter goes on after an answer
  useEffect(() => {
    if (phase === 'solved' || phase === 'wrong' || phase === 'done') mainAction.current?.focus({ preventScroll: true });
  }, [phase]);

  const decide = (won: boolean, san: string) => {
    const ms = Date.now() - startedAt.current;
    const next = [...results, { won, san }];
    setResults(next);
    writeSetProgress(set, next, Date.now());
    logRematch({ at: Date.now(), id: p.id, won, san, ms });
    if (p.tactic) grades.current.push({ grade: gradeSolve(won, ms), ms });
    void rateElsewhere(p, won, san, ms, hinted);
  };

  const onMove = (move: { from: Square; to: Square; promotion?: 'q' | 'r' | 'b' | 'n' }) => {
    if (phase !== 'think' || !p) return;
    const made = rules.current.makeMove(move);
    if (!made.success) return;
    const san = made.moveRecord!.san;
    const first = !decided;
    const right = p.answers.includes(san);
    if (first) decide(right, san);
    setAttempt({ san, first });
    setPhase(right ? 'solved' : 'wrong');
    if (!right && san === p.playedSan && p.refutation) {
      const reply = p.refutation;
      later(() => {
        const answer = rules.current.makeMove(reply);
        if (answer.success) {
          const uci = answer.moveRecord!.uci;
          setArrows([{ from: uci.slice(0, 2), to: uci.slice(2, 4), color: 'red' }]);
        }
      }, PUNISH_MS);
    }
  };

  const backToPosition = () => {
    clearTimers();
    rules.current = new RulesEngine(p.fenBefore);
    rules.current.makeMove(p.lastSan);
    setArrows([]);
  };

  const tryAgain = () => {
    backToPosition();
    setAttempt(null);
    setPhase('think');
  };

  const showAnswer = () => {
    backToPosition();
    rules.current.makeMove(p.answers[0]);
    setAttempt({ san: p.answers[0], first: false, shown: true });
    setPhase('solved');
  };

  const goOn = () => {
    clearTimers();
    if (index + 1 < set.length) {
      setIndex(index + 1);
      setPhase('arriving');
      return;
    }
    if (grades.current.length) {
      const count = (g: TacticGrade) => grades.current.filter((x) => x.grade === g).length;
      logTacticSession({ at: Date.now(), good: count('good'), hard: count('hard'), again: count('again'), ms: grades.current.reduce((a, x) => a + x.ms, 0) });
      grades.current = [];
    }
    setPhase('done');
  };

  const anotherSet = () => {
    clearTimers();
    const next = pickSet(pool, readRematchLog(), Date.now());
    writeSetProgress(next, [], Date.now());
    setSet({ set: next, resumed: [] });
    setResults([]);
    setIndex(0);
    setPhase('arriving');
  };

  const you = results.filter((r) => r.won).length;
  const past = results.length - you;
  const record = useMemo(() => {
    const log = readRematchLog();
    return { beaten: beaten(pool, log), week: practiceWeek(practiceDays(), Date.now()), first: log.length === 0 };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool, results, phase, panel]);

  // What else has been done today (each trainer keeps its own log)
  const doneToday = useMemo(() => {
    const steps = todayRoutine({
      now: Date.now(),
      cct: readCctLog(),
      tacticSessions: readTacticSessions(),
      dueCards: 1,
      plansDue: dueIdeas(allCurriculumLessons).length,
      sessionDoneAt: readSessionDoneAt(),
    });
    return new Set<TodayKey>(steps.filter((x) => x.done).map((x) => x.key));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panel, phase]);

  const history = rules.current.getHistory();
  const lastUci = history[history.length - 1]?.uci;
  const lastMove = lastUci ? { from: lastUci.slice(0, 2) as Square, to: lastUci.slice(2, 4) as Square } : null;

  /** The habit behind most of this set's misses. */
  const costliest = useMemo(() => {
    const misses = new Map<string, { kind: RematchKind; n: number }>();
    results.forEach((r, k) => {
      if (r.won || !set[k]) return;
      const { habit } = HABITS[set[k].kind];
      misses.set(habit, { kind: set[k].kind, n: (misses.get(habit)?.n ?? 0) + 1 });
    });
    return [...misses.values()].sort((a, b) => b.n - a.n)[0];
  }, [results, set]);

  return (
    <div className="practice-view mx-auto w-full max-w-6xl" data-view="practice" data-phase={phase}>
      {panel === 'warmup' && <WarmupPanel onClose={() => setPanel(null)} />}
      {panel === 'tactics' && <TacticsDeckPanel onClose={() => setPanel(null)} onSpar={onSpar} />}
      {panel === 'plans' && <PlanReviewPanel onClose={() => setPanel(null)} />}

      {phase === 'done' ? (
        <SetDone
          set={set}
          results={results}
          you={you}
          past={past}
          costliest={costliest}
          mainAction={mainAction}
          onAnother={anotherSet}
          onPlay={onPlayWithChecks}
        />
      ) : (
        p && (
          <div className="grid gap-x-10 gap-y-3 lg:grid-cols-[minmax(0,1fr)_23rem] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-y-10" data-rematch={p.id} data-kind={p.kind}>
            <div className="space-y-3 lg:col-start-2 lg:row-start-1 lg:space-y-6">
              <Score you={you} past={past} pastLabel={`You, ${shortDate(p.date)}`} />
              <Pips total={set.length} results={results} index={index} />
            </div>

            <div className="practice-board flex justify-center lg:col-start-1 lg:row-span-2 lg:row-start-1">
              <Chessboard
                board={rules.current.getBoard()}
                position={rules.current.getPosition()}
                orientation={p.color}
                lastMove={lastMove}
                interactive={phase === 'think'}
                onMove={onMove}
                getLegalMovesForSquare={(sq) => rules.current.getLegalMovesForSquare(sq)}
                arrows={arrows}
              />
            </div>

            <div className="lg:col-start-2 lg:row-start-2 lg:min-h-[17rem]" aria-live="polite">
              {(phase === 'arriving' || phase === 'think') && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <h1 className="text-xl font-bold leading-snug text-slate-50 lg:text-2xl">
                      {decided ? 'Look again. What was better?' : `${who(p)} played ${p.lastLabel}. Your move.`}
                    </h1>
                    <p className="text-base leading-relaxed text-slate-300">
                      {hinted
                        ? p.question
                        : record.first
                        ? 'You reached this position in a real game and got it wrong. Find a better move and the point is yours.'
                        : `You had ${p.color === 'w' ? 'White' : 'Black'} in this game, and got this one wrong.`}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {!hinted && (
                      <button type="button" data-action="rematch-hint" onClick={() => setHinted(true)} disabled={phase !== 'think'} className="btn-quiet">
                        Give me a hint
                      </button>
                    )}
                    {decided && (
                      <button type="button" data-action="rematch-show" onClick={showAnswer} disabled={phase !== 'think'} className="btn-quiet">
                        Show me
                      </button>
                    )}
                  </div>
                </div>
              )}

              {phase === 'wrong' && attempt && (
                <div className="space-y-4" data-feedback="wrong">
                  <div className="space-y-1.5">
                    <h1 className="flex items-center gap-2 text-xl font-bold text-rose-300 lg:text-2xl">
                      <X className="h-6 w-6 shrink-0" strokeWidth={3} />
                      {attempt.san === p.playedSan ? 'Same move as last time' : `Not ${attempt.san}`}
                    </h1>
                    <p className="text-base leading-relaxed text-slate-200">{p.wrong(attempt.san)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button ref={mainAction} type="button" data-action="rematch-retry" onClick={tryAgain} className="btn-primary flex-1">
                      Try again
                    </button>
                    <button type="button" data-action="rematch-show" onClick={showAnswer} className="btn-quiet">
                      Show me
                    </button>
                  </div>
                </div>
              )}

              {phase === 'solved' && attempt && (
                <div className="space-y-4" data-feedback="correct">
                  <div className="space-y-1.5">
                    <h1 className="flex items-center gap-2 text-xl font-bold text-emerald-300 lg:text-2xl">
                      {!attempt.shown && <Check className="h-6 w-6 shrink-0" strokeWidth={3} />}
                      {attempt.shown ? `The move is ${attempt.san}` : attempt.first ? `${attempt.san}. Your point.` : `${attempt.san}. There it is.`}
                    </h1>
                    <p className="text-base leading-relaxed text-slate-200">{p.right}</p>
                    {p.url && (
                      <a href={p.url} target="_blank" rel="noreferrer" className="inline-block text-sm text-slate-400 underline underline-offset-4 hover:text-slate-100">
                        The game, {longDate(p.date)}
                      </a>
                    )}
                  </div>
                  <button ref={mainAction} type="button" data-action="rematch-next" onClick={goOn} className="btn-primary w-full">
                    {index + 1 < set.length ? 'Next position' : 'See the score'}
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )
      )}

      <div className="mt-10 grid gap-x-10 gap-y-8 border-t border-slate-800 pt-8 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_23rem]">
        <section data-section="today" data-done={doneToday.size}>
          <h2 className="text-lg font-bold text-slate-50">When you have longer</h2>
          <ul className="mt-2 divide-y divide-slate-800">
            {(
              [
                { key: 'cards', name: 'Your openings', text: 'The moves of your lines that are due, one position at a time.', time: '5 min', go: onReviewSession },
                { key: 'game', name: 'A game against Maia', text: 'It plays like a person, and you answer two questions before each move.', time: '15 min', go: onPlayWithChecks },
                { key: 'tactics', name: 'Ten tactics against the clock', text: 'Positions right after a mistake in your games, yours or theirs.', time: '3 min', go: () => setPanel('tactics') },
                { key: 'warmup', name: 'Warm-up', text: 'Quick questions about what attacks what, on boards from your games.', time: '2 min', go: () => setPanel('warmup') },
                { key: 'plans', name: 'Opening plans', text: 'Where a line ends, and what you do next.', time: '3 min', go: () => setPanel('plans') },
                { key: 'lesson', name: 'A lesson', text: 'Play through an opening against the replies you really meet.', time: '10 min', go: onOpenLessons },
              ] as Array<{ key: TodayKey | 'lesson'; name: string; text: string; time: string; go?: () => void }>
            ).map((row) => {
              const done = row.key !== 'lesson' && doneToday.has(row.key);
              return (
                <li key={row.key}>
                  <button
                    type="button"
                    data-today={row.key}
                    data-done={done}
                    onClick={row.go}
                    className="group flex w-full items-baseline gap-4 rounded-md px-2 py-3 text-left transition-colors hover:bg-slate-900"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-semibold text-slate-100 group-hover:text-brass-300">{row.name}</span>
                      <span className="block text-sm text-slate-400">{row.text}</span>
                    </span>
                    <span className={`shrink-0 text-sm tabular-nums ${done ? 'font-semibold text-emerald-300' : 'text-slate-400'}`}>{done ? 'Done today' : row.time}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="space-y-8" data-section="record">
          <div>
            <h2 className="text-lg font-bold text-slate-50">Old mistakes beaten</h2>
            <p className="poster mt-3 text-6xl text-slate-50" data-beaten={record.beaten}>
              {record.beaten}
              <span className="text-3xl text-slate-400"> of {pool.length}</span>
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
              <div className="h-full rounded-full bg-brass-400 transition-[width] duration-500" style={{ width: `${(100 * record.beaten) / Math.max(1, pool.length)}%` }} />
            </div>
            <p className="mt-2 text-sm text-slate-400">Every one is from a game you played. Win a position and it comes back later, to check that it stuck.</p>
            <NewGames onPlay={anotherSet} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-50">This week</h2>
            <ol className="mt-3 grid grid-cols-7 gap-1.5" data-week={record.week.filter((d) => d.done).length}>
              {record.week.map((d) => (
                <li key={d.day} className="text-center">
                  <div
                    className={`mx-auto grid h-9 w-9 place-items-center rounded-full ${
                      d.done ? 'bg-brass-400 text-ink' : d.today ? 'ring-2 ring-inset ring-brass-400' : d.future ? 'ring-1 ring-inset ring-slate-800' : 'bg-slate-900'
                    }`}
                  >
                    {d.done && <Check className="h-5 w-5" strokeWidth={3} aria-label="practised" />}
                  </div>
                  <span className={`mt-1 block text-xs ${d.today ? 'font-bold text-slate-100' : 'text-slate-400'}`}>
                    {new Date(d.day).toLocaleDateString('en-GB', { weekday: 'short' })}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>
    </div>
  );
};

/** How recent the positions are, and the button that reads the games since. */
const NewGames: React.FC<{ onPlay: () => void }> = ({ onPlay }) => {
  const state = useSyncExternalStore(onSearch, searchState);
  const through = longDate(new Date(readFound().through).toISOString().slice(0, 10));
  const busy = state.step === 'syncing' || state.step === 'searching';
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  const text =
    state.step === 'syncing'
      ? 'Reading your new games from Chess.com.'
      : state.step === 'searching'
      ? `Stockfish is looking through your new games${state.games ? `, ${state.game} of ${state.games}` : ''}. You can keep playing.`
      : state.step === 'failed'
      ? `That did not work. ${state.message}`
      : state.step === 'done' && state.games === 0
      ? `No new games since ${through}.`
      : state.step === 'done'
      ? `${plural(state.games, 'new game', 'new games')} read. ${state.found ? `${plural(state.found, 'position', 'positions')} added.` : 'No clear mistake to play again.'}`
      : `Your games up to ${through} are in here.`;
  return (
    <div className="mt-5 space-y-3" data-section="new-games" data-step={state.step}>
      <p className="text-sm text-slate-300" aria-live="polite">
        {text}
      </p>
      {state.step === 'done' && state.found > 0 ? (
        <button
          type="button"
          data-action="play-new"
          onClick={() => {
            onPlay();
            clearSearch();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="btn-quiet"
        >
          Play a set with the new ones
        </button>
      ) : (
        <button type="button" data-action="get-new-games" onClick={() => void getNewGames()} disabled={busy} className="btn-quiet">
          {state.step === 'failed' ? 'Try again' : 'Get my new games'}
        </button>
      )}
    </div>
  );
};

const SetDone: React.FC<{
  set: RematchPosition[];
  results: Results;
  you: number;
  past: number;
  costliest?: { kind: RematchKind; n: number };
  mainAction: React.RefObject<HTMLButtonElement>;
  onAnother: () => void;
  onPlay?: () => void;
}> = ({ set, results, you, past, costliest, mainAction, onAnother, onPlay }) => {
  const verdict = you > past ? 'You win the set.' : you === past ? 'A draw.' : 'The old you holds on.';
  return (
    <div className="grid gap-x-14 gap-y-8 lg:grid-cols-[23rem_minmax(0,1fr)]" data-section="set-done">
      <div className="space-y-6">
        <h1 className="poster text-5xl text-slate-50 lg:text-6xl">{verdict}</h1>
        <Score you={you} past={past} pastLabel="You, back then" />
        <p className="text-base leading-relaxed text-slate-300">
          {past === 0
            ? 'All of them. They come back in a few days, to check that it stuck.'
            : `${past === 1 ? 'The one you missed is' : `The ${past} you missed are`} back tomorrow.`}
          {costliest &&
            ` ${HABITS[costliest.kind].habit} Over all your games, doing that every time would be worth ${HABITS[costliest.kind].rating} rating points.`}
        </p>
        <div className="flex flex-wrap gap-2">
          <button ref={mainAction} type="button" data-action="rematch-another" onClick={onAnother} className="btn-primary flex-1">
            Another {SET_SIZE}
          </button>
          {onPlay && (
            <button type="button" data-action="rematch-play" onClick={onPlay} className="btn-quiet">
              Play a game
            </button>
          )}
        </div>
      </div>
      <ol className="divide-y divide-slate-800 self-start border-y border-slate-800">
        {set.map((p, k) => {
          const r = results[k];
          return (
            <li key={p.id} className="flex items-center gap-4 py-3" data-set-row={r?.won ? 'won' : 'lost'}>
              {r?.won ? <Check className="h-5 w-5 shrink-0 text-emerald-300" strokeWidth={3} aria-label="Won" /> : <X className="h-5 w-5 shrink-0 text-rose-400" strokeWidth={3} aria-label="Lost" />}
              <span className="min-w-0 flex-1">
                <span className="block text-base font-semibold text-slate-100">
                  {plyLabel(p.fen, 0, p.answers[0])} <span className="font-normal text-slate-400">instead of {p.playedSan}</span>
                </span>
                <span className="block truncate text-sm text-slate-400">
                  {p.opponent ? `vs ${p.opponent}, ` : ''}
                  {longDate(p.date)}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Chess } from 'chess.js';
import {
  Lightbulb,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  MessageSquare,
  Library,
  Target,
} from 'lucide-react';
import {
  allCurriculumLessons,
  curriculumCourses,
  scandinavianRefutationDrill,
} from '../curriculum';
import { positionKey, enumerateDecisions, chooseOpponentReply, DecisionSpec } from '../curriculum/builder';
import { lessonFromDecision } from '../curriculum/factories';
import { patternPath, patternGroupOf, inPatternOrder } from '../curriculum/patternPath';
import { isGameDrill, drillSetOf } from '../curriculum/gameDrills';
import { CurriculumLesson, CurriculumMove, CurriculumExercise } from '../types/curriculum';
import { Chessboard, BoardArrow, BoardHighlight } from '../components/Chessboard';
import { MoveTree } from '../components/MoveTree';
import { RulesEngine } from '../engine/rules';
import { Square, ChessPosition } from '../types/chess';
import { StoredCard } from '../types/db';
import { CardService, CardRating } from '../services/cards';
import { canonicalFenKey } from '../services/fenKey';
import { buildQueue, isGameCard, LearningSteps } from '../services/sessionQueue';
import { questionBeforeDecision, type MicroQuestion } from '../services/microQuestions';
import { logCct, readGateEnabled, writeGateEnabled } from '../services/cctLog';
import { writeSessionDoneAt } from '../services/today';
import { BoardQuestion, isRight, questionSquareStyles, type QuestionAnswer, type QuestionStatus } from '../components/BoardQuestion';
import { WarmupPanel } from './WarmupPanel';
import { SpeedRunPanel, SPEED_MIN_MOVES, speedMoves } from './SpeedRunPanel';
import { ProgressPanel } from './ProgressPanel';
import { PlanReviewPanel } from './PlanReviewPanel';
import { TacticsDeckPanel } from './TacticsDeckPanel';
import { dueIdeas } from '../services/ideaCards';
import { exerciseCode, exercisesToPractise, isCardMastered, isLessonMastered, lessonCode, liveLessonIds } from '../curriculum/itemCodes';
import type { SparRequest } from '../services/sparLog';
import type { HumanElo } from '../types/engine';

type LessonPhase = 'line' | 'exercises' | 'complete';

interface RunStats {
  mistakes: number;
  hintLevel: number; // highest hint level used in this run
  decisions: number;
}

interface LessonsViewProps {
  /** Lesson to open first (e.g. handed over from Diagnostics). */
  initialLessonId?: string;
  /** A lesson built on the fly (a repertoire line or a deviation drill) to open first. */
  initialLesson?: CurriculumLesson;
  /** Start today's review session as soon as its cards are ready. */
  startReview?: boolean;
  /** Play the lesson's last position on against Maia on the Play tab (CL-6). */
  onSpar?: (request: SparRequest) => void;
  /** Told the id of the lesson on screen whenever it changes (the URL hash follows it, DC-5). */
  onLessonChange?: (lessonId: string) => void;
}

/** One scheduled decision of the current run, for the review log under the board. */
interface ReviewLogEntry {
  key: string;
  rating: CardRating;
  responseMs: number;
  dueIn: string;
}

/** Today's session: due cards presented one position at a time, failed ones resurfacing within minutes. */
interface ReviewSession {
  id: string;
  cards: StoredCard[];
  index: number;
  completed: number;
  ratings: Record<CardRating, number>;
  current: StoredCard | null;
  sourceTitle: string | null;
  sourceLessonId: string | null;
}

const RATING_LABELS: Record<CardRating, string> = { again: 'Again', hard: 'Hard', good: 'Good', easy: 'Easy' };
const SESSION_LESSON_PREFIX = 'card-lesson-';
const LEARNING_STEP_WINDOW_MS = 15 * 60 * 1000;

function formatDueIn(ms: number): string {
  const minutes = Math.round(ms / 60000);
  if (minutes < 1) return 'under a minute';
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 36) return `${hours} h`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? '' : 's'}`;
}

/**
 * The line for this walk-through. The first run of a lesson follows the scripted main line (its
 * annotations tell the story); every later run (Restart, Drill point) picks the opponent's replies
 * by their observed frequency so the student meets the replies club players actually give. The
 * prefix before the drill point stays on the main line; after the first chosen alternative the
 * branch continuation is the rest of the line.
 */
function resolveLine(
  lesson: CurriculumLesson,
  startPly: number,
  vary: boolean,
  rng: () => number = Math.random
): CurriculumMove[] {
  if (!vary) return lesson.moves;
  const line: CurriculumMove[] = [];
  // Walk a sequence; when an alternative is chosen, continue walking its continuation (branches can nest)
  const walk = (sequence: CurriculumMove[], firstVariableIndex: number) => {
    for (let i = 0; i < sequence.length; i++) {
      const move = sequence[i];
      if (i >= firstVariableIndex && !move.isUserMove && move.alternatives) {
        const choice = chooseOpponentReply(move, rng);
        if (choice.continuation) {
          line.push({ ply: move.ply, san: choice.san, isUserMove: false, frequency: move.alternatives[choice.san]?.[0]?.frequency });
          walk(choice.continuation, 0);
          return;
        }
      }
      line.push(move);
    }
  };
  walk(lesson.moves, startPly);
  return line;
}

/**
 * The line that runs through `path` (main line, descending into an opponent alternative wherever the
 * path takes one) followed by the rest of that branch; null when the path leaves the lesson tree.
 */
function lineForPath(lesson: CurriculumLesson, path: string[]): CurriculumMove[] | null {
  const line: CurriculumMove[] = [];
  let sequence: CurriculumMove[] = lesson.moves;
  let index = 0;
  for (const san of path) {
    const move = sequence[index];
    if (!move) return null;
    if (move.san === san) {
      line.push(move);
      index += 1;
      continue;
    }
    const branch = !move.isUserMove && move.alternatives ? move.alternatives[san] : undefined;
    if (!branch) return null;
    line.push({ ply: move.ply, san, isUserMove: false, frequency: branch[0]?.frequency });
    sequence = branch;
    index = 0;
  }
  line.push(...sequence.slice(index));
  return line;
}

// Concurrent mounts (React StrictMode mounts twice in development) share one in-flight preparation,
// so the legacy history can never be replayed twice; once it has settled a later mount may run the
// idempotent preparation again.
let prepareCardsPromise: Promise<void> | null = null;
function prepareCardsOnce(specsByLesson: Record<string, DecisionSpec[]>): Promise<void> {
  if (!prepareCardsPromise) {
    prepareCardsPromise = (async () => {
      await CardService.migrateLegacy(specsByLesson);
      await CardService.ensureCards(Object.values(specsByLesson).flat());
    })().finally(() => {
      prepareCardsPromise = null;
    });
  }
  return prepareCardsPromise;
}

const OPPONENT_REPLY_MS = 400;
const ROLLBACK_MS = 450;
const REFUTATION_STEP_MS = 350;
const REFUTATION_HOLD_MS = 700;
// How long a finished line stays on the board (with its last annotation and arrows) before the exercise loads
const LINE_COMPLETE_HOLD_MS = 1600;

const PATTERN_LIBRARY_ID = 'pattern-library';
// The lessons and positions on the mastered list (src/data/mastered.json): out of the other lists, kept here
const MASTERED_ID = 'mastered';

/** An item's code (src/curriculum/itemCodes.ts), the one printed beside it in the book. */
const CodeTag: React.FC<{ code?: string; className?: string }> = ({ code, className = 'bg-slate-800 text-slate-300 border-slate-700' }) =>
  code ? (
    <span data-code={code} title="Its code in the book: on the mastered list, it is left out of the book and the app" className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold border ${className}`}>
      {code}
    </span>
  ) : null;

/** The list a lesson is found in: the mastered ones, the pattern library or the study path. */
const listOf = (lesson: CurriculumLesson): string =>
  isLessonMastered(lesson.id) ? MASTERED_ID : lesson.relevance === 'outside-repertoire' ? PATTERN_LIBRARY_ID : 'all';

function cleanSan(san: string): string {
  return san.replace(/[!?+#]/g, '');
}

/** A generic, answer-free theme when the author did not write one. */
function autoTheme(move: CurriculumMove): string {
  const san = move.san;
  if (san === 'O-O' || san === 'O-O-O') return 'King safety: get the king out of the centre before the fight starts.';
  if (san.includes('#')) return 'There is a checkmate available. Look at every check.';
  if (san.includes('+')) return 'Look for a check that gains time or material.';
  if (san.includes('x')) return 'A capture is available. Count attackers and defenders first.';
  if (/^[a-h]/.test(san)) return 'A pawn move: fight for the centre or kick an enemy piece.';
  return 'Develop a piece toward the centre or create a direct threat.';
}

function sideName(turn: 'w' | 'b'): string {
  return turn === 'w' ? 'White' : 'Black';
}

export const LessonsView: React.FC<LessonsViewProps> = ({ initialLessonId, initialLesson, startReview, onSpar, onLessonChange }) => {
  const resolveInitialLesson = (): CurriculumLesson => {
    if (initialLesson) return initialLesson;
    const requested = initialLessonId ? allCurriculumLessons.find((l) => l.id === initialLessonId) : undefined;
    // With the first lesson mastered, the next one of the study path
    const path = inPatternOrder(allCurriculumLessons.filter((l) => l.relevance !== 'outside-repertoire' && !isGameDrill(l.id)));
    const first = [scandinavianRefutationDrill, ...path, ...allCurriculumLessons].find((l) => l && !isLessonMastered(l.id));
    return requested || first || allCurriculumLessons[0];
  };

  const [currentLesson, setCurrentLesson] = useState<CurriculumLesson>(resolveInitialLesson);

  // Lesson list filter: 'all' (core lessons), a course id, or the pattern library.
  // A hand-off straight into a pattern-library lesson opens that list so the active card is visible.
  const [selectedFilter, setSelectedFilter] = useState<string>(() => listOf(resolveInitialLesson()));

  const [currentPlyIndex, setCurrentPlyIndex] = useState<number>(() => currentLesson.startPly ?? 0);
  const [phase, setPhase] = useState<LessonPhase>('line');
  // The line being played this run: the main line with the opponent's replies chosen by frequency
  const [activeLine, setActiveLine] = useState<CurriculumMove[]>(() => currentLesson.moves);

  // Exercise quiz state
  const [exerciseIndex, setExerciseIndex] = useState<number>(0);
  const [exerciseStep, setExerciseStep] = useState<number>(0); // index into solutionSan
  const [exerciseSolved, setExerciseSolved] = useState<boolean>(false);

  const rulesRef = useRef<RulesEngine>(new RulesEngine());
  const timersRef = useRef<number[]>([]);
  const runIdRef = useRef<number>(0); // bumped on every board setup so async continuations can tell they are stale
  const decisionStartedAtRef = useRef<number>(Date.now()); // when the current decision became the student's
  const firstWrongSanRef = useRef<string | null>(null); // the first wrong try at the current decision
  const sessionStepsRef = useRef<LearningSteps>(new LearningSteps());
  const [position, setPosition] = useState<ChessPosition>(() => rulesRef.current.getPosition());

  // Feedback state
  const [wrongFeedback, setWrongFeedback] = useState<string | null>(null);
  const [correctFeedback, setCorrectFeedback] = useState<string | null>(null);
  const [opponentIdea, setOpponentIdea] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState<boolean>(false);
  const [isLineHold, setIsLineHold] = useState<boolean>(false);
  const [isOpponentThinking, setIsOpponentThinking] = useState<boolean>(false);
  const [isRollingBack, setIsRollingBack] = useState<boolean>(false);

  // Coaching cues shown on the board
  const [coachArrows, setCoachArrows] = useState<BoardArrow[]>([]);
  const [coachHighlights, setCoachHighlights] = useState<BoardHighlight[]>([]);

  // CL-5: a board question before each decision of the line (on unless switched off). The board waits
  // for the answer; a wrong answer counts like a first hint in the decision's grade.
  const [gateEnabled, setGateEnabled] = useState<boolean>(() => readGateEnabled());
  const [gate, setGate] = useState<{ question: MicroQuestion; fen: string; picked: string[]; status: QuestionStatus; askedAt: number } | null>(null);
  const [decisionTick, setDecisionTick] = useState(0);
  const [warmupOpen, setWarmupOpen] = useState(false);
  const [speedOpen, setSpeedOpen] = useState(false);
  const [progressOpen, setProgressOpen] = useState(false);
  const [plansOpen, setPlansOpen] = useState(false);
  const [tacticsOpen, setTacticsOpen] = useState(false);
  // Read again whenever the plan review closes
  const plansDue = useMemo(() => (plansOpen ? 0 : dueIdeas(allCurriculumLessons).length), [plansOpen]);

  useEffect(() => {
    onLessonChange?.(currentLesson.id);
  }, [currentLesson.id, onLessonChange]);
  const lastOpponentMoveRef = useRef<{ fenBefore: string; san: string } | null>(null);
  const gatePenaltyRef = useRef(0);

  // Hints and per-run performance
  const [hintLevel, setHintLevel] = useState<number>(0);
  const [attemptsThisDecision, setAttemptsThisDecision] = useState<number>(0);
  const [runStats, setRunStats] = useState<RunStats>({ mistakes: 0, hintLevel: 0, decisions: 0 });

  // Spaced repetition: one FSRS card per decision position, reviewed as the student plays it
  const [lessonCards, setLessonCards] = useState<Map<string, StoredCard>>(() => new Map());
  const [dueCards, setDueCards] = useState<StoredCard[]>([]);
  const [reviewLog, setReviewLog] = useState<ReviewLogEntry[]>([]);
  const [srsMessage, setSrsMessage] = useState<string | null>(null);
  const [session, setSession] = useState<ReviewSession | null>(null);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  // ---- Spaced repetition plumbing -------------------------------------------------

  const isAdHocLesson = !allCurriculumLessons.some((l) => l.id === currentLesson.id);
  const isSessionLesson = currentLesson.id.startsWith(SESSION_LESSON_PREFIX);

  // Every decision of every shipped lesson (main line and branches): the card universe
  const allSpecs = useMemo(() => {
    const byLesson: Record<string, DecisionSpec[]> = {};
    for (const lesson of allCurriculumLessons) byLesson[lesson.id] = enumerateDecisions(lesson);
    return byLesson;
  }, []);

  // Pattern-library positions stay out of the daily queue until the student has actually studied them:
  // a card is active once it belongs to a core lesson or has been reviewed at least once.
  const coreLessonIds = useMemo(
    () => new Set(allCurriculumLessons.filter((l) => l.relevance !== 'outside-repertoire').map((l) => l.id)),
    []
  );
  const isActiveCard = useCallback(
    // A card counts once studied, when a core lesson owns it, or when it comes from a game review (CL-3),
    // unless every lesson it belongs to is mastered; a mastered lesson owns no card
    (card: StoredCard) =>
      !isCardMastered(card) && (card.reps > 0 || liveLessonIds(card.lessonIds).some((id) => coreLessonIds.has(id)) || isGameCard(card)),
    [coreLessonIds]
  );

  const refreshDue = useCallback(async () => {
    try {
      setDueCards((await CardService.getDueCards()).filter(isActiveCard));
    } catch (err) {
      console.warn('Error reading due cards:', err);
    }
  }, [isActiveCard]);

  // Migrate the legacy per-lesson cards once, make sure every decision has a card, then count what is due
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await prepareCardsOnce(allSpecs);
      } catch (err) {
        console.warn('Error preparing review cards:', err);
      }
      if (!cancelled) refreshDue();
    })();
    return () => {
      cancelled = true;
    };
  }, [allSpecs, refreshDue]);

  // A paper attempt (DC-5): the student solved the lesson's sheet of the book and grades it here, which
  // reviews every decision card of the lesson with that grade; kept per lesson for this visit
  const [paperDone, setPaperDone] = useState<string | null>(null);

  const loadLessonCards = useCallback(async (lesson: CurriculumLesson) => {
    try {
      const map = new Map<string, StoredCard>();
      if (lesson.id.startsWith(SESSION_LESSON_PREFIX)) {
        // A session card reviews an existing card; never create one under the ad-hoc lesson id
        for (const spec of enumerateDecisions(lesson)) {
          const card = await CardService.getCard(canonicalFenKey(spec.fen));
          if (card) map.set(card.id, card);
        }
      } else {
        for (const card of await CardService.ensureCards(enumerateDecisions(lesson))) map.set(card.id, card);
      }
      setLessonCards(map);
    } catch (err) {
      console.warn('Error loading review cards:', err);
    }
  }, []);

  useEffect(() => {
    loadLessonCards(currentLesson);
  }, [currentLesson, loadLessonCards]);

  const dueLessonIds = useMemo(() => new Set(dueCards.flatMap((c) => c.lessonIds)), [dueCards]);

  // ---- Board setup -----------------------------------------------------------------

  // Load one exercise position. This is the single owner of the exercise phase: it is called from
  // the line-complete hold, from "Next exercise" and from setupLessonBoard, never from an effect,
  // so switching lessons can never re-enter it with stale phase state.
  const loadExercise = useCallback((lesson: CurriculumLesson, index: number) => {
    const ex = exercisesToPractise(lesson)[index];
    if (!ex) {
      setPhase('complete');
      setCorrectFeedback(null);
      return;
    }
    const rules = new RulesEngine(ex.fen);
    rulesRef.current = rules;
    setPosition(rules.getPosition());
    setPhase('exercises');
    setExerciseIndex(index);
    setExerciseStep(0);
    setExerciseSolved(false);
    setWrongFeedback(null);
    setCorrectFeedback(null);
    setOpponentIdea(null);
    setCoachArrows([]);
    setCoachHighlights([]);
    setHintLevel(0);
    setAttemptsThisDecision(0);
  }, []);

  // After the final line move (by either side) the finished line stays on the board briefly so the
  // last annotation and arrows can be read, then the exercise quiz loads (or the lesson completes).
  const finishLine = useCallback(
    (lesson: CurriculumLesson) => {
      if (exercisesToPractise(lesson).length === 0) {
        setPhase('complete');
        return;
      }
      setIsLineHold(true);
      schedule(() => {
        setIsLineHold(false);
        loadExercise(lesson, 0);
      }, LINE_COMPLETE_HOLD_MS);
    },
    [schedule, loadExercise]
  );

  const markDecisionStart = useCallback(() => {
    decisionStartedAtRef.current = Date.now();
    firstWrongSanRef.current = null;
    setHintLevel(0); // a hint opened during the opponent's reply must not count against the next decision
    gatePenaltyRef.current = 0;
    setGate(null);
    setDecisionTick((t) => t + 1);
  }, []);

  const playOpponentMoveIfNeeded = useCallback(
    function play(lesson: CurriculumLesson, line: CurriculumMove[], game: RulesEngine, plyIndex: number) {
      const next = line[plyIndex];
      if (!next || next.isUserMove) {
        markDecisionStart();
        return;
      }
      setIsOpponentThinking(true);
      schedule(() => {
        lastOpponentMoveRef.current = { fenBefore: game.getFen(), san: next.san };
        game.makeMove(next.san);
        setPosition(game.getPosition());
        setCurrentPlyIndex(plyIndex + 1);
        setOpponentIdea(next.annotation || null);
        setIsOpponentThinking(false);
        if (plyIndex + 1 >= line.length) {
          finishLine(lesson);
          return;
        }
        // Consecutive scripted moves (a review card replaying its context) chain on
        play(lesson, line, game, plyIndex + 1);
      }, OPPONENT_REPLY_MS);
    },
    [schedule, finishLine, markDecisionStart]
  );

  const setupLessonBoard = useCallback(
    (lesson: CurriculumLesson, targetPly?: number, opts: { vary?: boolean; path?: string[] } = {}) => {
      clearTimers();
      const rules = new RulesEngine(lesson.initialFen);
      // A click on the tree jumps to that node: the line is the branch the path runs through
      const jumped = opts.path ? lineForPath(lesson, opts.path) : null;
      const startPly = jumped ? opts.path!.length : targetPly !== undefined ? targetPly : lesson.startPly ?? 0;
      const line = jumped ?? resolveLine(lesson, startPly, opts.vary ?? false);
      // The move before the first decision, when the opponent made it, is what the first board question asks about
      lastOpponentMoveRef.current = null;
      for (let i = 0; i < startPly && i < line.length; i++) {
        const fenBefore = rules.getFen();
        rules.makeMove(line[i].san);
        lastOpponentMoveRef.current = line[i].isUserMove ? null : { fenBefore, san: line[i].san };
      }
      setGate(null);
      rulesRef.current = rules;
      setActiveLine(line);
      setPosition(rules.getPosition());
      setCurrentPlyIndex(startPly);
      setPhase('line');
      setExerciseIndex(0);
      setExerciseStep(0);
      setExerciseSolved(false);
      setWrongFeedback(null);
      setCorrectFeedback(null);
      setOpponentIdea(null);
      setCoachArrows([]);
      setCoachHighlights([]);
      setHintLevel(0);
      setAttemptsThisDecision(0);
      setRunStats({ mistakes: 0, hintLevel: 0, decisions: 0 });
      setReviewLog([]);
      setIsOpponentThinking(false);
      setIsRollingBack(false);
      setIsShaking(false);
      setIsLineHold(false);
      setSrsMessage(null);
      runIdRef.current += 1;
      if (startPly >= line.length) {
        // Nothing left to play on the line: straight to the exercises (or complete)
        if (exercisesToPractise(lesson).length > 0) loadExercise(lesson, 0);
        else setPhase('complete');
        return;
      }
      // Black-perspective lessons: the opponent's first move is played for the student
      playOpponentMoveIfNeeded(lesson, line, rules, startPly);
    },
    [clearTimers, playOpponentMoveIfNeeded, loadExercise]
  );

  useEffect(() => {
    setupLessonBoard(currentLesson);
  }, [currentLesson, setupLessonBoard]);

  // ---- Derived values ----------------------------------------------------------------

  const currentExpectedMove: CurriculumMove | undefined = phase === 'line' ? activeLine[currentPlyIndex] : undefined;
  const treePath = useMemo(
    () => (phase === 'line' ? activeLine.slice(0, currentPlyIndex) : activeLine).map((m) => m.san),
    [phase, activeLine, currentPlyIndex]
  );
  const currentExercise: CurriculumExercise | undefined =
    phase === 'exercises' ? exercisesToPractise(currentLesson)[exerciseIndex] : undefined;
  const isLessonComplete = phase === 'complete';
  const studentColor: 'w' | 'b' = currentLesson.targetColor === 'black' ? 'b' : 'w';
  const isStudentTurn = position.turn === studentColor || currentLesson.targetColor === 'both';

  // ---- CL-5: the board question before a decision -----------------------------------------

  const gateOpen = !!gate && gate.status === 'asking';

  // Each decision of the line opens with a question about the position, while the switch is on
  useEffect(() => {
    if (decisionTick === 0 || !gateEnabled || phase !== 'line') return;
    const fen = rulesRef.current.getFen();
    const toMove = new Chess(fen).turn();
    if (toMove !== studentColor && currentLesson.targetColor !== 'both') return;
    try {
      setGate({ question: questionBeforeDecision(fen, lastOpponentMoveRef.current), fen, picked: [], status: 'asking', askedAt: Date.now() });
    } catch (err) {
      console.warn('No board question for this position:', err);
    }
    // Asked once per decision: the tick is the decision
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [decisionTick]);

  const pickGateSquare = useCallback((square: Square) => {
    setGate((g) => (g && g.status === 'asking' ? { ...g, picked: g.picked.includes(square) ? g.picked.filter((x) => x !== square) : [...g.picked, square] } : g));
  }, []);

  const submitGate = (answer: QuestionAnswer) => {
    if (!gate || gate.status !== 'asking') return;
    const right = isRight(gate.question, answer);
    const now = Date.now();
    if (!right) gatePenaltyRef.current = 1;
    logCct({ at: now, kind: gate.question.kind, correct: right, ms: now - gate.askedAt, source: 'lesson', fen: gate.fen, lessonId: currentLesson.id });
    // The move's own time starts after the question, so answering it does not make the decision look slow
    decisionStartedAtRef.current = now;
    setGate({ ...gate, picked: Array.isArray(answer) ? answer : gate.picked, status: right ? 'right' : 'wrong' });
  };

  const toggleGate = (on: boolean) => {
    setGateEnabled(on);
    writeGateEnabled(on);
    if (!on) setGate(null);
    // Switched on in the middle of a decision: ask about the position on the board now
    else if (phase === 'line' && isStudentTurn && !isOpponentThinking && !isRollingBack && !isLessonComplete) setDecisionTick((t) => t + 1);
  };

  const lastMove = useMemo<{ from: Square; to: Square } | null>(() => {
    const history = rulesRef.current.getHistory();
    if (history.length === 0) return null;
    const lastRec = history[history.length - 1];
    if (!lastRec || !lastRec.uci || lastRec.uci.length < 4) return null;
    return {
      from: lastRec.uci.substring(0, 2) as Square,
      to: lastRec.uci.substring(2, 4) as Square,
    };
  }, [currentPlyIndex, position]);

  // Arrows for the expected move are only revealed at the final hint level
  const boardArrows = useMemo<BoardArrow[]>(() => {
    if (hintLevel >= 3 && currentExpectedMove?.arrows) return currentExpectedMove.arrows;
    return coachArrows;
  }, [hintLevel, currentExpectedMove, coachArrows]);

  const boardHighlights = useMemo<BoardHighlight[]>(() => {
    if (hintLevel >= 3 && currentExpectedMove?.highlights) return currentExpectedMove.highlights;
    return coachHighlights;
  }, [hintLevel, currentExpectedMove, coachHighlights]);

  // ---- FSRS review of one decision ------------------------------------------------------

  const recordDecisionReview = useCallback(
    async (fenBefore: string, hintLevelUsed: number) => {
      const runId = runIdRef.current;
      const sessionAtReview = session;
      const now = Date.now();
      const responseMs = Math.max(0, now - decisionStartedAtRef.current);
      const wrongSan = firstWrongSanRef.current;
      let key: string;
      try {
        key = canonicalFenKey(fenBefore);
      } catch {
        return;
      }
      try {
        const card = lessonCards.get(key) ?? (await CardService.getCard(key));
        if (!card) return;
        const rating = CardService.inferRating({
          wrongFirstTry: wrongSan !== null,
          hintLevel: hintLevelUsed,
          responseMs,
          meanMs: card.responseStats?.meanMs ?? 0,
          state: card.state,
          retrievability: CardService.retrievability(card, now),
          reps: card.reps,
        });
        const updated = await CardService.review(key, rating, {
          now,
          responseMs,
          hintLevel: hintLevelUsed,
          wrongSan: wrongSan ?? undefined,
          lessonId: sessionAtReview?.sourceLessonId ?? currentLesson.id,
          sessionId: sessionAtReview?.id,
        });
        await refreshDue();

        // Session bookkeeping belongs to the session, not to the board run: it must not be lost when
        // the next card opened before this write resolved
        if (sessionAtReview) {
          if (rating === 'again' && updated.due - now <= LEARNING_STEP_WINDOW_MS) {
            sessionStepsRef.current.push(key, updated.due);
          }
          setSession((prev) =>
            prev && prev.id === sessionAtReview.id ? { ...prev, ratings: { ...prev.ratings, [rating]: prev.ratings[rating] + 1 } } : prev
          );
        }
        if (runIdRef.current !== runId) return;

        setLessonCards((prev) => {
          const next = new Map(prev);
          next.set(key, updated);
          return next;
        });
        const dueIn = formatDueIn(updated.due - now);
        setReviewLog((log) => [...log, { key, rating, responseMs, dueIn }]);
        setSrsMessage(`${RATING_LABELS[rating]}: next review in ${dueIn}`);
        schedule(() => setSrsMessage(null), 4000);
      } catch (err) {
        console.warn('Error recording the review:', err);
      }
    },
    [lessonCards, currentLesson.id, session, refreshDue, schedule]
  );

  // ---- Move handling -----------------------------------------------------------------

  const registerMistake = useCallback(() => {
    setRunStats((s) => ({ ...s, mistakes: s.mistakes + 1 }));
    setAttemptsThisDecision((a) => {
      const next = a + 1;
      // After two wrong tries the hint ladder opens on its own (theme only)
      if (next >= 2) {
        setHintLevel((h) => {
          const raised = Math.max(h, 1);
          setRunStats((s) => ({ ...s, hintLevel: Math.max(s.hintLevel, raised) }));
          return raised;
        });
      }
      return next;
    });
  }, []);

  const rollbackWrongMove = useCallback(
    (game: RulesEngine, pliesToUndo: number, delayMs: number) => {
      setIsRollingBack(true);
      schedule(() => {
        for (let i = 0; i < pliesToUndo; i++) game.undoMove();
        setPosition(game.getPosition());
        setIsRollingBack(false);
      }, delayMs);
    },
    [schedule]
  );

  const handleLineMove = (
    move: { from: Square; to: Square; promotion?: 'q' | 'r' | 'b' | 'n' },
    expected: CurriculumMove
  ) => {
    const game = rulesRef.current;
    if (!expected.isUserMove) return; // never grade the opponent's scripted move

    const fenBefore = game.getFen();
    const probe = new Chess(fenBefore);
    let attempted;
    try {
      attempted = probe.move({ from: move.from, to: move.to, promotion: move.promotion || 'q' });
    } catch {
      return;
    }
    if (!attempted) return;

    const playedSan = attempted.san;
    const cleanPlayed = cleanSan(playedSan);
    const cleanExpected = cleanSan(expected.san);
    const acceptedBySan = cleanPlayed === cleanExpected || (expected.accept?.san || []).some((s) => cleanSan(s) === cleanPlayed);
    const acceptedByPredicate = expected.accept?.predicate === 'checkmate' && probe.isCheckmate();

    if (acceptedBySan || acceptedByPredicate) {
      const moveRes = game.makeMove(move);
      if (!moveRes.success) return;

      setPosition(game.getPosition());
      setWrongFeedback(null);
      setCorrectFeedback(`Correct! Great move! ${expected.annotation || ''}`.trim());
      setCoachArrows(expected.arrows || []);
      setCoachHighlights(expected.highlights || []);
      const hintUsed = Math.max(hintLevel, gatePenaltyRef.current);
      setHintLevel(0);
      setGate(null);
      setAttemptsThisDecision(0);
      setRunStats((s) => ({ ...s, decisions: s.decisions + 1 }));
      void recordDecisionReview(fenBefore, hintUsed);

      const nextPly = currentPlyIndex + 1;
      setCurrentPlyIndex(nextPly);

      if (nextPly >= activeLine.length) {
        finishLine(currentLesson);
        return;
      }
      playOpponentMoveIfNeeded(currentLesson, activeLine, game, nextPly);
      return;
    }

    // Wrong move: specific feedback when authored, refutation playback when a trap matches
    registerMistake();
    if (firstWrongSanRef.current === null) firstWrongSanRef.current = playedSan;
    const fenKeyNow = positionKey(game.getFen());
    const trap = (currentLesson.commonMistakesAndTraps || []).find(
      (t) => positionKey(t.triggerFen) === fenKeyNow && cleanSan(t.attemptedSan) === cleanPlayed
    );

    let feedbackMsg = '';
    if (expected.wrongMoveFeedback) {
      feedbackMsg =
        expected.wrongMoveFeedback[cleanPlayed] ||
        expected.wrongMoveFeedback[playedSan] ||
        expected.wrongMoveFeedback[move.to] ||
        '';
    }
    if (!feedbackMsg && trap) {
      feedbackMsg = `${trap.explanatoryFeedback} ${trap.punishmentSummary}`.trim();
    }
    if (!feedbackMsg) {
      feedbackMsg = `Mistake: ${playedSan} is not the move this line needs. Think about what the opponent's last move threatens, then try again.`;
    }

    setWrongFeedback(feedbackMsg);
    setCorrectFeedback(null);
    setCoachArrows([]);
    setCoachHighlights([]);
    setIsShaking(true);

    // Show the wrong move, then its consequence, then roll everything back
    game.makeMove(move);
    setPosition(game.getPosition());

    if (trap && trap.refutationSanList.length > 0) {
      let played = 0;
      trap.refutationSanList.forEach((san, idx) => {
        schedule(() => {
          const res = game.makeMove(san);
          if (res.success) {
            played++;
            setPosition(game.getPosition());
          }
        }, REFUTATION_STEP_MS * (idx + 1));
      });
      const total = REFUTATION_STEP_MS * trap.refutationSanList.length + REFUTATION_HOLD_MS;
      setIsRollingBack(true);
      schedule(() => {
        for (let i = 0; i < played + 1; i++) game.undoMove();
        setPosition(game.getPosition());
        setIsRollingBack(false);
      }, total);
    } else {
      rollbackWrongMove(game, 1, ROLLBACK_MS);
    }
  };

  const handleExerciseMove = (
    move: { from: Square; to: Square; promotion?: 'q' | 'r' | 'b' | 'n' },
    exercise: CurriculumExercise
  ) => {
    const game = rulesRef.current;
    if (exerciseSolved) return;
    const probe = new Chess(game.getFen());
    let attempted;
    try {
      attempted = probe.move({ from: move.from, to: move.to, promotion: move.promotion || 'q' });
    } catch {
      return;
    }
    if (!attempted) return;

    const expectedSan = exercise.solutionSan[exerciseStep];
    if (!expectedSan) return;
    const accepted =
      cleanSan(attempted.san) === cleanSan(expectedSan) || (expectedSan.endsWith('#') && probe.isCheckmate());

    if (!accepted) {
      registerMistake();
      setWrongFeedback(`Mistake: ${attempted.san} is not the solution. Look again at the prompt and try another move.`);
      setCorrectFeedback(null);
      setIsShaking(true);
      game.makeMove(move);
      setPosition(game.getPosition());
      rollbackWrongMove(game, 1, ROLLBACK_MS);
      return;
    }

    game.makeMove(move);
    setPosition(game.getPosition());
    setWrongFeedback(null);
    setHintLevel(0);
    setAttemptsThisDecision(0);
    setRunStats((s) => ({ ...s, decisions: s.decisions + 1 }));

    const nextStep = exerciseStep + 1;
    if (nextStep >= exercise.solutionSan.length) {
      setExerciseStep(nextStep);
      setExerciseSolved(true);
      setCorrectFeedback(`Correct! Great move! ${exercise.explanation}`);
      return;
    }

    // Auto-play the opponent's reply in the solution, then wait for the next student move
    setCorrectFeedback('Correct! Great move!');
    const reply = exercise.solutionSan[nextStep];
    setIsOpponentThinking(true);
    schedule(() => {
      game.makeMove(reply);
      setPosition(game.getPosition());
      setIsOpponentThinking(false);
      const afterReply = nextStep + 1;
      setExerciseStep(afterReply);
      if (afterReply >= exercise.solutionSan.length) {
        setExerciseSolved(true);
        setCorrectFeedback(`Correct! Great move! ${exercise.explanation}`);
      }
    }, OPPONENT_REPLY_MS);
  };

  const handleBoardMove = (move: { from: Square; to: Square; promotion?: 'q' | 'r' | 'b' | 'n' }) => {
    if (isLessonComplete || isOpponentThinking || isRollingBack || isLineHold) return;
    if (phase === 'line' && currentExpectedMove) {
      handleLineMove(move, currentExpectedMove);
    } else if (phase === 'exercises' && currentExercise) {
      handleExerciseMove(move, currentExercise);
    }
  };

  const handleNextExercise = () => {
    loadExercise(currentLesson, exerciseIndex + 1);
  };

  // ---- Hints -----------------------------------------------------------------------

  const handleRevealHint = () => {
    setHintLevel((prev) => {
      const next = Math.min(3, prev + 1);
      setRunStats((s) => ({ ...s, hintLevel: Math.max(s.hintLevel, next) }));
      return next;
    });
  };

  const hintTarget: CurriculumMove | undefined = useMemo(() => {
    if (phase === 'line') return currentExpectedMove;
    if (phase === 'exercises' && currentExercise && !exerciseSolved) {
      // Build a pseudo-move for the current exercise step so the same ladder applies
      const san = currentExercise.solutionSan[exerciseStep];
      if (!san) return undefined;
      try {
        const probe = new Chess(rulesRef.current.getFen());
        const m = probe.move(san);
        if (!m) return undefined;
        const pieceNames: Record<string, string> = { p: 'Pawn', n: 'Knight', b: 'Bishop', r: 'Rook', q: 'Queen', k: 'King' };
        return {
          ply: 0,
          san: m.san,
          isUserMove: true,
          hintPiece: `${pieceNames[m.piece]} on ${m.from}`,
          hintSquare: m.to,
          hintTheme: currentExercise.title,
        };
      } catch {
        return undefined;
      }
    }
    return undefined;
  }, [phase, currentExpectedMove, currentExercise, exerciseStep, exerciseSolved, position]);

  // ---- Today's session: due cards one position at a time ----------------------------------

  const lessonForCard = useCallback(
    (card: StoredCard): { lesson: CurriculumLesson; sourceTitle: string | null; sourceLessonId: string | null } => {
      // Prefer a core lesson as the source of context and teaching, and one not mastered; the card keeps every accepted answer
      const owners = allCurriculumLessons.filter((l) => card.lessonIds.includes(l.id));
      const live = owners.filter((l) => !isLessonMastered(l.id));
      const candidates = live.length ? live : owners;
      const source = candidates.find((l) => l.relevance !== 'outside-repertoire') ?? candidates[0];
      const spec = source ? allSpecs[source.id]?.find((d) => canonicalFenKey(d.fen) === card.id) : undefined;
      const main = spec?.acceptedSan[0] ?? card.accepted[0];
      const acceptedSan = [main, ...card.accepted.filter((san) => san !== main)];
      const lesson = lessonFromDecision(source, {
        fen: spec?.fen ?? card.fen,
        acceptedSan,
        path: spec?.path ?? [],
        title: spec?.title ?? card.title,
        lessonId: source?.id ?? card.lessonIds[0] ?? 'card',
      });
      return { lesson, sourceTitle: source?.title ?? null, sourceLessonId: source?.id ?? null };
    },
    [allSpecs]
  );

  const openSessionCard = useCallback(
    (card: StoredCard, next: ReviewSession) => {
      try {
        const { lesson, sourceTitle, sourceLessonId } = lessonForCard(card);
        setSession({ ...next, current: card, sourceTitle, sourceLessonId });
        setCurrentLesson(lesson);
      } catch (err) {
        console.warn('Could not build a review card lesson:', err);
        setSession({ ...next, current: null, sourceTitle: null, sourceLessonId: null });
      }
    },
    [lessonForCard]
  );

  const handleStartSession = async () => {
    const now = Date.now();
    try {
      const due = (await CardService.getDueCards(now)).filter(isActiveCard);
      const queue = buildQueue(due, { now, retrievability: (c) => CardService.retrievability(c, now) });
      if (queue.length === 0) return;
      sessionStepsRef.current = new LearningSteps();
      openSessionCard(queue[0], {
        id: `session-${now}`,
        cards: queue,
        index: 0,
        completed: 0,
        ratings: { again: 0, hard: 0, good: 0, easy: 0 },
        current: null,
        sourceTitle: null,
        sourceLessonId: null,
      });
    } catch (err) {
      console.warn('Could not start the review session:', err);
    }
  };

  // Opened to review: start once the due cards are known
  const reviewStarted = useRef(false);
  useEffect(() => {
    if (!startReview || reviewStarted.current || dueCards.length === 0) return;
    reviewStarted.current = true;
    void handleStartSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startReview, dueCards]);

  const handleNextCard = async () => {
    if (!session || !session.current) return;
    const now = Date.now();
    const steps = sessionStepsRef.current;
    const completed = session.completed + 1;
    try {
      // A failed card whose learning step has elapsed comes back first
      const resurfaced = steps.popDue(now);
      if (resurfaced) {
        const card = await CardService.getCard(resurfaced);
        if (card) {
          openSessionCard(card, { ...session, completed });
          return;
        }
      }
      const nextIndex = session.index + 1;
      if (nextIndex < session.cards.length) {
        openSessionCard(session.cards[nextIndex], { ...session, index: nextIndex, completed });
        return;
      }
      // The queue is done: finish the remaining learning steps now rather than waiting out the minute
      const pending = steps.peek();
      if (pending) {
        steps.popDue(Number.POSITIVE_INFINITY);
        const card = await CardService.getCard(pending.cardId);
        if (card) {
          openSessionCard(card, { ...session, index: nextIndex, completed });
          return;
        }
      }
      setSession({ ...session, index: nextIndex, completed, current: null, sourceTitle: null, sourceLessonId: null });
    } catch (err) {
      console.warn('Could not advance the review session:', err);
    }
  };

  const handleEndSession = () => {
    setSession(null);
    sessionStepsRef.current = new LearningSteps();
    setCurrentLesson(resolveInitialLesson());
  };

  // ---- Lesson list -------------------------------------------------------------------

  const handleSelectLesson = (lesson: CurriculumLesson) => {
    setSession(null);
    setCurrentLesson(lesson);
  };

  const patternLibrary = useMemo(
    () => allCurriculumLessons.filter((l) => l.relevance === 'outside-repertoire' && !isLessonMastered(l.id)),
    []
  );
  const masteredLessons = useMemo(() => allCurriculumLessons.filter((l) => isLessonMastered(l.id)), []);

  // The phone picker lists the core lessons by study-path group, then any core lesson not on the path
  const pathSections = useMemo(() => {
    const byId = new Map(allCurriculumLessons.map((l) => [l.id, l] as const));
    const sections = patternPath.map((g, i) => ({
      id: g.id,
      label: `${i + 1}. ${g.title}`,
      lessons: g.lessonIds.map((id) => byId.get(id)).filter((l): l is CurriculumLesson => l !== undefined && !isLessonMastered(l.id)),
    }));
    const onPath = new Set(patternPath.flatMap((g) => g.lessonIds));
    const rest = allCurriculumLessons.filter((l) => l.relevance !== 'outside-repertoire' && !onPath.has(l.id) && !isLessonMastered(l.id));
    if (rest.length) sections.push({ id: 'other-lessons', label: 'Other lessons', lessons: rest });
    return sections;
  }, []);

  const filteredLessons = useMemo(() => {
    if (selectedFilter === 'all') {
      // The study path: lessons grouped by the pattern they repeat (src/curriculum/patternPath.ts)
      return inPatternOrder(allCurriculumLessons.filter((l) => l.relevance !== 'outside-repertoire' && !isLessonMastered(l.id)));
    }
    if (selectedFilter === PATTERN_LIBRARY_ID) return patternLibrary;
    if (selectedFilter === MASTERED_ID) return masteredLessons;
    const course = curriculumCourses.find((c) => c.id === selectedFilter);
    return course ? course.lessons.filter((l) => !isLessonMastered(l.id)) : [];
  }, [selectedFilter, patternLibrary, masteredLessons]);

  // The list as blocks: each run of positions from one drill set becomes a row of numbered tiles,
  // every other lesson keeps its card
  const listBlocks = useMemo(() => {
    const blocks: Array<{ kind: 'card'; lesson: CurriculumLesson } | { kind: 'tiles'; lessons: CurriculumLesson[] }> = [];
    for (const lesson of filteredLessons) {
      const last = blocks[blocks.length - 1];
      const set = drillSetOf(lesson.id);
      if (set && last?.kind === 'tiles' && drillSetOf(last.lessons[0].id) === set) last.lessons.push(lesson);
      else if (set) blocks.push({ kind: 'tiles', lessons: [lesson] });
      else blocks.push({ kind: 'card', lesson });
    }
    return blocks;
  }, [filteredLessons]);

  // A drill position knows its set, so a finished position can offer the next one
  // The set's positions not mastered (and this one, should it be): "Position n of m" counts these, as the tiles do
  const currentDrillSet = drillSetOf(currentLesson.id)?.filter((l) => l.id === currentLesson.id || !isLessonMastered(l.id));
  const drillIndex = currentDrillSet ? currentDrillSet.findIndex((l) => l.id === currentLesson.id) : -1;
  const nextDrill = currentDrillSet ? currentDrillSet[drillIndex + 1] : undefined;

  // Keep the active lesson visible: a review-queue or hand-off lesson that lives outside the
  // current list switches the filter to where it is listed.
  useEffect(() => {
    if (isAdHocLesson) return; // a review card or a drill built on the fly has no card in the list
    if (!filteredLessons.some((l) => l.id === currentLesson.id)) {
      setSelectedFilter(listOf(currentLesson));
    }
    // Only when the lesson changes; browsing other courses while a lesson is open is allowed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentLesson.id]);

  const courseLabel = (category: string): string => {
    switch (category) {
      case 'white_repertoire':
        return 'White Repertoire';
      case 'black_repertoire':
        return 'Black Repertoire';
      case 'anti_gambit':
        return 'Anti-Gambit Clinic';
      case 'opening_traps':
        return 'Opening Traps';
      case 'beginner_fundamentals':
        return 'Fundamentals';
      case 'hoot65_drills':
        return 'Weakness Drills';
      case 'tactical_patterns':
        return 'From Your Games';
      default:
        return category.replace(/_/g, ' ');
    }
  };

  const coreCount = allCurriculumLessons.length - patternLibrary.length - masteredLessons.length;
  const dueCount = dueCards.length;
  // As "Due today" counts them: a mastered lesson's cards are not due
  const lessonDueCount = Array.from(lessonCards.values()).filter((c) => c.due <= Date.now() && isActiveCard(c)).length;
  const sessionFinished = !!session && session.current === null && session.index >= session.cards.length;
  // Today's share of the due cards is one session: at most the queue's reviews and new cards, not every card due
  // A finished session ticks today's cards (new cards always wait, so the queue never empties)
  useEffect(() => {
    if (sessionFinished) writeSessionDoneAt(Date.now());
  }, [sessionFinished]);
  const sessionSize = useMemo(() => {
    const now = Date.now();
    return buildQueue(dueCards, { now, retrievability: (c) => CardService.retrievability(c, now) }).length;
  }, [dueCards]);
  const ratingSummary = (['again', 'hard', 'good', 'easy'] as CardRating[])
    .map((r) => ({ r, n: reviewLog.filter((e) => e.rating === r).length }))
    .filter((x) => x.n > 0)
    .map((x) => `${x.n} ${RATING_LABELS[x.r].toLowerCase()}`)
    .join(', ');

  return (
    <div className="lessons-view w-full max-w-7xl mx-auto flex flex-col gap-6" data-view="lessons">
      {warmupOpen && <WarmupPanel onClose={() => setWarmupOpen(false)} />}
      {speedOpen && <SpeedRunPanel lesson={currentLesson} onClose={() => setSpeedOpen(false)} />}
      {plansOpen && <PlanReviewPanel onClose={() => setPlansOpen(false)} />}
      {tacticsOpen && <TacticsDeckPanel onClose={() => setTacticsOpen(false)} onSpar={onSpar} />}
      {progressOpen && (
        <ProgressPanel
          onClose={() => setProgressOpen(false)}
          onOpenLesson={(id) => {
            const lesson = allCurriculumLessons.find((l) => l.id === id);
            if (lesson) handleSelectLesson(lesson);
          }}
        />
      )}
      {/* One line of controls, so the board comes first */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <h1 className="mr-auto text-2xl font-bold text-slate-50">Lessons</h1>
        <button type="button" data-action="progress" onClick={() => setProgressOpen(true)} className="text-sm font-semibold text-slate-300 underline-offset-4 hover:text-slate-50 hover:underline">
          Progress
        </button>
        {session ? (
          <div className="flex items-center gap-3 text-sm" data-session={session.id}>
            <span className="font-semibold text-brass-300" data-session-progress>
              Review: card {Math.min(session.completed + 1, session.cards.length)} of {session.cards.length}
            </span>
            <button type="button" data-action="end-session" onClick={handleEndSession} className="font-semibold text-slate-300 underline underline-offset-4 hover:text-slate-50">
              Stop
            </button>
          </div>
        ) : (
          <button
            type="button"
            data-action="review-due"
            onClick={handleStartSession}
            disabled={dueCount === 0}
            className="rounded-lg bg-brass-400 px-4 py-2 text-sm font-bold text-ink transition-colors hover:bg-brass-300 disabled:cursor-not-allowed disabled:opacity-50"
            title="The positions from your lessons that are due, one at a time"
          >
            <span data-due-count={dueCount}>{sessionSize ? `Review ${sessionSize} position${sessionSize === 1 ? '' : 's'}` : 'Nothing to review'}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Course Filter & Lesson Cards (on a phone a picker above the board replaces it) */}
        <div className="hidden lg:flex lg:col-span-3 flex-col gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedFilter === 'all' ? 'bg-slate-100 text-slate-950' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              My Lessons ({coreCount})
            </button>
            {curriculumCourses.map((c) => (
              <button
                key={c.id}
                type="button"
                data-course={c.id}
                onClick={() => setSelectedFilter(c.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedFilter === c.id ? 'bg-slate-100 text-slate-950' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {courseLabel(c.category)}
              </button>
            ))}
            <button
              type="button"
              data-course={PATTERN_LIBRARY_ID}
              onClick={() => setSelectedFilter(PATTERN_LIBRARY_ID)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1 ${
                selectedFilter === PATTERN_LIBRARY_ID
                  ? 'bg-slate-100 text-slate-950'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
              title="Patterns from openings you do not play; kept for reference"
            >
              <Library className="w-3.5 h-3.5" />
              Pattern Library ({patternLibrary.length})
            </button>
            {masteredLessons.length > 0 && (
              <button
                type="button"
                data-course={MASTERED_ID}
                onClick={() => setSelectedFilter(MASTERED_ID)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedFilter === MASTERED_ID ? 'bg-slate-100 text-slate-950' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
                title="Lessons and positions on the mastered list: left out of the book, the study path and the cards"
              >
                Mastered ({masteredLessons.length})
              </button>
            )}
          </div>

          <div className="flex flex-col gap-2.5 max-h-[720px] overflow-y-auto custom-scrollbar pr-1">
            {listBlocks.map((block, index) => {
              const lesson = block.kind === 'card' ? block.lesson : block.lessons[0];
              // In the study path, each pattern group opens with its idea and the check to make
              const group = selectedFilter === 'all' ? patternGroupOf(lesson.id) : undefined;
              const previous = listBlocks[index - 1];
              const previousLesson = previous ? (previous.kind === 'card' ? previous.lesson : previous.lessons[previous.lessons.length - 1]) : undefined;
              const opensGroup = group !== undefined && (!previousLesson || patternGroupOf(previousLesson.id) !== group);
              const groupNumber = group ? patternPath.indexOf(group) + 1 : 0;
              const heading = opensGroup && group && (
                <div data-pattern-group={group.id} className={`${index === 0 ? '' : 'mt-5 '}px-1`}>
                  <h3 className="text-base font-bold text-slate-50">
                    {groupNumber}. {group.title}
                  </h3>
                  <p className="mt-0.5 text-sm text-slate-400" title={group.idea}>
                    {group.check}
                  </p>
                </div>
              );
              if (block.kind === 'tiles') {
                return (
                  <React.Fragment key={`tiles-${lesson.id}`}>
                    {heading}
                    <div data-drill-set={lesson.id} className="flex flex-wrap gap-1.5 px-1">
                      {block.lessons.map((drill, k) => {
                        const isSelected = drill.id === currentLesson.id;
                        return (
                          <button
                            key={drill.id}
                            type="button"
                            data-lesson-id={drill.id}
                            title={`${lessonCode(drill.id) ?? ''} ${drill.title} (${drill.subtitle})`.trim()}
                            data-code={lessonCode(drill.id)}
                            data-selected={isSelected}
                            onClick={() => handleSelectLesson(drill)}
                            className={`relative h-9 w-9 rounded-md text-sm font-semibold transition-colors ${
                              isSelected ? 'bg-brass-400 text-ink' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            {k + 1}
                            {dueLessonIds.has(drill.id) && (
                              <span data-due="true" className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-400" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </React.Fragment>
                );
              }
              const isSelected = lesson.id === currentLesson.id;
              const isDue = dueLessonIds.has(lesson.id);
              return (
                <React.Fragment key={lesson.id}>
                  {heading}
                  <div
                    data-lesson-id={lesson.id}
                    data-selected={isSelected}
                    className={`lesson-card cursor-pointer rounded-lg px-3 py-2.5 transition-colors ${
                      isSelected ? 'bg-slate-800 ring-1 ring-inset ring-brass-400' : 'hover:bg-slate-900'
                    }`}
                    onClick={() => handleSelectLesson(lesson)}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <button type="button" className="lesson-item min-w-0 text-left text-sm font-semibold leading-snug text-slate-50 hover:text-brass-300">
                        {lesson.title}
                      </button>
                      <CodeTag code={lessonCode(lesson.id)} />
                    </div>
                    <p className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                      <span>You play {lesson.targetColor === 'black' ? 'Black' : lesson.targetColor === 'both' ? 'both sides' : 'White'}</span>
                      {lesson.relevance === 'outside-repertoire' && <span>pattern library</span>}
                      {isDue && <span className="font-semibold text-brass-300">due</span>}
                    </p>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Right Column: board with its controls, and beside it the tree, feedback and review */}
        <div className="lg:col-span-9">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            <div className="xl:col-span-7 flex flex-col gap-4" data-section="board-column">
              {/* Phone: choose the lesson here so the board stays on screen */}
              <label className="lg:hidden">
                <span className="sr-only">Lesson</span>
                <select
                  data-select="lesson-mobile"
                  value={isAdHocLesson ? currentLesson.id : currentLesson.id}
                  onChange={(e) => {
                    const picked = allCurriculumLessons.find((l) => l.id === e.target.value);
                    if (picked) handleSelectLesson(picked);
                  }}
                  className="w-full min-w-0 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-base font-semibold text-white"
                >
                  {isAdHocLesson && <option value={currentLesson.id}>{currentLesson.title}</option>}
                  {pathSections.map((s) => (
                    <optgroup key={s.id} label={s.label}>
                      {s.lessons.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.title}
                          {dueLessonIds.has(l.id) ? ' (due)' : ''}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                  <optgroup label="Pattern Library">
                    {patternLibrary.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.title}
                      </option>
                    ))}
                  </optgroup>
                  {masteredLessons.length > 0 && (
                    <optgroup label="Mastered">
                      {masteredLessons.map((l) => (
                        <option key={l.id} value={l.id}>
                          {lessonCode(l.id)} {l.title}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </label>
          <div>
            <h2 className="hidden flex-wrap items-center gap-2 text-xl font-bold leading-snug text-slate-50 lg:flex" data-section="lesson-title">
              {currentLesson.title}
              <CodeTag code={lessonCode(currentLesson.id)} />
              {isLessonMastered(currentLesson.id) && (
                <span data-mastered="true" className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                  mastered
                </span>
              )}
            </h2>
            {currentLesson.subtitle && <p className="mt-1 text-sm text-slate-300">{currentLesson.subtitle}</p>}
          </div>

          {gate && phase === 'line' && !isLessonComplete && (
            <BoardQuestion question={gate.question} fen={gate.fen} picked={gate.picked} status={gate.status} onSubmit={submitGate} />
          )}

          {/* Board */}
          <div className="flex flex-col items-center">
            <div
              className={`relative transition-transform duration-200 ${isShaking ? 'animate-shake' : ''}`}
              // Not on a timer: a slow phone could spend it before the first frame of the shake is drawn
              onAnimationEnd={(e) => e.animationName === 'shake' && setIsShaking(false)}
            >
              <Chessboard
                board={rulesRef.current.getBoard()}
                position={position}
                orientation={studentColor}
                lastMove={lastMove}
                interactive={!isLessonComplete && !isOpponentThinking && !isRollingBack && !isLineHold && !gateOpen && (phase !== 'line' || isStudentTurn)}
                onMove={handleBoardMove}
                onSquarePick={gateOpen && gate && gate.question.kind !== 'checks' && gate.question.kind !== 'safe' ? pickGateSquare : undefined}
                customSquareStyles={gate ? questionSquareStyles(gate.question, gate.picked, gate.status) : undefined}
                getLegalMovesForSquare={(sq) => rulesRef.current.getLegalMovesForSquare(sq)}
                arrows={boardArrows}
                highlights={boardHighlights}
              />

              {isOpponentThinking && (
                <div className="absolute top-3 right-3 bg-slate-950/90 border border-slate-700 px-3 py-1 rounded-full text-xs text-emerald-400 font-medium flex items-center gap-1.5 shadow-lg">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  Opponent replying...
                </div>
              )}
            </div>
          </div>

            {/* Once the line is played: play its last position on against Maia (CL-6) */}
            {onSpar && phase !== 'line' && activeLine.length > 0 && (
              <div className="bg-sky-950/30 border border-sky-500/40 rounded-xl p-3 flex flex-wrap items-center gap-2 text-xs text-sky-100" data-section="spar-offer">
                <span className="mr-1">Play on from the line's last position against Maia, without the opening book:</span>
                {([1100, 1300] as HumanElo[]).map((elo) => (
                  <button
                    key={elo}
                    type="button"
                    data-action="spar"
                    data-elo={elo}
                    onClick={() =>
                      onSpar({
                        lessonId: currentLesson.id,
                        title: currentLesson.title,
                        initialFen: currentLesson.initialFen,
                        movesSan: activeLine.map((m) => m.san),
                        studentColor,
                        elo,
                        milestones: currentLesson.planMilestones ?? [],
                      })
                    }
                    className="px-2.5 py-1 rounded-md border border-sky-500/50 hover:bg-sky-900/60 font-semibold"
                  >
                    vs Maia {elo}
                  </button>
                ))}
              </div>
            )}

            {/* Under the board: the turn, a hint, and where to start the line */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-action="hint"
                  onClick={handleRevealHint}
                  disabled={isLessonComplete || !hintTarget || isOpponentThinking}
                  className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <Lightbulb className="w-4 h-4 text-amber-400" />
                  <span>Hint {hintLevel > 0 ? `(${hintLevel}/3)` : ''}</span>
                </button>

                <div className="text-xs text-slate-400 pl-2 border-l border-slate-800">
                  Move <strong className="text-white">{Math.min(currentPlyIndex, activeLine.length)}</strong> of {activeLine.length}
                </div>
                {(runStats.mistakes > 0 || runStats.hintLevel > 0) && (
                  <div className="text-[11px] text-slate-500 pl-2 border-l border-slate-800" data-run-stats>
                    {runStats.mistakes} slip{runStats.mistakes === 1 ? '' : 's'}, hint level {runStats.hintLevel}
                    {attemptsThisDecision > 0 && !isLessonComplete ? ` · attempt ${attemptsThisDecision + 1} here` : ''}
                  </div>
                )}
              </div>

              {isLessonComplete ? (
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-3 py-1.5 rounded-lg">
                  <Sparkles className="w-4 h-4" />
                  <span>Lesson Completed! Its moves will come back for review.</span>
                </div>
              ) : (
                <div className="text-xs text-slate-400">
                  {phase === 'exercises' ? (
                    <span className="text-indigo-300 font-semibold">Exercise: {sideName(position.turn)} to move</span>
                  ) : isLineHold ? (
                    <span className="text-emerald-400 font-semibold" data-state="line-complete">
                      Line complete! Loading the exercise…
                    </span>
                  ) : currentExpectedMove?.isUserMove ? (
                    <span className="text-emerald-400 font-semibold flex items-center gap-1">
                      Your turn: find {sideName(position.turn)}&apos;s move
                    </span>
                  ) : (
                    <span className="text-slate-400">{sideName(position.turn)}&apos;s turn</span>
                  )}
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold text-slate-300">
              <button
                type="button"
                data-action="restart"
                onClick={() => setupLessonBoard(currentLesson, 0, { vary: true })}
                title="Play the whole line from the first move; the opponent may now choose another known reply"
                className="underline-offset-4 hover:text-slate-50 hover:underline"
              >
                Start again
              </button>
              {(currentLesson.startPly ?? 0) > 0 && (
                <button
                  type="button"
                  data-action="drill-point"
                  onClick={() => setupLessonBoard(currentLesson, undefined, { vary: true })}
                  title="Skip the moves that are given and start where you have to think"
                  className="underline-offset-4 hover:text-slate-50 hover:underline"
                >
                  Skip to the first decision
                </button>
              )}
              {speedMoves(currentLesson) >= SPEED_MIN_MOVES && (
                <button
                  type="button"
                  data-action="speed-run"
                  onClick={() => setSpeedOpen(true)}
                  title="Play this lesson's main line against the clock, the opponent's replies at once"
                  className="underline-offset-4 hover:text-slate-50 hover:underline"
                >
                  Speed run
                </button>
              )}
              <label className="flex items-center gap-2 font-normal" title="What their last move attacks, what is undefended, or how many checks they have">
                <input type="checkbox" data-toggle="cct-gate" checked={gateEnabled} onChange={(e) => toggleGate(e.target.checked)} className="h-4 w-4 accent-brass-400" />
                Ask me about the board before each move
              </label>
            </div>
            </div>

            <div className="xl:col-span-5 flex flex-col gap-3" data-section="side-panel">
          {/* The lesson tree: main line and the opponent's alternatives, with the current path marked.
              A drill position from the games has no line to study, and its tree would print the answer. */}
          {!isSessionLesson && !isGameDrill(currentLesson.id) && (
            <MoveTree
              lesson={currentLesson}
              currentPath={treePath}
              onSelectPath={(path) => setupLessonBoard(currentLesson, undefined, { path })}
            />
          )}

          {/* Exercise prompt */}
          {phase === 'exercises' && currentExercise && (
            <div className="p-3.5 rounded-xl bg-indigo-950/60 border border-indigo-500/40 text-indigo-100 text-sm shadow-md" data-exercise={currentExercise.id}>
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="font-bold text-indigo-300 text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <Target className="w-4 h-4" />
                  Exercise {exerciseIndex + 1} of {exercisesToPractise(currentLesson).length}
                  {currentExercise.title ? `: ${currentExercise.title}` : ''}
                  <CodeTag code={exerciseCode(currentExercise.id)} className="bg-indigo-900/60 text-indigo-200 border-indigo-500/40 normal-case tracking-normal" />
                </div>
                <span className="text-[11px] text-indigo-300/80">{sideName(position.turn)} to move</span>
              </div>
              <p className="text-sm leading-relaxed">{currentExercise.prompt}</p>
              {exerciseSolved && (
                <button
                  type="button"
                  data-action="next-exercise"
                  onClick={handleNextExercise}
                  className="mt-3 px-3 py-1.5 rounded-lg bg-brass-400 hover:bg-brass-300 text-ink text-xs font-semibold"
                >
                  {exerciseIndex + 1 < exercisesToPractise(currentLesson).length ? 'Next exercise' : 'Finish lesson'}
                </button>
              )}
            </div>
          )}

            {wrongFeedback && (
              <div
                className="wrong-move-feedback p-3.5 rounded-xl bg-red-950/80 border border-red-500/50 text-red-200 text-sm font-medium flex items-start gap-2.5 shadow-lg animate-fadeIn"
                data-feedback="wrong"
                role="status"
                aria-live="polite"
              >
                <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="font-bold text-red-300 text-xs uppercase tracking-wider mb-0.5">Not that one</div>
                  <p className="text-sm leading-relaxed">{wrongFeedback}</p>
                </div>
              </div>
            )}

            {correctFeedback && (
              <div
                className="correct-feedback p-3.5 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 text-sm font-medium flex items-start gap-2.5 shadow-lg animate-fadeIn"
                data-feedback="correct"
                role="status"
                aria-live="polite"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="font-bold text-emerald-300 text-xs uppercase tracking-wider mb-0.5">Correct</div>
                  <p className="text-sm leading-relaxed">{correctFeedback}</p>
                </div>
              </div>
            )}

            {opponentIdea && phase === 'line' && (
              <div
                className="opponent-idea p-3 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-sm flex items-start gap-2.5"
                data-feedback="opponent-idea"
              >
                <MessageSquare className="w-4 h-4 text-sky-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="font-bold text-sky-300 text-xs uppercase tracking-wider mb-0.5">Opponent&apos;s idea</div>
                  <p className="text-sm leading-relaxed">{opponentIdea}</p>
                </div>
              </div>
            )}

            {/* Progressive Hint: theme, then piece, then square. Never the move itself. */}
            {hintLevel > 0 && hintTarget && (
              <div
                className="hint-content p-3.5 rounded-xl bg-amber-950/70 border border-amber-500/50 text-amber-200 text-sm shadow-md"
                data-hint="active"
                data-hint-level={hintLevel}
              >
                <div className="flex items-center gap-2 font-bold text-amber-300 text-xs uppercase tracking-wider mb-1">
                  <Lightbulb className="w-4 h-4 text-amber-400" />
                  Hint {hintLevel} of 3
                </div>
                {hintLevel === 1 && <p className="text-sm">{hintTarget.hintTheme || autoTheme(hintTarget)}</p>}
                {hintLevel === 2 && (
                  <p className="text-sm">
                    {hintTarget.hintTheme || autoTheme(hintTarget)} Look at your{' '}
                    <strong className="text-amber-100">{hintTarget.hintPiece || 'key piece'}</strong>.
                  </p>
                )}
                {hintLevel >= 3 && (
                  <p className="text-sm">
                    Move your <strong className="text-amber-100">{hintTarget.hintPiece || 'piece'}</strong> toward{' '}
                    <strong className="text-ink font-mono bg-amber-900/60 px-1.5 py-0.5 rounded">{hintTarget.hintSquare}</strong>.
                    {hintTarget.arrows && hintTarget.arrows.length > 0 ? ' The arrows on the board show the idea.' : ''}
                  </p>
                )}
              </div>
            )}

            {/* Lesson takeaway, revealed on completion so titles never spoil the answer */}
            {isLessonComplete && currentLesson.thematicObjective && (
              <div className="p-3.5 rounded-xl bg-slate-900 border border-emerald-500/30 text-sm text-slate-200" data-section="takeaway">
                <div className="font-bold text-emerald-300 text-xs uppercase tracking-wider mb-1">Takeaway</div>
                <p>{currentLesson.thematicObjective}</p>
                {currentLesson.keyTacticalMotif && (
                  <p className="text-xs text-slate-400 mt-1">Motifs: {currentLesson.keyTacticalMotif}</p>
                )}
              </div>
            )}

            {/* A finished drill position leads to the next one of its set */}
            {isLessonComplete && !session?.current && currentDrillSet && (
              <div
                className="p-3.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-200 flex items-center justify-between gap-3"
                data-section="drill-next"
              >
                <span>
                  Position {drillIndex + 1} of {currentDrillSet.length}
                </span>
                {nextDrill ? (
                  <button
                    type="button"
                    data-action="next-drill"
                    onClick={() => handleSelectLesson(nextDrill)}
                    className="px-3 py-1.5 rounded-lg bg-brass-400 hover:bg-brass-300 text-ink text-xs font-semibold"
                  >
                    Next position
                  </button>
                ) : (
                  <span className="text-xs text-slate-400">That was the last position of this set.</span>
                )}
              </div>
            )}

            {/* Session controls once a review card is answered */}
            {isLessonComplete && session?.current && (
              <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/40 text-sm text-amber-100" data-section="session-card">
                {session.sourceTitle && (
                  <p className="text-xs text-amber-200/90 mb-2">
                    From the lesson <strong className="text-amber-100">{session.sourceTitle}</strong>
                  </p>
                )}
                <button
                  type="button"
                  data-action="next-card"
                  onClick={handleNextCard}
                  className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold"
                >
                  Next card
                </button>
              </div>
            )}

            {sessionFinished && (
              <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-sm text-emerald-100" data-section="session-summary">
                <div className="font-bold text-emerald-300 text-xs uppercase tracking-wider mb-1">Session complete</div>
                <p>
                  {session!.completed} card{session!.completed === 1 ? '' : 's'} reviewed: {session!.ratings.again} again, {session!.ratings.hard} hard,{' '}
                  {session!.ratings.good} good, {session!.ratings.easy} easy.
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    data-action="end-session"
                    onClick={handleEndSession}
                    className="px-3 py-1.5 rounded-lg bg-brass-400 hover:bg-brass-300 text-ink text-xs font-semibold"
                  >
                    Back to the lessons
                  </button>
                  <button
                    type="button"
                    data-action="session-tactics"
                    onClick={() => {
                      handleEndSession();
                      setTacticsOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-600 text-white text-xs font-semibold"
                    title="Ten positions from your own games, most with one winning move"
                  >
                    Now ten tactics
                  </button>
                  {plansDue > 0 && (
                    <button
                      type="button"
                      data-action="session-plans"
                      onClick={() => {
                        handleEndSession();
                        setPlansOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-600 text-white text-xs font-semibold"
                      title="The plans of your openings that are due"
                    >
                      Then the plans ({plansDue} due)
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* What comes back for review, the attempt on paper, and where the lesson is from */}
            <div className="space-y-3 border-t border-slate-800 pt-4 text-sm text-slate-400" data-section="srs">
              <div {...(!session && lessonCards.size > 0 ? { 'data-lesson-cards': lessonCards.size } : {})}>
                <p>
                  {reviewLog.length > 0
                    ? `${reviewLog.length} decision${reviewLog.length === 1 ? '' : 's'} scheduled this run: ${ratingSummary}.`
                    : `Each decision you play is scheduled on its own card${
                        !session && lessonCards.size > 0 ? ` (${lessonCards.size} here${lessonDueCount > 0 ? `, ${lessonDueCount} due` : ''})` : ''
                      }: a clean answer comes back later, a slip sooner.`}
                </p>
                {srsMessage && (
                  <p className="mt-1 font-semibold text-emerald-300" data-srs-message>
                    {srsMessage}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1.5 flex-wrap" data-review-log>
                {reviewLog.map((entry, i) => (
                  <span
                    key={`${entry.key}-${i}`}
                    data-rating={entry.rating}
                    title={`${(entry.responseMs / 1000).toFixed(1)} s, next review in ${entry.dueIn}`}
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                      entry.rating === 'again'
                        ? 'bg-red-950/70 text-red-300 border-red-500/40'
                        : entry.rating === 'hard'
                          ? 'bg-amber-950/70 text-amber-300 border-amber-500/40'
                          : entry.rating === 'easy'
                            ? 'bg-blue-950/70 text-blue-300 border-blue-500/40'
                            : 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40'
                    }`}
                  >
                    {RATING_LABELS[entry.rating]}
                  </span>
                ))}
              </div>

              {!session && lessonCards.size > 0 && (
                <div className="flex flex-wrap items-center gap-1.5" data-section="paper-attempt">
                  {paperDone === currentLesson.id ? (
                    <span className="text-emerald-300" data-paper-recorded>
                      Paper attempt recorded on {lessonCards.size} card{lessonCards.size === 1 ? '' : 's'}.
                    </span>
                  ) : (
                    <>
                      <span className="mr-1">Solved its sheet in the book?</span>
                      {(
                        [
                          ['good', 'All right'],
                          ['hard', 'Some trouble'],
                          ['again', 'Missed'],
                        ] as Array<[CardRating, string]>
                      ).map(([rating, label]) => (
                        <button
                          key={rating}
                          type="button"
                          data-paper={rating}
                          onClick={async () => {
                            const now = Date.now();
                            try {
                              for (const c of lessonCards.values()) await CardService.review(c.id, rating, { now, lessonId: currentLesson.id, sessionId: 'paper' });
                            } catch (err) {
                              console.warn('Error recording the paper attempt:', err);
                            }
                            setPaperDone(currentLesson.id);
                            await loadLessonCards(currentLesson);
                            await refreshDue();
                          }}
                          className="rounded-md px-2 py-1 font-semibold text-slate-200 ring-1 ring-inset ring-slate-700 hover:bg-slate-800"
                        >
                          {label}
                        </button>
                      ))}
                    </>
                  )}
                </div>
              )}

              <p>
                Source: {currentLesson.sourceBook}, {currentLesson.author}
                {currentLesson.pagesRef ? ` (${currentLesson.pagesRef})` : ''}
              </p>
            </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import { Chess } from 'chess.js';
import { canonicalFenKey } from '../services/fenKey';
import { startStockfish, type ScoredMove, type Stockfish } from './stockfish';

/**
 * Stockfish for the board: the best few moves of a position with their lines, in about a second. One
 * search runs at a time and the newest question goes first, so the position on the board never waits for
 * one already left. What has been searched is kept for the visit.
 */
export const TOP_MOVES = 4;
/** A line shorter than this is searched on from its end: the engine cuts a line it has in its memory short. */
const LINE_PLIES = 6;
const SETTINGS = { lookDepth: 17, depth: 17, maxMs: 1400, plies: 9 };

type Engine = Pick<Stockfish, 'scoreMoves' | 'stop' | 'quit'>;

interface Job {
  key: string;
  fen: string;
  /** Someone is waiting for it, not only looking ahead. */
  wanted: boolean;
  resolve: (moves: ScoredMove[]) => void;
  reject: (err: unknown) => void;
  promise: Promise<ScoredMove[]>;
}

export class BoardEngine {
  private engine: Promise<Engine> | null = null;
  private known = new Map<string, ScoredMove[]>();
  private jobs: Job[] = [];
  private running: Job | null = null;
  private cut = false;

  constructor(private start: () => Promise<Engine> = () => startStockfish(SETTINGS)) {}

  /** What is known of the position without searching. */
  peek(fen: string): ScoredMove[] | undefined {
    return this.known.get(canonicalFenKey(fen));
  }

  /** The best moves of the position, best first. */
  analyse(fen: string): Promise<ScoredMove[]> {
    return this.ask(fen, true);
  }

  /** The line from the position, long enough to follow. */
  async lineOn(fen: string, line: string[]): Promise<string[]> {
    const board = new Chess(fen);
    const moves = line.map((san) => board.move(san).san);
    while (moves.length < LINE_PLIES && !board.isGameOver()) {
      const [best] = await this.analyse(board.fen());
      if (!best) break;
      for (const san of best.line.length ? best.line : [best.san]) moves.push(board.move(san).san);
    }
    return moves;
  }

  /** Search the position when nothing else is asked for; the board has left the ones looked ahead at before. */
  lookAhead(fen: string): void {
    this.jobs = this.jobs.filter((j) => j.wanted);
    this.ask(fen, false).catch(() => {
      // the question is asked again when the answer is needed
    });
  }

  private ask(fen: string, wanted: boolean): Promise<ScoredMove[]> {
    const key = canonicalFenKey(fen);
    const known = this.known.get(key);
    if (known) return Promise.resolve(known);
    if (this.running?.key === key) {
      this.running.wanted ||= wanted;
      return this.running.promise;
    }
    let job = this.jobs.find((j) => j.key === key);
    if (job) {
      this.jobs = this.jobs.filter((j) => j !== job);
      job.wanted ||= wanted;
    } else {
      let resolve!: Job['resolve'];
      let reject!: Job['reject'];
      const promise = new Promise<ScoredMove[]>((res, rej) => {
        resolve = res;
        reject = rej;
      });
      job = { key, fen, wanted, resolve, reject, promise };
    }
    this.jobs.push(job);
    // A look ahead gives way; its search starts again later
    if (wanted && this.running && !this.running.wanted) {
      this.cut = true;
      void this.engine?.then((e) => e.stop());
    }
    void this.next();
    return job.promise;
  }

  private async next(): Promise<void> {
    if (this.running) return;
    const wanted = this.jobs.filter((j) => j.wanted);
    const job = (wanted.length ? wanted : this.jobs).at(-1);
    if (!job) return;
    this.jobs = this.jobs.filter((j) => j !== job);
    this.running = job;
    this.cut = false;
    try {
      this.engine ??= this.start();
      const engine = await this.engine;
      const moves = await engine.scoreMoves(job.fen, TOP_MOVES);
      if (this.cut && !job.wanted) this.jobs.unshift(job);
      else {
        this.known.set(job.key, moves);
        job.resolve(moves);
      }
    } catch (err) {
      // An engine that failed is started afresh by the next question
      this.engine = null;
      job.reject(err);
    } finally {
      this.running = null;
      void this.next();
    }
  }
}

let shared: BoardEngine | null = null;
/** The page's one board engine: it starts with the first question. */
export const boardEngine = (): BoardEngine => (shared ??= new BoardEngine());

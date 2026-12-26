import { Chess } from 'chess.js';

/**
 * Stockfish 19 (the lite, single-threaded build in public/engine) as a worker of its own, spoken to in
 * UCI text. The app loads it only to find Rematch positions in newly synced games (`analytics/mineGame.ts`)
 * and lets it go afterwards: Maia stays the opponent and the reviewer.
 */

export const STOCKFISH_URL = 'engine/stockfish-19-lite-single.js';

/** Scores are centipawns for the side to move; a mate in n moves is ±(MATE - n). */
export const MATE = 100_000;
export const isMate = (score: number) => Math.abs(score) > MATE - 1000;

/** One legal move with its score and the engine's line from it on. */
export interface ScoredMove {
  san: string;
  score: number;
  line: string[];
}

/** The legal moves of a position, best first: every one, or the `top` ones only. */
export type ScoreMoves = (fen: string, top?: number) => Promise<ScoredMove[]>;

/** Where UCI text goes and comes from: a Worker in the app, a child process in the tests. */
export interface UciPort {
  send: (line: string) => void;
  onLine: (listener: (line: string) => void) => void;
  onError: (listener: (err: Error) => void) => void;
  close: () => void;
}

export function workerPort(url: string): UciPort {
  const worker = new Worker(url);
  return {
    send: (line) => worker.postMessage(line),
    onLine: (listener) => {
      worker.onmessage = (e: MessageEvent<unknown>) => {
        if (typeof e.data === 'string') for (const line of e.data.split('\n')) listener(line.trim());
      };
    },
    onError: (listener) => {
      worker.onerror = (e) => listener(new Error(e.message || 'Stockfish could not start'));
    },
    close: () => worker.terminate(),
  };
}

/** Search depth for every legal move of a position, and for the `top` ones only: a look, before that. */
const DEPTH = 12;
const LOOK_DEPTH = 11;
/** A position's search stops here even when the depth is not reached (a slow phone, a busy board). */
const MAX_MS = 10_000;
/** The engine is given up on when it says nothing for this long after a search should have ended. */
const SILENCE_MS = 20_000;

export class Stockfish {
  private waiting: { lines: string[]; done: (line: string) => boolean; resolve: (lines: string[]) => void; reject: (err: Error) => void } | null = null;
  private failed: Error | null = null;

  /** `depth` and `maxMs` for scoring every move, `lookDepth` for the top ones only, `plies` of line to keep, and UCI options to set. */
  constructor(
    private port: UciPort,
    private settings: { depth?: number; lookDepth?: number; maxMs?: number; plies?: number; options?: Record<string, string | number> } = {}
  ) {
    port.onLine((line) => {
      if (!this.waiting) return;
      const waiting = this.waiting;
      waiting.lines.push(line);
      if (!waiting.done(line)) return;
      this.waiting = null;
      waiting.resolve(waiting.lines);
    });
    port.onError((err) => this.fail(err));
  }

  private fail(err: Error) {
    this.failed = err;
    const waiting = this.waiting;
    this.waiting = null;
    waiting?.reject(err);
  }

  private ask(commands: string[], done: (line: string) => boolean, timeoutMs: number): Promise<string[]> {
    if (this.failed) return Promise.reject(this.failed);
    return new Promise<string[]>((resolve, reject) => {
      const timer = setTimeout(() => this.fail(new Error('Stockfish did not answer')), timeoutMs);
      this.waiting = {
        lines: [],
        done,
        resolve: (lines) => {
          clearTimeout(timer);
          resolve(lines);
        },
        reject: (err) => {
          clearTimeout(timer);
          reject(err);
        },
      };
      for (const c of commands) this.port.send(c);
    });
  }

  async start(): Promise<void> {
    await this.ask(['uci'], (l) => l === 'uciok', 60_000);
    const options = Object.entries({ Hash: 32, ...this.settings.options }).map(([name, value]) => `setoption name ${name} value ${value}`);
    await this.ask([...options, 'isready'], (l) => l === 'readyok', 60_000);
  }

  /** Score the legal moves of `fen` at the same depth, or the `top` best of them (much quicker). */
  scoreMoves: ScoreMoves = async (fen, top = Infinity) => {
    const legal = new Chess(fen).moves({ verbose: true });
    if (!legal.length) return [];
    const uci = (m: { from: string; to: string; promotion?: string }) => `${m.from}${m.to}${m.promotion ?? ''}`;
    const sanOf = new Map(legal.map((m) => [uci(m), m.san]));
    const { depth = DEPTH, lookDepth = LOOK_DEPTH, maxMs = MAX_MS, plies } = this.settings;
    const lines = await this.ask(
      [`setoption name MultiPV value ${Math.min(top, legal.length)}`, `position fen ${fen}`, `go depth ${top < legal.length ? lookDepth : depth} movetime ${maxMs}`],
      (l) => l.startsWith('bestmove'),
      maxMs + SILENCE_MS
    );
    // The last score of each move: an unfinished depth leaves the depth before it for the moves not reached
    const scored = new Map<string, { score: number; pv: string[]; depth: number }>();
    for (const line of lines) {
      const m = /^info depth (\d+) .*\bscore (cp|mate) (-?\d+)\b.* pv (.+)$/.exec(line);
      if (!m || / (lower|upper)bound\b/.test(line)) continue;
      const pv = m[4].split(' ');
      const san = sanOf.get(pv[0]);
      if (!san) continue;
      const n = Number(m[3]);
      scored.set(san, { score: m[2] === 'cp' ? n : n > 0 ? MATE - n : -MATE - n, pv, depth: Number(m[1]) });
    }
    // Of the top few only the deepest count: a move that looked best at a glance and then dropped out of them
    // is never scored again, and its first score would put it back on top
    return [...scored]
      .sort(([, a], [, b]) => b.depth - a.depth || b.score - a.score)
      .slice(0, top)
      .map(([san, x]) => ({ san, score: x.score, line: sanLine(fen, x.pv, plies) }))
      .sort((a, b) => b.score - a.score);
  };

  /** End the search under way: it answers with what it has. */
  stop(): void {
    if (this.waiting) this.port.send('stop');
  }

  quit(): void {
    this.fail(new Error('Stockfish was stopped'));
    this.port.close();
  }
}

/** The first plies of a UCI line, in SAN. */
function sanLine(fen: string, pv: string[], plies = 5): string[] {
  const chess = new Chess(fen);
  const out: string[] = [];
  for (const uci of pv.slice(0, plies)) {
    try {
      out.push(chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san);
    } catch {
      break;
    }
  }
  return out;
}

/** The shipped engine, started and ready. */
export async function startStockfish(settings?: ConstructorParameters<typeof Stockfish>[1]): Promise<Stockfish> {
  const engine = new Stockfish(workerPort(`${import.meta.env.BASE_URL}${STOCKFISH_URL}`), settings);
  try {
    await engine.start();
    return engine;
  } catch (err) {
    engine.quit();
    throw err;
  }
}

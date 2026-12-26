import { describe, expect, it, vi } from 'vitest';
import { BoardEngine } from '../../../src/engine/boardEngine';
import type { ScoredMove } from '../../../src/engine/stockfish';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
const D4 = 'rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1';

/** An engine whose searches end when told to. */
function slowEngine() {
  const asked: string[] = [];
  let finish: ((moves: ScoredMove[]) => void) | null = null;
  const end = () => finish?.([{ san: asked.at(-1)!, score: 0, line: [] }]);
  const engine = {
    scoreMoves: (fen: string) =>
      new Promise<ScoredMove[]>((resolve) => {
        asked.push(fen);
        finish = resolve;
      }),
    stop: vi.fn(end),
    quit: vi.fn(),
  };
  return { asked, end, engine };
}
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('The board\'s engine: one search at a time, the board\'s position first', () => {
  it('starts with the first question and answers the second one from memory', async () => {
    const { asked, end, engine } = slowEngine();
    const start = vi.fn(async () => engine);
    const board = new BoardEngine(start);
    expect(start).not.toHaveBeenCalled();
    const first = board.analyse(START);
    await settle();
    end();
    expect((await first)[0].san).toBe(START);
    expect(await board.analyse(START)).toBe(await first);
    expect(board.peek(START)).toBe(await first);
    expect(asked).toEqual([START]);
    expect(start).toHaveBeenCalledTimes(1);
  });

  it('a look ahead gives way to a question, then is taken up again', async () => {
    const { asked, end, engine } = slowEngine();
    const board = new BoardEngine(async () => engine);
    board.lookAhead(START);
    await settle();
    const wanted = board.analyse(E4);
    await settle();
    expect(engine.stop).toHaveBeenCalled();
    expect(asked).toEqual([START, E4]);
    // What the cut search had to say is not kept
    expect(board.peek(START)).toBeUndefined();
    end();
    expect((await wanted)[0].san).toBe(E4);
    await settle();
    expect(asked).toEqual([START, E4, START]);
  });

  it('looks ahead at the newest position only', async () => {
    const { asked, end, engine } = slowEngine();
    const board = new BoardEngine(async () => engine);
    board.lookAhead(START);
    await settle();
    board.lookAhead(E4);
    board.lookAhead(D4);
    end();
    await settle();
    end();
    await settle();
    expect(asked).toEqual([START, D4]);
  });

  it('asking for the position being looked at waits for that search', async () => {
    const { asked, end, engine } = slowEngine();
    const board = new BoardEngine(async () => engine);
    board.lookAhead(D4);
    await settle();
    const wanted = board.analyse(D4);
    await settle();
    end();
    expect((await wanted)[0].san).toBe(D4);
    expect(asked).toEqual([D4]);
    expect(engine.stop).not.toHaveBeenCalled();
  });

  it('tries again after an engine that would not start', async () => {
    const { end, engine } = slowEngine();
    const start = vi.fn(async () => engine);
    start.mockRejectedValueOnce(new Error('no engine'));
    const board = new BoardEngine(start);
    await expect(board.analyse(START)).rejects.toThrow('no engine');
    const again = board.analyse(START);
    await settle();
    end();
    expect(await again).toHaveLength(1);
  });
});

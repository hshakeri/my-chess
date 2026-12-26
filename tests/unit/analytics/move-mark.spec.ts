import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Chess, type Square } from 'chess.js';
import { MARKS, exchangeGain, isSound, markMove, moveOptions, offered, winChance, type Mark } from '../../../src/analytics/moveMark';
import { BoardEngine } from '../../../src/engine/boardEngine';
import type { ScoredMove, Stockfish } from '../../../src/engine/stockfish';
import { startShippedEngine } from '../../fixtures/shippedEngine';

const at = (line: string) => {
  const c = new Chess();
  for (const san of line.split(' ')) c.move(san);
  return c.fen();
};
const top = (scores: Record<string, number>): ScoredMove[] => Object.entries(scores).map(([san, score]) => ({ san, score, line: [san] }));

describe('Move marks: the chance to win a move gives away', () => {
  const fen = at('e4 e5');
  const mark = (score: number, best = 30): Mark => markMove({ fen, san: 'a3', top: top({ Nf3: best, Nc3: best - 5 }), score });

  it('goes from the star to the double question mark as more is given away', () => {
    expect(markMove({ fen, san: 'Nf3', top: top({ Nf3: 30, Nc3: 25 }) })).toBe('best');
    expect([mark(28), mark(0), mark(-50), mark(-120), mark(-400)]).toEqual(['best', 'good', 'inaccuracy', 'mistake', 'blunder']);
  });

  it('a pawn hardly counts when far ahead, and a win let go with the game still on is a cross', () => {
    expect(isSound(mark(900, 1000))).toBe(true);
    expect(mark(20, 700)).toBe('miss');
    expect(mark(-500, 700)).toBe('blunder');
  });

  it('gives the exclamation mark to the only move, but not for taking back', () => {
    const only = top({ Nf3: 40, Nc3: -250 });
    expect(markMove({ fen, san: 'Nf3', top: only })).toBe('great');
    const takeBack = at('e4 d5 exd5');
    const lines = top({ Qxd5: 0, Nf6: -300 });
    expect(markMove({ fen: takeBack, san: 'Qxd5', top: lines })).toBe('great');
    expect(markMove({ fen: takeBack, san: 'Qxd5', top: lines, last: { to: 'd5', captured: true } })).toBe('best');
  });

  it('mate is the best move whatever else is said', () => {
    expect(markMove({ fen: at('e4 e5 Bc4 Nc6 Qh5 Nf6'), san: 'Qxf7#', top: top({ 'Qxf7#': 99_999 }) })).toBe('best');
  });

  it('every mark has its own sign and colour', () => {
    const all = Object.values(MARKS);
    expect(all.map((m) => m.sign)).toEqual(['!!', '!', '★', '✓', '?!', '?', '✕', '??']);
    expect(new Set(all.map((m) => m.color)).size).toBe(all.length);
    expect(winChance(0)).toBe(0.5);
  });
});

describe('Sacrifices: what a move leaves to be taken', () => {
  it('counts the exchange on a square, stopping when it no longer pays', () => {
    // The pawn on e5 is guarded by the knight on c6: taking it with the knight loses two points
    expect(exchangeGain(at('e4 e5 Nf3 Nc6'), 'e5' as Square)).toBe(0);
    // With the d-pawn taking first, the second knight's capture wins it: dxe5 dxe5 Nxe5
    expect(exchangeGain(at('e4 e5 Nf3 d6 d4 a6'), 'e5' as Square)).toBe(1);
    expect(exchangeGain(at('e4 e5 Nf3 a6'), 'e5' as Square)).toBe(1);
  });

  it('sees the queen left behind in Legal\'s mate and nothing in a plain trade', () => {
    // Bxd1 takes the queen, Nxd1 the bishop, and the knight has a pawn: 9 - 3 - 1
    expect(offered(at('e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6'), 'Nxe5')).toBe(5);
    expect(offered(at('e4 d5'), 'exd5')).toBeLessThan(1);
    expect(offered(at('e4 e5 Nf3 Nc6 Bb5 a6'), 'Bxc6')).toBe(0);
  });
});

describe('The hint: the opening\'s own move first, then the engine\'s', () => {
  const fen = at('e4 e5 Nf3 Nc6 Bc4 h6');
  const known = top({ d4: 60, c3: 40, 'O-O': 35, a3: 20, h4: -300 });

  it('lists the first four with their arrows and leaves out what loses', () => {
    const options = moveOptions(fen, known, ['O-O']);
    expect(options.map((o) => o.san)).toEqual(['O-O', 'd4', 'c3', 'a3']);
    expect(options[0]).toMatchObject({ from: 'e1', to: 'g1', mark: 'best', mine: true });
    expect(options[1]).toMatchObject({ from: 'd2', to: 'd4', mark: 'best', mine: false });
    expect(options[2].mark).toBe('good');
    expect(moveOptions(fen, top({ d4: 60, h4: -300 })).map((o) => o.san)).toEqual(['d4']);
  });

  it('still shows the opening\'s move when the engine is not there, or did not list it', () => {
    expect(moveOptions(fen, [], ['O-O'])).toEqual([{ san: 'O-O', from: 'e1', to: 'g1', mark: 'best', line: ['O-O'], mine: true }]);
    expect(moveOptions(fen, top({ d4: 60 }), ['O-O']).map((o) => o.san)).toEqual(['O-O', 'd4']);
    expect(moveOptions(fen, [], [])).toEqual([]);
  });
});

describe('Marks from the engine the app ships', () => {
  let engine: Stockfish;
  let quit: () => void;
  beforeAll(async () => {
    ({ engine, quit } = await startShippedEngine({ lookDepth: 14, depth: 14, maxMs: 5000, plies: 9 }));
  }, 60_000);
  afterAll(() => quit?.());

  /** The mark the board gives: from the best moves before, and the opponent's best answer after. */
  const judge = async (fen: string, san: string) => {
    const best = await engine.scoreMoves(fen, 4);
    const after = new Chess(fen);
    after.move(san);
    return markMove({ fen, san, top: best, score: -(await engine.scoreMoves(after.fen(), 4))[0].score });
  };

  it('!! for the queen sacrifice, ★ for the plain best move, ?? for the scholar\'s mate allowed', async () => {
    expect(await judge(at('e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6'), 'Nxe5')).toBe('brilliant');
    expect(['best', 'good']).toContain(await judge(at('e4 e5'), 'Nf3'));
    expect(await judge(at('e4 e5 Bc4 Nc6 Qh5'), 'Nf6')).toBe('blunder');
  }, 40_000);

  it('gives each of the four best moves a line long enough to follow', async () => {
    const board = new BoardEngine(async () => engine);
    const fen = at('e4 c5');
    const best = await board.analyse(fen);
    expect(best).toHaveLength(4);
    for (const m of best) {
      const line = await board.lineOn(fen, m.line);
      expect(line[0]).toBe(m.san);
      expect(line.length, line.join(' ')).toBeGreaterThan(5);
    }
  }, 30_000);
});
